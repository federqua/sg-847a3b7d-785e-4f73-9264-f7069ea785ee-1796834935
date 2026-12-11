-- Preventivatore: tabelle, RLS e funzioni RPC pubbliche.
-- Allineato a src/services/quoteService.ts.
-- Storage: nessuna policy nuova, il bucket "wedding-photos" (pubblico, nessun filtro MIME)
-- ha gia' le policy di INSERT/UPDATE/DELETE per utenti autenticati e SELECT pubblica.

-- =====================================================================
-- 1. TABELLE
-- =====================================================================

create table public.quote_audio_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  created_at timestamptz not null default now()
);

create table public.quote_clients (
  id uuid primary key default gen_random_uuid(),
  partner_one text not null,
  partner_two text not null,
  email text,
  phone text,
  language text not null default 'it' check (language in ('it', 'en')),
  event_date date,
  venue text,
  status text not null default 'in_corso' check (status in ('in_corso', 'persa', 'confermata')),
  status_override boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.quote_clients(id) on delete cascade,
  slug text not null unique,
  letter text,
  needs text,
  enable_music boolean not null default false,
  enable_letter boolean not null default true,
  enable_deposit boolean not null default true,
  enable_customization boolean not null default true,
  -- se la traccia viene eliminata dalla libreria, il preventivo resta (SET NULL, non CASCADE)
  audio_track_id uuid references public.quote_audio_tracks(id) on delete set null,
  deposit_amount numeric(10, 2) not null default 1000 check (deposit_amount >= 0),
  expires_at timestamptz not null default (now() + interval '72 hours'),
  iban text,
  iban_holder text,
  paypal_url text,
  klarna_url text,
  reminder_channel text not null default 'email' check (reminder_channel in ('email', 'whatsapp', 'both')),
  bonus_gift text,
  selected_service_ids uuid[],
  payment_method text,
  payment_notified_at timestamptz,
  payment_email_sent_at timestamptz,
  confirmed_at timestamptz,
  final_price numeric(10, 2) check (final_price is null or final_price >= 0),
  created_at timestamptz not null default now()
);

create table public.quote_services (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  name_it text not null,
  name_en text not null default '',
  description_it text,
  description_en text,
  price numeric(10, 2) not null default 0 check (price >= 0),
  included boolean not null default true,
  optional boolean not null default false,
  sort_order integer not null default 0
);

create table public.quote_collaborators (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  role text not null,
  name text,
  budget numeric(10, 2) not null default 0 check (budget >= 0)
);

create table public.quote_media (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  section text not null check (section in ('gallery_1', 'gallery_2')),
  url text not null,
  sort_order integer not null default 0
);

create index quotes_client_id_idx on public.quotes (client_id);
create index quotes_audio_track_id_idx on public.quotes (audio_track_id);
create index quote_services_quote_id_idx on public.quote_services (quote_id, sort_order);
create index quote_collaborators_quote_id_idx on public.quote_collaborators (quote_id);
create index quote_media_quote_id_idx on public.quote_media (quote_id, section, sort_order);

-- =====================================================================
-- 2. RLS: nessun accesso anonimo diretto, accesso completo solo all'admin
-- =====================================================================
-- Le registrazioni pubbliche su Supabase Auth sono APERTE (disable_signup=false),
-- quindi "authenticated" non basta: l'accesso e' limitato alla sola email admin.

create or replace function public.is_quote_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'federico@frontpagestudio.it';
$$;

grant execute on function public.is_quote_admin() to anon, authenticated;

alter table public.quote_audio_tracks enable row level security;
alter table public.quote_clients enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_services enable row level security;
alter table public.quote_collaborators enable row level security;
alter table public.quote_media enable row level security;

create policy "Admin full access" on public.quote_audio_tracks
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());
create policy "Admin full access" on public.quote_clients
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());
create policy "Admin full access" on public.quotes
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());
create policy "Admin full access" on public.quote_services
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());
create policy "Admin full access" on public.quote_collaborators
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());
create policy "Admin full access" on public.quote_media
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());

revoke all on public.quote_audio_tracks, public.quote_clients, public.quotes,
  public.quote_services, public.quote_collaborators, public.quote_media from anon;

-- =====================================================================
-- 3. RPC pubbliche (SECURITY DEFINER) usate dalla pagina /preventivo/[slug]
-- =====================================================================

