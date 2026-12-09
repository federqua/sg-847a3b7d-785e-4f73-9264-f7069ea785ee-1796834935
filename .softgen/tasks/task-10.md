---
title: Caparra, countdown e checkout
status: todo
priority: high
type: feature
tags: [preventivatore, pagamenti]
created_by: agent
created_at: 2026-12-08T21:12:00Z
position: 10
---

## Notes
Caparra default 1000 EUR modificabile per preventivo. Countdown 72h dalla pubblicazione, alla scadenza lo stato diventa persa (salvo override admin).
Checkout: IBAN con copia e causale, PayPal, Klarna. Credenziali Klarna/PayPal da confermare con l'utente; fallback a link configurabili da admin.
Il cliente può segnalare "bonifico effettuato": l'admin conferma e lo stato passa a confermata.

## Checklist
- [ ] Box caparra con importo e saldo residuo
- [ ] Countdown elegante giorni/ore/minuti con stato scaduto
- [ ] Checkout IBAN con copia dati e causale precompilata
- [ ] Pulsanti PayPal e Klarna da link configurati in admin
- [ ] API route per notifica pagamento e passaggio a confermata

## Acceptance
- Alla scadenza del timer la pagina mostra data non più riservata e la trattativa risulta persa in admin.