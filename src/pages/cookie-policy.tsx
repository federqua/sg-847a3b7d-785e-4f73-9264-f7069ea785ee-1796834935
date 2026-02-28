import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/layout/Navbar";
import Link from "next/link";

export default function CookiePolicy() {
  return (
    <div className="min-h-screen bg-white text-stone-900">
      <SEO 
        title="Privacy & Cookie Policy | Federqua" 
        description="Informativa sulla privacy e utilizzo dei cookie per federqua.it"
      />
      
      <Navbar />

      <main className="pt-32 pb-20 px-6 md:px-12 max-w-4xl mx-auto">
        <h1 className="font-serif text-4xl md:text-5xl mb-12">Privacy & Cookie Policy</h1>
        
        <div className="prose prose-stone max-w-none space-y-8 font-light leading-relaxed">
          <section>
            <h2 className="text-2xl font-serif mb-4">Informativa sulla Privacy</h2>
            <p>
              In questa pagina si descrivono le modalità di gestione del sito in riferimento al trattamento dei dati personali degli utenti che lo consultano. 
              Si tratta di un’informativa che è resa anche ai sensi dell'art. 13 del Regolamento UE n. 2016/679 (GDPR).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Titolare del Trattamento</h2>
            <p className="bg-stone-50 p-4 border-l-2 border-stone-300">
              <strong>Federico Norberto Quagliuolo</strong><br />
              Vicolo I Conservatorio 18<br />
              83100 Avellino<br />
              P.IVA: 09318491215<br />
              Email: federico@frontpagestudio.it
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Finalità del Trattamento</h2>
            <p>
              I dati personali forniti dagli utenti sono utilizzati al solo fine di eseguire il servizio o la prestazione richiesta 
              (es. risposte a richieste di contatto, invio di preventivi) e non sono comunicati a soggetti terzi, salvo che la comunicazione 
              sia imposta da obblighi di legge o sia strettamente necessaria per l'adempimento delle richieste.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Cosa sono i cookie</h2>
            <p>
              I cookie sono piccoli file di testo che i siti visitati dagli utenti inviano ai loro terminali, 
              dove vengono memorizzati per essere ritrasmessi agli stessi siti in occasione di visite successive. 
              I cookie sono utilizzati per diverse finalità, hanno caratteristiche diverse e possono essere 
              utilizzati sia dal titolare del sito che si sta visitando, sia da terze parti.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Cookie tecnici</h2>
            <p>
              Il sito utilizza cookie tecnici strettamente necessari per il funzionamento del sito e per l'erogazione del servizio:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li><strong>Cookie di navigazione o sessione:</strong> Garantiscono la normale navigazione e fruizione del sito web.</li>
              <li><strong>Cookie di funzionalità:</strong> Permettono all'utente la navigazione in funzione di una serie di criteri selezionati (ad esempio, la lingua) al fine di migliorare il servizio reso.</li>
            </ul>
            <p className="mt-4 text-sm text-stone-500">
              Per l'installazione di tali cookie non è richiesto il preventivo consenso degli utenti.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Cookie di terze parti</h2>
            <p>
              Attraverso questo sito vengono installati anche cookie gestiti da terze parti. 
              Troverai di seguito alcune indicazioni, e un link alla privacy policy e al modulo di consenso 
              di ciascuna di esse.
            </p>
            
            <div className="mt-6 space-y-6">
              <div>
                <h3 className="font-bold mb-2">Google Analytics (Google Ireland Limited)</h3>
                <p>
                  Utilizziamo Google Analytics per analizzare l'utilizzo del nostro sito web. 
                  I dati raccolti sono anonimizzati e utilizzati solo in forma aggregata.
                </p>
                <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-stone-500 underline text-sm">Privacy Policy Google</a>
              </div>

              <div>
                <h3 className="font-bold mb-2">YouTube / Vimeo (Video Embeds)</h3>
                <p>
                  Il sito potrebbe incorporare video da piattaforme esterne come YouTube o Vimeo. 
                  Questi servizi potrebbero installare cookie per raccogliere statistiche e preferenze utente.
                </p>
                <div className="flex gap-4 text-sm">
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-stone-500 underline">Privacy YouTube</a>
                  <a href="https://vimeo.com/privacy" target="_blank" rel="noopener noreferrer" className="text-stone-500 underline">Privacy Vimeo</a>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Gestione delle preferenze</h2>
            <p>
              Oltre a quanto indicato in questo documento, l'utente può gestire le preferenze relative ai 
              Cookie direttamente all'interno del proprio browser ed impedire – ad esempio – che terze parti 
              possano installarne. Tramite le preferenze del browser è inoltre possibile eliminare i Cookie 
              installati in passato.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-stone-50 py-12 px-6 border-t border-stone-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-stone-500">
          <p>© {new Date().getFullYear()} Federico Norberto Quagliuolo. Tutti i diritti riservati. P.IVA 09318491215</p>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-stone-900">Home</Link>
            <Link href="/cookie-policy" className="hover:text-stone-900">Privacy & Cookie Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}