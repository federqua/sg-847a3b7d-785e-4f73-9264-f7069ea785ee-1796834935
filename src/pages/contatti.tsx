import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, MapPin, Phone, Mail, Clock, CheckCircle, Loader2, Instagram, Calendar, User, MessageSquare, ArrowRight, Facebook } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { getSiteImageByKey } from "@/services/siteImagesService";
import type { SiteImage } from "@/services/siteImagesService";
import { useToast } from "@/hooks/use-toast";
import { useLocale } from "@/hooks/useLocale";
import { Footer } from "@/components/layout/Footer";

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
  const router = useRouter();
  const { t, locale } = useLocale();
  const { toast } = useToast();

  const getLocalizedHref = (path: string) => {
    return locale === 'en' ? `/en${path}` : path;
  };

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
      newErrors.name = t.contatti.errors.name;
    }

    if (!formData.email.trim()) {
      newErrors.email = t.contatti.errors.emailRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t.contatti.errors.emailInvalid;
    }

    // Data e Location resi opzionali per non bloccare i contatti iniziali
    // if (!formData.weddingDate) {
    //   newErrors.weddingDate = t.contatti.errors.date;
    // }

    // if (!formData.location.trim()) {
    //   newErrors.location = t.contatti.errors.location;
    // }

    if (!formData.message.trim()) {
      newErrors.message = t.contatti.errors.messageRequired;
    } else if (formData.message.length < 10) {
      newErrors.message = "Il messaggio deve essere di almeno 10 caratteri";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Dati incompleti",
        description: "Controlla i campi evidenziati in rosso prima di inviare.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          date: formData.weddingDate,
          location: formData.location,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Errore nell'invio");

      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (error: any) {
      console.error("Error submitting form:", error);
      setIsSubmitting(false);
      toast({
        title: t.common.error,
        description: error.message || "Impossibile inviare il messaggio. Riprova più tardi.",
        variant: "destructive",
      });
    }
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
          <title>{t.contatti.successTitle} | Federqua - Wedding Photography</title>
          <meta name="description" content={t.contatti.successDesc} />
        </Head>

        <Navbar />

        <main className="min-h-screen bg-stone-50 pt-32 pb-20 px-6">
          <div className="container mx-auto max-w-2xl text-center">
            <div className="bg-white rounded-sm shadow-sm p-12 md:p-16">
              <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle className="w-10 h-10 text-stone-700" />
              </div>
              
              <h1 className="text-3xl md:text-4xl font-serif text-stone-900 mb-6">
                {t.contatti.thankYouTitle}
              </h1>
              
              <p className="text-stone-600 text-lg leading-relaxed mb-8">
                {t.contatti.thankYouDesc}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  href={getLocalizedHref("/portfolio")}
                  className="inline-block bg-stone-900 text-white px-8 py-4 text-xs uppercase tracking-widest hover:bg-stone-800 transition-colors"
                >
                  {t.contatti.backPortfolio}
                </Link>
                <Link 
                  href={getLocalizedHref("/")}
                  className="inline-block border border-stone-300 text-stone-600 px-8 py-4 text-xs uppercase tracking-widest hover:border-stone-900 hover:text-stone-900 transition-colors"
                >
                  {t.contatti.backHome}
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
        <title>{t.contatti.metaTitle} | Frontpage Studio - Wedding Photography</title>
        <meta name="description" content={t.contatti.metaDesc} />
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
              {t.contatti.heroLabel}
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-white mb-8 leading-tight">
              {t.contatti.heroTitle} <span className="italic text-stone-300 font-light">{t.contatti.heroTitleItalic}</span>
            </h1>
            <p className="text-stone-200 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto">
              {t.contatti.heroDesc}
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
                  {t.contatti.formTitle}
                </h2>
                <p className="text-stone-500 text-sm mb-8">
                  {t.contatti.formDesc}
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-stone-700 text-sm font-medium">
                        {t.contatti.labels.name} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t.contatti.placeholders.name}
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
                        {t.contatti.labels.email} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t.contatti.placeholders.email}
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
                      {t.contatti.labels.phone}
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={t.contatti.placeholders.phone}
                      className="rounded-none border-stone-200 focus:border-stone-400 focus:ring-stone-400"
                    />
                  </div>

                  {/* Wedding Date & Location Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="weddingDate" className="text-stone-700 text-sm font-medium">
                        {t.contatti.labels.date}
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
                        {t.contatti.labels.location}
                      </Label>
                      <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder={t.contatti.placeholders.location}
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
                      {t.contatti.labels.message} <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder={t.contatti.placeholders.message}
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
                        {t.contatti.submitting}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        {t.contatti.submit}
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
                  <h3 className="font-serif text-2xl mb-6">{t.contatti.infoTitle}</h3>
                  <div className="space-y-4">
                    <a 
                      href="mailto:federico@frontpagestudio.it" 
                      className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors group"
                    >
                      <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Mail className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">{t.contatti.labels.email}</p>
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
                        <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">{t.contatti.labels.phone}</p>
                        <p className="font-medium text-stone-900">+39 375 590 6426</p>
                      </div>
                    </a>

                    <div className="flex items-start gap-4 p-4 bg-stone-50 rounded-lg">
                      <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">{t.contatti.studio}</p>
                        <p className="font-medium text-stone-900">Vicolo I Conservatorio 18</p>
                        <p className="text-stone-600 text-sm">Avellino</p>
                        <p className="text-stone-500 text-sm mt-1">{t.contatti.appointment}</p>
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
                        <p className="text-xs uppercase tracking-widest text-white/60 mb-1">{t.contatti.book}</p>
                        <p className="font-medium">{t.contatti.bookCall}</p>
                      </div>
                    </a>
                  </div>
                </div>

                {/* SOCIAL */}
                <div>
                  <h3 className="font-serif text-xl mb-4">{t.contatti.follow}</h3>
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
                    {t.contatti.travelInfo}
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
              <p className="font-serif text-2xl">{t.contatti.map}</p>
              <p className="text-white/70 text-sm mt-2">{t.contatti.mapDesc}</p>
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