import { motion } from "framer-motion";
import { Camera, Polaroid, BookOpen, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Package {
  name: string;
  subtitle: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  highlighted?: boolean;
}

const packages: Package[] = [
  {
    name: "DIGITAL",
    subtitle: "Il racconto digitale della festa",
    description: "",
    icon: <Camera className="w-5 h-5" />,
    features: [
      "Un fotografo per tutta la serata",
      "Consegna rapida",
      "Selezione e sviluppo degli scatti",
    ],
  },
  {
    name: "POLAROID",
    subtitle: "Tutti le vogliono: regala un ricordo!",
    description: "",
    icon: <Polaroid className="w-5 h-5" />,
    highlighted: true,
    features: [
      "Fotografia digitale",
      "Consegna rapida",
      "Sviluppo e foto selezionate",
      "Stampa e consegna a fine serata agli ospiti di un tavolo ricco di foto",
    ],
  },
  {
    name: "STORYTELLING",
    subtitle: "Per non perdere nulla.",
    description: "",
    icon: <BookOpen className="w-5 h-5" />,
    features: [
      "Pacchetto digitale",
      "Consegna digitale prioritaria su archivio dedicato",
      "Pacchetto polaroid o stampe 10×15 senza variazioni di prezzo",
      "Album della festa",
    ],
  },
];

export function PartyPackages() {
  return (
    <section className="py-24 px-4 bg-[#0a0a0a]">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-2xl md:text-3xl font-light text-white mb-4 tracking-wide">
            Scegli il pacchetto ritagliato su misura per la tua festa
          </h2>
        </motion.div>

        {/* Packages Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {packages.map((pkg, index) => (
            <motion.div
              key={pkg.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative rounded-2xl p-8 border bg-white/[0.02] backdrop-blur-sm ${
                pkg.highlighted
                  ? "border-amber-500/30 shadow-xl shadow-amber-500/5"
                  : "border-white/10"
              }`}
            >
              {/* Highlighted Badge */}
              {pkg.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-amber-500/20 text-amber-300 px-4 py-1 rounded-full text-xs font-medium tracking-wider uppercase border border-amber-500/30">
                    Più Scelto
                  </span>
                </div>
              )}

              {/* Icon & Name */}
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  pkg.highlighted 
                    ? "bg-amber-500/20 text-amber-300" 
                    : "bg-white/10 text-white/70"
                }`}>
                  {pkg.icon}
                </div>
                <h3 className={`text-sm font-medium tracking-[0.2em] uppercase ${
                  pkg.highlighted ? "text-amber-300" : "text-white/80"
                }`}>
                  {pkg.name}
                </h3>
              </div>

              {/* Subtitle */}
              <p className="text-white/60 text-sm font-light mb-6 italic">
                {pkg.subtitle}
              </p>

              {/* Divider */}
              <div className="h-px bg-white/10 mb-6" />

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-white/50 font-light leading-relaxed">
                    <span className="w-1 h-1 rounded-full bg-white/30 mt-2 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Button
                variant="ghost"
                className={`w-full group ${
                  pkg.highlighted
                    ? "text-amber-300 hover:text-amber-200 hover:bg-amber-500/10"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                Richiedi Info
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <p className="text-white/30 text-sm font-light mb-4 tracking-wide">
            Scorri in basso per vedere le nostre foto
          </p>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="w-6 h-10 border border-white/20 rounded-full mx-auto flex justify-center pt-2"
          >
            <motion.div 
              className="w-1 h-2 bg-white/40 rounded-full"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}