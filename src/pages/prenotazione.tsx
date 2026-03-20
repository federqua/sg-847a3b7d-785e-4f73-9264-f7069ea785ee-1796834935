import { useState } from "react";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { CreditCard, Landmark, Send, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BookingPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [services, setServices] = useState({
    "Reportage fotografico": false,
    "Album": false,
    "Album genitori": false,
    "Stampe / Polaroid a fine serata": false,
    "Videomaker": false,
    "Secondo Videomaker": false,
  });

  const handleServiceChange = (serviceName: string) => {
    setServices(prev => ({ ...prev, [serviceName]: !prev[serviceName as keyof typeof services] }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    
    // Validazione personalizzata
    const requiredFields = ["names", "date", "time", "partyLocation", "totalPrice", "billingInfo"];
    const newErrors: Record<string, boolean> = {};
    let hasErrors = false;

    requiredFields.forEach(field => {
      const value = formData.get(field);
      if (!value || value.toString().trim() === "") {
        newErrors[field] = true;
        hasErrors = true;
      }
    });

    if (hasErrors) {
      setErrors(newErrors);
      toast({
        title: "Dati incompleti",
        description: "Per favore, compila tutti i campi obbligatori evidenziati in rosso.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    const data = {
      names: formData.get("names"),
      date: formData.get("date"),
      time: formData.get("time"),
      groomAddress: formData.get("groomAddress"),
      brideAddress: formData.get("brideAddress"),
      church: formData.get("church"),
      partyLocation: formData.get("partyLocation"),
      totalPrice: formData.get("totalPrice"),
      billingInfo: formData.get("billingInfo"),
      services,
    };

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast({
          title: "Prenotazione Inviata",
          description: "La tua richiesta è stata confermata. Riceverai presto un riscontro.",
        });
        (e.target as HTMLFormElement).reset();
        setServices(Object.fromEntries(Object.keys(services).map(key => [key, false])) as typeof services);
      } else {
        throw new Error("Errore di invio");
      }
    } catch (error) {
      toast({
        title: "Errore",
        description: "C'è stato un problema con l'invio. Riprova più tardi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <SEO 
          title="Conferma Prenotazione Matrimonio | Federico Quagliuolo"
          description="Modulo ufficiale per la conferma dei servizi fotografici del tuo matrimonio."
        />
      </Head>
      
      <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-stone-800">
        <Navbar />

        <main className="flex-grow pt-32 pb-20 px-6 sm:px-8">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-serif text-stone-900 mb-4">
                Conferma Prenotazione
              </h1>
              <p className="text-lg text-stone-500 max-w-xl mx-auto">
                Compilate il modulo sottostante per confermare ufficialmente i servizi scelti per il vostro matrimonio e fornire i dati necessari.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8 md:p-12">
              <form onSubmit={handleSubmit} noValidate className="space-y-12">
                
                {/* 1. Gli Sposi */}
                <section>
                  <h2 className="text-2xl font-serif text-stone-900 mb-6 border-b border-stone-100 pb-2">1. Gli Sposi</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="names" className={cn(errors.names && "text-red-500")}>Nome e Cognome Sposo e Sposa *</Label>
                      <Input id="names" name="names" placeholder="Es: Marco Rossi e Giulia Bianchi" className={cn("bg-stone-50", errors.names && "border-red-500 focus-visible:ring-red-500")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date" className={cn(errors.date && "text-red-500")}>Data del Matrimonio *</Label>
                      <Input id="date" name="date" type="date" className={cn("bg-stone-50", errors.date && "border-red-500 focus-visible:ring-red-500")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time" className={cn(errors.time && "text-red-500")}>Orario Previsto Cerimonia *</Label>
                      <Input id="time" name="time" type="time" className={cn("bg-stone-50", errors.time && "border-red-500 focus-visible:ring-red-500")} />
                    </div>
                  </div>
                </section>

                {/* 2. Le Location */}
                <section>
                  <h2 className="text-2xl font-serif text-stone-900 mb-6 border-b border-stone-100 pb-2">2. Le Location</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="groomAddress">Indirizzo Casa Sposo</Label>
                      <Input id="groomAddress" name="groomAddress" placeholder="Via, Civico, Città" className="bg-stone-50" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brideAddress">Indirizzo Casa Sposa</Label>
                      <Input id="brideAddress" name="brideAddress" placeholder="Via, Civico, Città" className="bg-stone-50" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="church">Chiesa / Luogo Cerimonia (se diversa dalla location)</Label>
                      <Input id="church" name="church" placeholder="Nome e indirizzo" className="bg-stone-50" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="partyLocation" className={cn(errors.partyLocation && "text-red-500")}>Location della Festa *</Label>
                      <Input id="partyLocation" name="partyLocation" placeholder="Nome location e indirizzo" className={cn("bg-stone-50", errors.partyLocation && "border-red-500 focus-visible:ring-red-500")} />
                    </div>
                  </div>
                </section>

                {/* 3. I Servizi */}
                <section>
                  <h2 className="text-2xl font-serif text-stone-900 mb-6 border-b border-stone-100 pb-2">3. I Servizi Scelti</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    {Object.keys(services).map((serviceName) => (
                      <div key={serviceName} className="flex items-center space-x-3 bg-stone-50 p-4 rounded-lg border border-stone-100">
                        <Checkbox 
                          id={serviceName} 
                          checked={services[serviceName as keyof typeof services]}
                          onCheckedChange={() => handleServiceChange(serviceName)}
                        />
                        <Label htmlFor={serviceName} className="text-sm font-medium cursor-pointer flex-grow">
                          {serviceName}
                        </Label>
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="totalPrice" className={cn(errors.totalPrice && "text-red-500")}>Totale Preventivo Concordato (€) *</Label>
                    <Input id="totalPrice" name="totalPrice" placeholder="Es: 2500" className={cn("bg-stone-50 max-w-xs", errors.totalPrice && "border-red-500 focus-visible:ring-red-500")} />
                  </div>
                </section>

                {/* 4. Amministrazione */}
                <section>
                  <h2 className="text-2xl font-serif text-stone-900 mb-6 border-b border-stone-100 pb-2">4. Amministrazione</h2>
                  <div className="space-y-2">
                    <Label htmlFor="billingInfo" className={cn(errors.billingInfo && "text-red-500")}>Dati completi per la fatturazione dell'anticipo *</Label>
                    <p className="text-xs text-stone-500 mb-2">Inserire Nome, Cognome, Residenza, Codice Fiscale ed eventuale P.IVA</p>
                    <Textarea 
                      id="billingInfo" 
                      name="billingInfo" 
                      rows={4} 
                      className={cn("bg-stone-50 resize-none", errors.billingInfo && "border-red-500 focus-visible:ring-red-500")} 
                      placeholder="I vostri dati fiscali..."
                    />
                  </div>
                </section>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-stone-900 hover:bg-stone-800 text-white h-14 text-lg rounded-xl transition-all"
                >
                  {isSubmitting ? "Invio in corso..." : "Conferma Prenotazione"}
                  {!isSubmitting && <Send className="ml-2 w-5 h-5" />}
                </Button>
              </form>
            </div>

            {/* Payment Box */}
            <div className="mt-16 bg-stone-900 text-stone-50 rounded-2xl p-8 md:p-12 shadow-xl">
              <div className="text-center mb-10">
                <h3 className="text-3xl font-serif mb-4">Versamento dell'Anticipo</h3>
                <p className="text-stone-400">
                  Per bloccare definitivamente la data, è necessario versare l'anticipo pattuito. 
                  Potete procedere attraverso uno dei seguenti metodi sicuri:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* PayPal */}
                <a 
                  href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=f12qua@gmail.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center bg-stone-800/50 hover:bg-stone-800 p-8 rounded-xl border border-stone-700 transition-colors group"
                >
                  <Wallet className="w-10 h-10 mb-4 text-[#00457C] group-hover:scale-110 transition-transform" />
                  <span className="font-medium text-lg">PayPal</span>
                  <span className="text-xs text-stone-400 mt-2 text-center">Invio sicuro a f12qua@gmail.com</span>
                </a>

                {/* Revolut */}
                <a 
                  href="https://revolut.me/federqua" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center bg-stone-800/50 hover:bg-stone-800 p-8 rounded-xl border border-stone-700 transition-colors group"
                >
                  <CreditCard className="w-10 h-10 mb-4 text-black group-hover:scale-110 transition-transform" />
                  <span className="font-medium text-lg">Revolut</span>
                  <span className="text-xs text-stone-400 mt-2 text-center">Pagamento rapido via link</span>
                </a>

                {/* Bonifico */}
                <div className="flex flex-col items-center justify-center bg-stone-800/50 p-8 rounded-xl border border-stone-700 md:col-span-3 lg:col-span-1">
                  <Landmark className="w-10 h-10 mb-4 text-stone-300" />
                  <span className="font-medium text-lg mb-2">Bonifico Bancario</span>
                  <div className="text-center">
                    <code className="block bg-stone-900 text-stone-300 px-3 py-2 rounded text-sm mb-2 break-all">
                      IT27A0301503200000006091966
                    </code>
                    <span className="text-xs text-stone-400">Intestato a:<br/>Federico Quagliuolo</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}