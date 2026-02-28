import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function CookiePolicy() {
  return (
    <div className="min-h-screen bg-white text-stone-900">
      <SEO 
        title="Privacy & Cookie Policy | Frontpage Studio" 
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
            <div className="bg-stone-50 p-6 border-l-2 border-stone-900">
              <p className="font-medium mb-2">Federico Norberto Quagliuolo</p>
              <p>Vicolo I Conservatorio 18</p>
              <p>83100 Avellino</p>
              <p>P.IVA: 09318491215</p>
              <p className="mt-2">Email: <a href="mailto:federico@frontpagestudio.it" className="underline">federico@frontpagestudio.it</a></p>
            </div>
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
            <h2 className="text-2xl font-serif mb-4">Base Giuridica</h2>
            <p>
              Il trattamento dei dati personali si fonda sulle seguenti basi giuridiche:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>L'esecuzione di un contratto di cui l'interessato è parte o l'esecuzione di misure precontrattuali adottate su richiesta dello stesso;</li>
              <li>L'adempimento di un obbligo legale al quale è soggetto il Titolare del trattamento;</li>
              <li>Il consenso dell'interessato per specifiche finalità (es. cookie non tecnici).</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Cookie Policy</h2>
            <p>
              I cookie sono piccoli file di testo che i siti visitati dagli utenti inviano ai loro terminali, 
              dove vengono memorizzati per essere ritrasmessi agli stessi siti in occasione di visite successive.
            </p>
            
            <h3 className="text-xl font-bold mt-6 mb-2">Tipologie di Cookie utilizzati</h3>
            
            <div className="space-y-4">
              <div>
                <strong className="block mb-1">1. Cookie Tecnici (Necessari)</strong>
                <p>
                  Questi cookie sono essenziali per il corretto funzionamento del sito. Includono, ad esempio, i cookie che 
                  permettono di accedere ad aree protette del sito o di ricordare le preferenze di consenso.
                </p>
              </div>
              
              <div>
                <strong className="block mb-1">2. Cookie Analitici (Google Analytics 4)</strong>
                <p>
                  Utilizziamo Google Analytics per analizzare l'utilizzo del nostro sito web in forma aggregata e anonima. 
                  Questi cookie vengono installati solo previo tuo consenso esplicito.
                </p>
              </div>

              <div>
                <strong className="block mb-1">3. Cookie di Terze Parti (Video)</strong>
                <p>
                  Il sito incorpora video da piattaforme come YouTube o Vimeo. La visualizzazione di questi contenuti 
                  potrebbe comportare l'installazione di cookie da parte di queste piattaforme.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Diritti dell'Interessato</h2>
            <p>
              In qualità di interessato, hai il diritto di chiedere al Titolare l'accesso ai tuoi dati personali, 
              la rettifica o la cancellazione degli stessi, la limitazione del trattamento o di opporti al trattamento. 
              Le richieste vanno rivolte all'indirizzo email del Titolare.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Modifiche a questa Policy</h2>
            <p>
              Il Titolare del Trattamento si riserva il diritto di apportare modifiche alla presente policy in qualunque momento 
              dandone informazione agli Utenti su questa pagina. Si prega dunque di consultare regolarmente questa pagina, 
              prendendo come riferimento la data di ultima modifica indicata in fondo.
            </p>
            <p className="text-sm text-stone-500 mt-4">
              Ultimo aggiornamento: {new Date().toLocaleDateString('it-IT')}
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}