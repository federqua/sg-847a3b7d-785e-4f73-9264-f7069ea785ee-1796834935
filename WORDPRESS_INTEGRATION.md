# Integrazione WordPress per Federqua / Frontpage Studio

Questa guida spiega come integrare il nuovo sito moderno (Next.js) con il tuo ecosistema WordPress esistente per preservare l'indicizzazione SEO e l'archivio.

## Strategia Consigliata: "Headless" ibrido

L'obiettivo è usare la potenza visiva di Next.js per il frontend, mantenendo WordPress come "motore" per i contenuti storici se necessario, oppure migrare gradualmente.

### Opzione 1: Sottodominio (La più semplice)
Mantieni il vecchio sito WordPress attivo su un sottodominio (es. `archivio.federqua.it` o `blog.federqua.it`) e usa il nuovo sito Next.js sul dominio principale `www.federqua.it`.

1.  **Dominio Principale**: Punta a Vercel (questo nuovo progetto).
2.  **Redirect SEO**: Configura dei redirect nel file `next.config.mjs` per mandare gli utenti che cercano vecchi articoli specifici verso il sottodominio, se non vuoi migrarli.

### Opzione 2: WordPress come Headless CMS (La più elegante)
Il tuo WordPress rimane dov'è, ma non viene più visitato dagli utenti direttamente. Invece, il nuovo sito Next.js "legge" i dati da WordPress tramite le API REST di WP.

**Vantaggi:**
*   Mantieni il pannello di controllo di WordPress che conosci.
*   Il sito appare moderno e veloce (Next.js).
*   SEO preservata perché gli URL possono essere mantenuti identici.

**Come fare:**
1.  Installa plugin "WP GraphQL" sul tuo WordPress.
2.  In questo progetto Next.js, configuriamo una funzione che scarica gli articoli da WP e li mostra con la nuova grafica.

### Opzione 3: Migrazione Completa su Supabase (La più performante)
Abbandoni WordPress come motore, ma porti i dati con te.
1.  Esporti XML da WordPress.
2.  Importiamo i post nel database Supabase collegato a questo progetto.
3.  Creiamo le pagine dinamiche `/blog/[slug]` in questo progetto.

## Preservare l'SEO (Regole d'Oro)

Qualunque opzione tu scelga, dobbiamo rispettare queste regole per non perdere traffico:

1.  **URL Structure**: Se un vecchio articolo era su `federqua.it/2023/matrimonio-roma`, il nuovo sito deve rispondere allo stesso indirizzo OPPURE fare un redirect 301 automatico al nuovo indirizzo.
2.  **Meta Data**: Titoli e descrizioni devono essere migrati.

## Prossimi Passi

Se vuoi procedere con l'Opzione 2 o 3, avremo bisogno di:
1.  Attivare **Supabase** in questo progetto (clicca "Enable Supabase" in alto a destra).
2.  Oppure fornirmi l'URL pubblico delle API del tuo sito WordPress attuale.