-- Lettura pubblica tramite slug. Lo stato restituito e' quello "effettivo":
-- in_corso scaduto senza override manuale => persa.
create or replace function public.get_quote_by_slug(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_quote public.quotes;
  v_client public.quote_clients;
  v_status text;
  v_audio text;
begin
  select * into v_quote from public.quotes where slug = p_slug;
  if not found then
    return null;
  end if;

  select * into v_client from public.quote_clients where id = v_quote.client_id;

  v_status := v_client.status;
  if v_status = 'in_corso' and not v_client.status_override and v_quote.expires_at < now() then
    v_status := 'persa';
  end if;

  if v_quote.enable_music and v_quote.audio_track_id is not null then
    select url into v_audio from public.quote_audio_tracks where id = v_quote.audio_track_id;
  end if;

  return to_jsonb(v_quote)
    || jsonb_build_object(
      'client', jsonb_build_object(
        'partner_one', v_client.partner_one,
        'partner_two', v_client.partner_two,
        'language', v_client.language,
        'event_date', v_client.event_date,
        'venue', v_client.venue,
        'status', v_status
      ),
      'services', coalesce((
        select jsonb_agg(to_jsonb(s) order by s.sort_order, s.name_it)
        from public.quote_services s
        where s.quote_id = v_quote.id
      ), '[]'::jsonb),
      'gallery_1', coalesce((
        select jsonb_agg(m.url order by m.sort_order)
        from public.quote_media m
        where m.quote_id = v_quote.id and m.section = 'gallery_1'
      ), '[]'::jsonb),
      'gallery_2', coalesce((
        select jsonb_agg(m.url order by m.sort_order)
        from public.quote_media m
        where m.quote_id = v_quote.id and m.section = 'gallery_2'
      ), '[]'::jsonb),
      'audio_url', to_jsonb(v_audio)
    );
end;
$$;

-- Salvataggio della selezione servizi fatta dalla coppia.
-- Rifiuta se: personalizzazione disattivata, preventivo confermato, persa o scaduto.
-- Accetta solo id di servizi opzionali appartenenti a quel preventivo.
create or replace function public.submit_quote_selection(p_slug text, p_ids uuid[])
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote public.quotes;
  v_client public.quote_clients;
  v_valid uuid[];
begin
  select * into v_quote from public.quotes where slug = p_slug;
  if not found then
    return false;
  end if;

  select * into v_client from public.quote_clients where id = v_quote.client_id;

  if not v_quote.enable_customization
     or v_client.status in ('confermata', 'persa')
     or (v_client.status = 'in_corso' and not v_client.status_override and v_quote.expires_at < now())
  then
    return false;
  end if;

  select coalesce(array_agg(s.id), '{}')
    into v_valid
    from public.quote_services s
   where s.quote_id = v_quote.id
     and s.optional
     and s.id = any (coalesce(p_ids, '{}'));

  update public.quotes set selected_service_ids = v_valid where id = v_quote.id;
  return true;
end;
$$;

-- Segnalazione pagamento da parte della coppia.
-- Rifiuta se confermato, perso o scaduto, o se il metodo non e' riconosciuto.
create or replace function public.notify_quote_payment(p_slug text, p_method text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote public.quotes;
  v_client public.quote_clients;
begin
  if p_method is null or p_method not in ('bonifico', 'paypal', 'klarna') then
    return false;
  end if;

  select * into v_quote from public.quotes where slug = p_slug;
  if not found then
    return false;
  end if;

  select * into v_client from public.quote_clients where id = v_quote.client_id;

  if v_client.status in ('confermata', 'persa')
     or (v_client.status = 'in_corso' and not v_client.status_override and v_quote.expires_at < now())
  then
    return false;
  end if;

  update public.quotes
     set payment_method = p_method,
         payment_notified_at = now()
   where id = v_quote.id;
  return true;
end;
$$;

-- Dati per le email di notifica pagamento. Restituisce i dati una sola volta per ogni
-- segnalazione (e al massimo una volta ogni 60 secondi), poi null: evita spam e doppi invii.
create or replace function public.claim_quote_payment_email(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote public.quotes;
  v_client public.quote_clients;
  v_total numeric;
begin
  update public.quotes
     set payment_email_sent_at = now()
   where slug = p_slug
     and payment_notified_at is not null
     and (payment_email_sent_at is null
          or (payment_email_sent_at < payment_notified_at
              and payment_email_sent_at < now() - interval '60 seconds'))
  returning * into v_quote;

  if not found then
    return null;
  end if;

  select * into v_client from public.quote_clients where id = v_quote.client_id;

  select coalesce(sum(s.price), 0)
    into v_total
    from public.quote_services s
   where s.quote_id = v_quote.id
     and case
           when s.optional then
             case when v_quote.selected_service_ids is null then s.included
                  else s.id = any (v_quote.selected_service_ids) end
           else s.included
         end;

  return jsonb_build_object(
    'partner_one', v_client.partner_one,
    'partner_two', v_client.partner_two,
    'email', v_client.email,
    'language', v_client.language,
    'event_date', v_client.event_date,
    'venue', v_client.venue,
    'payment_method', v_quote.payment_method,
    'deposit_amount', v_quote.deposit_amount,
    'enable_deposit', v_quote.enable_deposit,
    'total', v_total
  );
end;
$$;

revoke all on function public.claim_quote_payment_email(text) from public;
grant execute on function public.claim_quote_payment_email(text) to anon, authenticated;

revoke all on function public.get_quote_by_slug(text) from public;
revoke all on function public.submit_quote_selection(text, uuid[]) from public;
revoke all on function public.notify_quote_payment(text, text) from public;
grant execute on function public.get_quote_by_slug(text) to anon, authenticated;
grant execute on function public.submit_quote_selection(text, uuid[]) to anon, authenticated;
grant execute on function public.notify_quote_payment(text, text) to anon, authenticated;
