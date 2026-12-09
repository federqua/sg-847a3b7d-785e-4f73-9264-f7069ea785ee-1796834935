---
title: Guida Album 2027 page
status: done
priority: high
type: feature
tags: [album, gallery, video]
created_by: agent
created_at: 2026-11-13T17:00:00Z
position: 6
---

## Notes
Il cliente ha segnalato che la pagina "Guida Album" esistente non mostrava mai le immagini caricate dal pannello admin nonostante molteplici tentativi di collegamento. Invece di continuare a correggere la pagina esistente, si crea una pagina NUOVA e pulita "Guida Album 2027" (route `/guida-album-2027`) con una sezione dati dedicata nel database (`album2027_portfolio`, chiavi `album2027_grafica`, `album2027_premium`, `album2027_plexiglass`) per evitare ogni conflitto con dati legacy.

Aggiunto anche uno slot per un video dimostrativo (YouTube embed o file mp4 diretto) salvato tramite `site_settings` (chiave `album_2027_video_url`), gestibile da un campo testo nel pannello admin dedicato.

## Checklist
- [x] Creare pagina pubblica `src/pages/guida-album-2027.tsx` con le 3 sezioni copertina (Grafica, Premium, Plexiglass) collegate a `getSiteImagesBySection("album2027_portfolio")`
- [x] Creare pannello admin dedicato `src/pages/admin/album-upload-2027.tsx` con upload, riordino e cancellazione per ciascuna sezione
- [x] Aggiungere campo per incollare URL video (YouTube o mp4) salvato su `site_settings`, con rendering player nella pagina pubblica solo se compilato
- [x] Collegare il bottone nel pannello admin principale per raggiungere la nuova pagina di gestione
- [ ] Verificare upload e visualizzazione end-to-end dopo il deploy (richiede azione utente: caricare foto dal pannello)

## Acceptance
- Da `/admin/album-upload-2027` è possibile caricare, riordinare ed eliminare foto per ciascuna delle 3 sezioni copertina
- Le foto caricate appaiono immediatamente su `/guida-album-2027`
- Se viene salvato un URL video, lo slot video compare sulla pagina pubblica con player funzionante