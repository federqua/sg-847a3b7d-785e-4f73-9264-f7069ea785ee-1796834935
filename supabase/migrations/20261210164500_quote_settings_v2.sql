-- Preventivatore v2: configurazione globale, prezzo finale, servizi rapidi.

-- 1. Servizi rapidi: chiave del servizio predefinito (null = add-on libero)
alter table public.quote_services add column if not exists preset_key text;
create unique index if not exists quote_services_preset_uidx
  on public.quote_services (quote_id, preset_key) where preset_key is not null;

-- 2. Prezzo finale del preventivo + moduli spenti di default
alter table public.quotes add column if not exists package_price numeric(10, 2) not null default 0 check (package_price >= 0);
alter table public.quotes alter column enable_music set default false;
alter table public.quotes alter column enable_letter set default false;
alter table public.quotes alter column enable_deposit set default false;
alter table public.quotes alter column enable_customization set default false;

-- 3. Configurazione globale (singleton)
create table public.quote_settings (
  id boolean primary key default true check (id),
  iban text,
  iban_holder text,
  paypal_url text,
  klarna_url text,
  default_deposit numeric(10, 2) not null default 1000 check (default_deposit >= 0),
  default_gallery_1 text[] not null default '{}',
  default_gallery_2 text[] not null default '{}',
  default_audio_track_id uuid references public.quote_audio_tracks(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Dati recuperati da src/pages/prenotazione.tsx (Klarna non presente nel progetto)
insert into public.quote_settings (iban, iban_holder, paypal_url, klarna_url, default_deposit)
values ('IT27A0301503200000006091966', 'Federico Quagliuolo', 'https://paypal.me/federqua', null, 1000);

alter table public.quote_settings enable row level security;
create policy "Admin full access" on public.quote_settings
  for all to authenticated using (public.is_quote_admin()) with check (public.is_quote_admin());
revoke all on public.quote_settings from anon;

-- 4. Lettura pubblica: pagamenti e gallerie/audio di default arrivano dalla configurazione globale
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
  v_set public.quote_settings;
  v_status text;
  v_audio text;
  v_track uuid;
  v_g1 jsonb;
  v_g2 jsonb;
begin
  select * into v_quote from public.quotes where slug = p_slug;
  if not found then
    return null;
  end if;

  select * into v_client from public.quote_clients where id = v_quote.client_id;
  select * into v_set from public.quote_settings where id;

  v_status := v_client.status;
  if v_status = 'in_corso' and not v_client.status_override and v_quote.expires_at < now() then
    v_status := 'persa';
  end if;

  v_track := coalesce(v_quote.audio_track_id, v_set.default_audio_track_id);
  if v_quote.enable_music and v_track is not null then
    select url into v_audio from public.quote_audio_tracks where id = v_track;
  end if;

  select jsonb_agg(m.url order by m.sort_order) into v_g1
    from public.quote_media m where m.quote_id = v_quote.id and m.section = 'gallery_1';
  select jsonb_agg(m.url order by m.sort_order) into v_g2
    from public.quote_media m where m.quote_id = v_quote.id and m.section = 'gallery_2';
  v_g1 := coalesce(v_g1, to_jsonb(coalesce(v_set.default_gallery_1, '{}'::text[])));
  v_g2 := coalesce(v_g2, to_jsonb(coalesce(v_set.default_gallery_2, '{}'::text[])));

  return to_jsonb(v_quote)
    || jsonb_build_object(
      'iban', coalesce(nullif(v_set.iban, ''), v_quote.iban),
      'iban_holder', coalesce(nullif(v_set.iban_holder, ''), v_quote.iban_holder),
      'paypal_url', coalesce(nullif(v_set.paypal_url, ''), v_quote.paypal_url),
      'klarna_url', coalesce(nullif(v_set.klarna_url, ''), v_quote.klarna_url),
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
      'gallery_1', v_g1,
      'gallery_2', v_g2,
      'audio_url', to_jsonb(v_audio)
    );
end;
$$;

-- 5. Notifica pagamento: il totale include il prezzo finale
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

  select v_quote.package_price + coalesce(sum(s.price), 0)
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
    'total', coalesce(v_total, v_quote.package_price)
  );
end;
$$;
