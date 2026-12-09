---
title: Automazioni CRM
status: todo
priority: medium
type: feature
tags: [preventivatore, automazioni, integrazioni]
created_by: agent
created_at: 2026-12-08T21:12:00Z
position: 11
---

## Notes
Promemoria automatico 24h prima della scadenza (email, WhatsApp o entrambi, in base a reminder_channel), con tono elegante e proposta del bonus_gift configurato. Integrazione Google Calendar: alla conferma della trattativa crea un evento nel calendario con data matrimonio, location e nomi sposi.

Variabili ambiente richieste (da Impostazioni → Environment):
- Resend: RESEND_API_KEY, RESEND_FROM_EMAIL
- Google Calendar (Service Account): GOOGLE_CALENDAR_CLIENT_EMAIL, GOOGLE_CALENDAR_PRIVATE_KEY, GOOGLE_CALENDAR_ID
- WhatsApp Cloud API: WHATSAPP_CLOUD_API_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_BUSINESS_ACCOUNT_ID (opzionale, solo per template)
Brand pagina: "Frontpage Studio" in title/logo/footer, "Federico" come firma personale nella lettera.

## Checklist
- [ ] Evento Google Calendar alla conferma (fallback file .ics)
- [ ] Template promemoria IT/EN con regalo bonus
- [ ] Invio email promemoria via Resend
- [ ] Invio WhatsApp promemoria
- [ ] Job schedulato: scadenze, promemoria 24h, stato persa automatico

## Acceptance
- Un preventivo a 24h dalla scadenza riceve il promemoria sul canale scelto.