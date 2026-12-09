import { useState, FormEvent } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import Head from "next/head";
import { SchemaOrg } from "@/components/SchemaOrg";
import { motion } from "framer-motion";
import { MasonryGallery } from "@/components/MasonryGallery";

// Utilizziamo immagini già presenti nel sito/database
const PORTFOLIO_IMAGES = [
  { src: "https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650754209-lq4ool.webp", alt: "Sposi in Campania" },
  { src: "https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650766341-op18l.webp", alt: "Dettagli matrimonio" },
  { src: "https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-alessia-e-rene-gallery/1772026441916-famyw.webp", alt: "Emozioni sposi" },
  { src: "https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1772549773962-utkd8t.webp", alt: "Reportage matrimonio" },
  { src: "https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-temp-gallery/1774650754209-lq4ool.webp", alt: "Sposi in Campania - dettaglio" },
  { src: "https://hcmjdepyqmnncjyzbgwr.supabase.co/storage/v1/object/public/wedding-photos/projects-alessia-e-rene-gallery/1772026441916-famyw.webp", alt: "Emozioni autentiche" }
];

export default function FotografoMatrimonioCampania() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!privacyAccepted) {
      setSubmitError("Devi accettare l'informativa sulla privacy per proseguire.");
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError("");
    
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      date: formData.get("date"),
      location: formData.get("ceremony_location") + " / " + formData.get("reception_location"),
      message: `
Servizio richiesto: ${formData.get("service_type")}
Luogo preparazione: ${formData.get("prep_location")}
Cerimonia: ${formData.get("ceremony_location")}
Ricevimento: ${formData.get("reception_location")}

Messaggio aggiuntivo:
${formData.get("message")}
      `,
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        setSubmitSuccess(true);
        // Qui andrebbe inserito l'evento di tracking (es. dataLayer.push per GTM)
        // window.dataLayer = window.dataLayer || [];
        // window.dataLayer.push({ event: 'form_submission_success' });
      } else {
        setSubmitError(result.message || "Si è verificato un errore.");
      }
    } catch (err) {
      setSubmitError("Si è verificato un errore di connessione. Riprova più tardi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToForm = () => {
    document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <Head>
        <title>Fotografo Matrimonio Campania | Frontpage Studio</title>
        <meta name="description" content="Fotografo di matrimonio in Campania. Un racconto naturale, discreto e autentico, costruito attraverso le persone, le emozioni e i momenti unici." />
        <link rel="canonical" href="https://www.frontpagestudio.it/fotografo-matrimonio-campania" />
        <meta property="og:title" content="Fotografo Matrimonio Campania | Frontpage Studio" />
        <meta property="og:description" content="Fotografia matrimoniale in Campania. Reportage autentico e discreto." />
        <meta property="og:url" content="https://www.frontpagestudio.it/fotografo-matrimonio-campania" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={PORTFOLIO_IMAGES[0].src} />
      </Head>
      <SchemaOrg type="localbusiness" />

      <Navbar />

      <main className="bg-[#0a0a0a] text-white selection:bg-[#d97706] selection:text-white">
        {/* SEZIONE 1 — Hero */}
        <section className="relative h-[90vh] min-h-[600px] w-full overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0">
            <img
              src={PORTFOLIO_IMAGES[0].src}
              alt="Il vostro matrimonio, vissuto autenticamente in Campania"
              className="w-full h-full object-cover opacity-60"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#0a0a0a]" />
          </div>
          
          <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-serif tracking-tight mb-6 leading-tight">
                Il vostro matrimonio,<br />così come è stato vissuto.
              </h1>
              <p className="text-lg md:text-xl font-light mb-10 max-w-2xl mx-auto text-white/80 leading-relaxed">
                Fotografia matrimoniale in Campania. Un racconto naturale, discreto e autentico, costruito attraverso le persone, le emozioni e i momenti che rendono unica la vostra giornata.
              </p>
              <Button 
                onClick={scrollToForm}
                className="bg-[#d97706] hover:bg-[#b45309] text-white rounded-none px-12 py-7 text-xs tracking-widest uppercase transition-all duration-300"
              >
                Richiedi un preventivo
              </Button>
            </motion.div>
          </div>
        </section>

        {/* SEZIONE 2 — Il nostro approccio */}
        <section className="py-24 md:py-32 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-8 leading-tight">
                Non mettiamo in scena il vostro matrimonio.<br />
                <span className="text-[#d97706]">Lo raccontiamo.</span>
              </h2>
              <div className="space-y-6 text-white/70 font-light leading-relaxed text-lg">
                <p>
                  Siamo convinti che la magia di un matrimonio risieda nella spontaneità. Non vogliamo trasformare il vostro giorno in un set fotografico costruito: preferiamo osservare, anticipare i momenti e documentare quello che succede realmente.
                </p>
                <p>
                  Non sarete obbligati a posare continuamente. Il nostro lavoro consiste nel raccontare le vostre emozioni, le reazioni degli invitati, i rapporti autentici e l'atmosfera vera della giornata, lasciandovi liberi di vivere il vostro momento.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="aspect-[4/5] overflow-hidden rounded-sm"
            >
              <img
                src={PORTFOLIO_IMAGES[1].src}
                alt="Approccio documentaristico al matrimonio"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
                loading="lazy"
              />
            </motion.div>
          </div>
        </section>

        {/* SEZIONE 3 — Il Reportage */}
        <section className="py-24 md:py-32 px-6 bg-[#111]">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-16 text-center"
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-6">Il Reportage</h2>
              <p className="text-white/70 font-light max-w-2xl mx-auto text-lg">
                Una selezione di storie autentiche. Nessuna costruzione, solo la realtà della giornata.
              </p>
            </motion.div>
            
            <MasonryGallery images={PORTFOLIO_IMAGES} columns={3} gap={16} />
          </div>
        </section>

        {/* SEZIONE 4 — Chi Siamo */}
        <section className="py-24 md:py-32 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="order-2 md:order-1 aspect-square overflow-hidden rounded-sm grayscale hover:grayscale-0 transition-all duration-700"
            >
              <img
                src={PORTFOLIO_IMAGES[3].src}
                alt="Federico Quagliuolo"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="order-1 md:order-2"
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-8 leading-tight">
                Uno sguardo attento,<br />
                una presenza discreta.
              </h2>
              <div className="space-y-6 text-white/70 font-light leading-relaxed text-lg">
                <p>
                  Sono Federico Quagliuolo, fondatore di Frontpage Studio. Il mio approccio alla fotografia nasce dal desiderio di raccontare la verità delle persone.
                </p>
                <p>
                  Porto nei matrimoni un mix di sensibilità visiva ed esperienza tecnica, per garantire che ogni scatto non sia solo bello esteticamente, ma abbia un reale peso emotivo. Il mio obiettivo è essere invisibile quando serve, ma sempre presente nei momenti che contano.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SEZIONE 5 — Come lavoriamo */}
        <section className="py-24 md:py-32 px-6 bg-[#111]">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-20 text-center"
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-6">Come lavoriamo</h2>
              <p className="text-white/70 font-light max-w-2xl mx-auto text-lg">
                Un processo chiaro, progettato per mettervi a vostro agio dal primo momento.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-12">
              {[
                {
                  step: "01",
                  title: "Ci conosciamo",
                  desc: "Ascoltiamo le vostre esigenze, comprendiamo come immaginate il vostro matrimonio e rispondiamo a tutte le vostre domande."
                },
                {
                  step: "02",
                  title: "Viviamo la giornata",
                  desc: "Lavoriamo con estrema discrezione, documentando i momenti senza forzare le situazioni o interrompere i festeggiamenti."
                },
                {
                  step: "03",
                  title: "Conserviamo il ricordo",
                  desc: "Selezioniamo le immagini migliori con cura e le post-produciamo, consegnandole attraverso una galleria privata online."
                }
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                  className="space-y-6"
                >
                  <span className="text-[#d97706] font-serif text-5xl opacity-50">{item.step}</span>
                  <h3 className="text-2xl font-serif">{item.title}</h3>
                  <p className="text-white/60 font-light leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SEZIONE 6 — Cosa comprende il servizio */}
        <section className="py-24 md:py-32 px-6 border-b border-white/5">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-16 text-center">
              Cosa comprende il servizio
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {[
                "Copertura fotografica completa della giornata",
                "Fotografi professionisti in base alle esigenze",
                "Selezione accurata e post-produzione delle immagini",
                "Consegna delle fotografie in alta risoluzione",
                "Galleria online privata per sposi e ospiti",
                "Consulenza per la realizzazione di album fotografici"
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <CheckCircle2 className="w-6 h-6 text-[#d97706] shrink-0 mt-1" />
                  <p className="text-lg text-white/80 font-light leading-relaxed">{feature}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SEZIONE 7 — FAQ */}
        <section className="py-24 md:py-32 px-6 bg-[#111]">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-16 text-center">
              Domande Frequenti
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {[
                { q: "Quanto costa un servizio fotografico matrimoniale?", a: "Ogni matrimonio è diverso. Il preventivo viene elaborato su misura in base alla data, alla location e alle specifiche esigenze degli sposi." },
                { q: "Quanti fotografi saranno presenti al matrimonio?", a: "Di norma lavoriamo in team di due fotografi per garantire la massima copertura e documentare ogni prospettiva, ma adeguiamo il numero in base alla complessità dell'evento." },
                { q: "Quanto dura il servizio fotografico?", a: "Il servizio copre l'intera giornata, dai preparativi fino ai festeggiamenti, seguendo il flusso naturale degli eventi senza limiti rigidi di orario." },
                { q: "Quando vengono consegnate le fotografie?", a: "Dedichiamo molta cura alla selezione e alla post-produzione. Vi comunicheremo le tempistiche esatte in fase di preventivo, assicurando standard qualitativi altissimi." },
                { q: "È possibile realizzare anche un album?", a: "Sì, offriamo un'ampia scelta di album e stampe Fine Art realizzate da laboratori artigianali selezionati per preservare il vostro racconto nel tempo." },
                { q: "Lavorate soltanto a Napoli e Avellino?", a: "Assolutamente no. Siamo basati in Campania ma lavoriamo in tutto il territorio nazionale, ovunque ci sia una storia da raccontare." },
                { q: "È possibile richiedere anche il servizio video?", a: "Sì. Collaboriamo con videomaker che condividono il nostro stesso approccio documentaristico e non invadente." }
              ].map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border-white/10">
                  <AccordionTrigger className="text-left text-lg font-light hover:text-[#d97706] hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-white/60 font-light leading-relaxed text-base">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* SEZIONE 8 — Modulo di Contatto */}
        <section id="contact-form" className="py-24 md:py-32 px-6">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif mb-6">Raccontateci il vostro matrimonio.</h2>
              <p className="text-white/70 font-light text-lg max-w-2xl mx-auto">
                Indicateci qualche informazione sulla vostra giornata. Vi ricontatteremo rapidamente per prepararvi una proposta dedicata.
              </p>
            </motion.div>

            {submitSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#111] p-12 text-center rounded-sm border border-white/5"
              >
                <CheckCircle2 className="w-16 h-16 text-[#d97706] mx-auto mb-6" />
                <h3 className="text-2xl font-serif mb-4">Richiesta Inviata</h3>
                <p className="text-white/70 font-light">
                  Grazie per averci scritto. Abbiamo ricevuto le vostre informazioni e vi risponderemo al più presto.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-8 bg-[#111] p-8 md:p-12 rounded-sm border border-white/5">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label htmlFor="name" className="text-white/70 font-light">Nome e Cognome *</Label>
                    <Input id="name" name="name" required className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="email" className="text-white/70 font-light">Email *</Label>
                    <Input id="email" name="email" type="email" required className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="phone" className="text-white/70 font-light">Numero di telefono *</Label>
                    <Input id="phone" name="phone" type="tel" required className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="date" className="text-white/70 font-light">Data del matrimonio *</Label>
                    <Input id="date" name="date" type="date" required className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12 [color-scheme:dark]" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="prep_location" className="text-white/70 font-light">Luogo preparativi</Label>
                    <Input id="prep_location" name="prep_location" className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="ceremony_location" className="text-white/70 font-light">Luogo cerimonia *</Label>
                    <Input id="ceremony_location" name="ceremony_location" required className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12" />
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <Label htmlFor="reception_location" className="text-white/70 font-light">Location del ricevimento *</Label>
                    <Input id="reception_location" name="reception_location" required className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none h-12" />
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <Label className="text-white/70 font-light mb-4 block">Servizio richiesto *</Label>
                    <div className="flex flex-wrap gap-6">
                      {["Solo Fotografia", "Fotografia e Video", "Solo Video"].map((service) => (
                        <label key={service} className="flex items-center gap-3 cursor-pointer group">
                          <input type="radio" name="service_type" value={service} required className="w-4 h-4 accent-[#d97706] bg-transparent border-white/20" />
                          <span className="text-white/80 font-light group-hover:text-white transition-colors">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3 md:col-span-2">
                    <Label htmlFor="message" className="text-white/70 font-light">Parlateci di voi e del vostro matrimonio (min 10 caratteri) *</Label>
                    <Textarea 
                      id="message" 
                      name="message" 
                      required 
                      minLength={10}
                      className="bg-transparent border-white/20 focus:border-[#d97706] text-white rounded-none min-h-[150px] resize-none" 
                    />
                  </div>
                </div>

                {submitError && (
                  <div className="p-4 bg-red-900/20 border border-red-500/50 text-red-200 text-sm">
                    {submitError}
                  </div>
                )}

                <div className="space-y-6 pt-4 border-t border-white/10">
                  <div className="flex items-start gap-3">
                    <Checkbox 
                      id="privacy" 
                      checked={privacyAccepted}
                      onCheckedChange={(checked) => setPrivacyAccepted(checked as boolean)}
                      className="mt-1 border-white/30 data-[state=checked]:bg-[#d97706] data-[state=checked]:border-[#d97706]"
                    />
                    <label htmlFor="privacy" className="text-sm text-white/50 font-light leading-relaxed cursor-pointer">
                      Ho letto e accetto l'<Link href="/cookie-policy" className="underline hover:text-white">informativa sulla privacy</Link> e acconsento al trattamento dei dati personali per la gestione della richiesta di preventivo. *
                    </label>
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-[#d97706] hover:bg-[#b45309] text-white rounded-none h-16 text-xs tracking-widest uppercase transition-all duration-300 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Invio in corso...
                      </span>
                    ) : (
                      "Richiedi il tuo preventivo"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}