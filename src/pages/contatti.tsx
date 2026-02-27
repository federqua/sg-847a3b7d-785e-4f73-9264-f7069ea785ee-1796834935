import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, MapPin, Phone, Mail, Clock, CheckCircle, Loader2, Instagram, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { getSiteImageByKey } from "@/services/siteImagesService";
import type { SiteImage } from "@/services/siteImagesService";

interface FormData {
  name: string;
  email: string;
  phone: string;
  weddingDate: string;
  location: string;
  message: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function Contatti() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    weddingDate: "",
    location: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [headerImage, setHeaderImage] = useState<SiteImage | null>(null);

  useEffect(() => {
    async function loadHeaderImage() {
      const image = await getSiteImageByKey("contatti-header");
      if (image) {
        setHeaderImage(image);
      }
    }
    loadHeaderImage();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Il nome è obbligatorio";
    }

    if (!formData.email.trim()) {
      newErrors.email = "L'email è obbligatoria";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Inserisci un'email valida";
    }

    if (!formData.weddingDate) {
      newErrors.weddingDate = "La data del matrimonio è obbligatoria";
    }

    if (!formData.location.trim()) {
      newErrors.location = "La location è obbligatoria";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Il messaggio è obbligatorio";
    } else if (formData.message.length < 20) {
      newErrors.message = "Il messaggio deve essere di almeno 20 caratteri";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Simulate API call - in production, send to your backend/Supabase
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  if (isSubmitted) {
    return (
      <>
        <Head>
          <title>Messaggio Inviato | Federqua - Wedding Photography</title>
          <meta name="description" content="Grazie per avermi contattato. Ti risponderò al più presto." />
        </Head>

        <Navbar />

        <main className="min-h-screen bg-stone-50 pt-32 pb-20 px-6">
          <div className="container mx-auto max-w-2xl text-center">
            <div className="bg-white rounded-sm shadow-sm p-12 md:p-16">
              <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle className="w-10 h-10 text-stone-700" />
              </div>
              
              <h1 className="text-3xl md:text-4xl font-serif text-stone-900 mb-6">
                Grazie per il tuo messaggio
              </h1>
              
              <p className="text-stone-600 text-lg leading-relaxed mb-8">
                Ho ricevuto la tua richiesta e ti risponderò entro 24-48 ore. 
                Nel frattempo, puoi esplorare il mio portfolio per conoscere meglio il mio stile.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/portfolio"
                  className="bg-stone-900 text-white hover:bg-stone-800 px-8 py-3 text-xs tracking-widest uppercase inline-block transition-all duration-300"
                >
                  Vai al Portfolio
                </Link>
                <Link
                  href="/"
                  className="border border-stone-300 text-stone-700 hover:bg-stone-100 px-8 py-3 text-xs tracking-widest uppercase inline-block transition-all duration-300"
                >
                  Torna alla Home
                </Link>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Contatti | Frontpage Studio - Wedding Photography</title>
        <meta name="description" content="Contattami per il tuo matrimonio. Raccontiamo insieme la vostra storia." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-stone-50">
        {/* Hero Section */}
        <section 
          className="pt-32 pb-16 px-6 bg-white relative overflow-hidden"
          style={{
            backgroundImage: headerImage ? `url(${headerImage.image_url})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-black/40" />
          <div className="container mx-auto max-w-4xl text-center relative z-10">
            <span className="text-stone-300 text-xs tracking-[0.3em] uppercase block mb-6">
              Get in Touch
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-white mb-8 leading-tight">
              Iniziamo a <span className="italic text-stone-300 font-light">parlare</span>
            </h1>
            <p className="text-stone-200 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto">
              Raccontami del vostro matrimonio. Ogni storia è unica e voglio conoscere la vostra.
              Compila il form qui sotto e ti risponderò al più presto.
            </p>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-20 px-6">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              {/* Form */}
              <div className="bg-white p-8 md:p-12 rounded-sm shadow-sm">
                <h2 className="text-2xl font-serif text-stone-900 mb-2">
                  Richiedi Informazioni
                </h2>
                <p className="text-stone-500 text-sm mb-8">
                  Compila tutti i campi obbligatori. Ti risponderò entro 24-48 ore.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-stone-700 text-sm font-medium">
                        Nome e Cognome <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Mario Rossi"
                        className={cn(
                          "rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400",
                          errors.name && "border-red-300"
                        )}
                      />
                      {errors.name && (
                        <p className="text-red-500 text-xs">{errors.name}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-stone-700 text-sm font-medium">
                        Email <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="mario@example.com"
                        className={cn(
                          "rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400",
                          errors.email && "border-red-300"
                        )}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-stone-700 text-sm font-medium">
                      Telefono
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+39 123 456 7890"
                      className="rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400"
                    />
                  </div>

                  {/* Wedding Date & Location Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="weddingDate" className="text-stone-700 text-sm font-medium">
                        Data Matrimonio <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="weddingDate"
                        name="weddingDate"
                        type="date"
                        value={formData.weddingDate}
                        onChange={handleChange}
                        className={cn(
                          "rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400",
                          errors.weddingDate && "border-red-300"
                        )}
                      />
                      {errors.weddingDate && (
                        <p className="text-red-500 text-xs">{errors.weddingDate}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-stone-700 text-sm font-medium">
                        Location <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="Villa, Città, Regione"
                        className={cn(
                          "rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400",
                          errors.location && "border-red-300"
                        )}
                      />
                      {errors.location && (
                        <p className="text-red-500 text-xs">{errors.location}</p>
                      )}
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-stone-700 text-sm font-medium">
                      Raccontami la vostra storia <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Come vi siete conosciuti? Che tipo di matrimonio state pianificando? Cosa è più importante per voi?"
                      rows={6}
                      className={cn(
                        "rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400 resize-none",
                        errors.message && "border-red-300"
                      )}
                    />
                    {errors.message && (
                      <p className="text-red-500 text-xs">{errors.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-stone-900 text-white hover:bg-stone-800 rounded-none py-6 text-xs tracking-widest uppercase font-medium transition-all duration-300"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Invio in corso...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Invia Richiesta
                      </>
                    )}
                  </Button>
                </form>
              </div>

              {/* CONTACT INFO */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-8"
              >
                <div>
                  <h3 className="font-serif text-2xl mb-6">Informazioni di contatto</h3>
                  <div className="space-y-4">
                    <a 
                      href="mailto:federico@frontpagestudio.it" 
                      className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors group"
                    >
                      <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Mail className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">Email</p>
                        <p className="font-medium text-stone-900">federico@frontpagestudio.it</p>
                      </div>
                    </a>

                    <a 
                      href="tel:+393755906426" 
                      className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors group"
                    >
                      <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Phone className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">Telefono</p>
                        <p className="font-medium text-stone-900">+39 375 590 6426</p>
                      </div>
                    </a>

                    <div className="flex items-start gap-4 p-4 bg-stone-50 rounded-lg">
                      <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">Studio</p>
                        <p className="font-medium text-stone-900">Vicolo I Conservatorio 18</p>
                        <p className="text-stone-600 text-sm">Avellino</p>
                        <p className="text-stone-500 text-sm mt-1">Su appuntamento</p>
                      </div>
                    </div>

                    <a 
                      href="https://koalendar.com/e/call-per-matrimonio-frontpage-studio" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-4 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors group"
                    >
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-white/60 mb-1">Prenota</p>
                        <p className="font-medium">Call gratuita - Prenota ora</p>
                      </div>
                    </a>
                  </div>
                </div>

                {/* SOCIAL */}
                <div>
                  <h3 className="font-serif text-xl mb-4">Seguimi</h3>
                  <div className="flex gap-4">
                    <a 
                      href="https://www.instagram.com/frontpage.studio/"
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center text-white hover:bg-stone-700 transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                <div className="p-6 bg-stone-100 rounded-lg">
                  <p className="text-stone-600 text-sm leading-relaxed">
                    Viaggio in tutta Italia per catturare le vostre storie più importanti. 
                    Disponibilità limitata: solo 20 matrimoni all'anno.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Map Placeholder */}
        <section className="h-[400px] bg-stone-200 relative overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center opacity-70" 
               style={{ backgroundImage: "url('https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=2574&auto=format&fit=crop')" }} />
          <div className="absolute inset-0 bg-stone-900/30" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <MapPin className="w-8 h-8 mx-auto mb-4" />
              <p className="font-serif text-2xl">Napoli - Avellino - Italia</p>
              <p className="text-white/70 text-sm mt-2">Disponibile in tutta Italia e all'estero</p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white py-16 px-6 border-t border-stone-100">
          <div className="container mx-auto text-center">
            <p className="font-serif text-stone-900 text-2xl mb-6">Frontpage Studio</p>
            <p className="text-stone-500 text-sm font-light mb-8">
              Wedding Photography & Cinematography
            </p>
            <div className="flex justify-center gap-8 mb-8 text-xs tracking-[0.2em] uppercase text-stone-500">
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Instagram</a>
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Vimeo</a>
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Youtube</a>
              <a href="#" className="hover:text-stone-900 transition-colors duration-300">Email</a>
            </div>
            <p className="text-stone-400 text-xs">Copyright: Frontpage Studio di Federico, è fatto divieto assoluto di riproduzione, anche parziale, di qualsiasi contenuto sul sito.</p>
          </div>
        </footer>
      </main>
    </>
  );
}