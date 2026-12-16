-- Aggiunge la lista dei loghi reali (media.frontpagestudio.it/loghi) alla configurazione globale
-- e la espone in get_quote_by_slug.

alter table public.quote_settings
  add column if not exists default_logos text[] not null default '{}';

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
      'logos', to_jsonb(coalesce(v_set.default_logos, '{}'::text[])),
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
