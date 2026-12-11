-- Promemoria a 24h dalla scadenza: evita invii doppi.
alter table public.quotes add column if not exists reminder_sent_at timestamptz;

create index if not exists quotes_reminder_due_idx
  on public.quotes (expires_at)
  where reminder_sent_at is null;
