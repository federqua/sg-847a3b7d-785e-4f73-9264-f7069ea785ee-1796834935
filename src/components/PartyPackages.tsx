import { motion } from "framer-motion";
import { Check, Star, Crown, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Package {
  name: string;
  price: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  highlighted?: boolean;
  color: string;
}

const packages: Package[] = [
  {
    name: "BRONZE",
    price: "1.800€",
    description: "Ideale per catturare l'essenza della festa",
    icon: <Star className="w-6 h-6" />,
    color: "from-amber-700/20 to-amber-900/20 border-amber-700/30",
    features: [
      "6 ore di presenza",
      "Foto del buffet allestito",
      "Scatti durante il party",
      "Galleria online privata",
      "50 foto ritoccate in digitale",
    ],
  },
  {
    name: "SILVER",
    price: "2.400€",
    description: "La scelta perfetta per un racconto completo",
    icon: <Gem className="w-6 h-6" />,
    highlighted: true,
    color: "from-slate-400/20 to-slate-600/20 border-slate-400/40",
    features: [
      "8 ore di presenza",
      "Foto del buffet e allestimenti",
      "Scatti durante tutto il party",
      "Mini book 20x20 cm (20 pagine)",
      "Galleria online privata",
      "100 foto ritoccate in digitale",
      "Consegna in 7 giorni",
    ],
  },
  {
    name: "GOLD",
    price: "3.200€",
    description: "L'esperienza completa per ricordare ogni istante",
    icon: <Crown className="w-6 h-6" />,
    color: "from-yellow-500/20 to-amber-600/20 border-yellow-500/40",
    features: [
      "10 ore di presenza",
      "Foto del buffet, allestimenti e dettagli",
      "Scatti durante tutto il party e dopo cena",
      "Album professionale 30x30 cm (40 pagine)",
      "Galleria online privata con download",
      "200 foto ritoccate in digitale",
      "Consegna in 5 giorni",
      "Stampa fine art 50x70 cm inclusa",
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
          <h2 className="text-3xl md:text-4xl font-light text-white mb-4 tracking-wide">
            I Nostri Pacchetti
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto font-light">
            Scegli l'esperienza che più si adatta alla tua festa. Ogni pacchetto è personalizzabile.
          </p>
        </motion.div>

        {/* Packages Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {packages.map((pkg, index) => (
            <motion.div
              key={pkg.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative rounded-2xl p-8 border bg-gradient-to-br ${pkg.color} ${
                pkg.highlighted
                  ? "scale-105 shadow-2xl shadow-white/5 border-slate-400/50"
                  : "border-white/10"
              }`}
            >
              {/* Highlighted Badge */}
              {pkg.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-slate-400 text-black px-4 py-1 rounded-full text-xs font-medium tracking-wider uppercase">
                    Più Scelto
                  </span>
                </div>
              )}

              {/* Icon */}
              <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center mb-6 text-white">
                {pkg.icon}
              </div>

              {/* Name */}
              <h3 className="text-xl font-medium text-white mb-2 tracking-wider">
                {pkg.name}
              </h3>

              {/* Price */}
              <div className="mb-4">
                <span className="text-3xl font-light text-white">{pkg.price}</span>
              </div>

              {/* Description */}
              <p className="text-white/50 text-sm mb-6 font-light">
                {pkg.description}
              </p>

              {/* Divider */}
              <div className="h-px bg-white/10 mb-6" />

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-white/70">
                    <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="font-light">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Button
                className={`w-full ${
                  pkg.highlighted
                    ? "bg-white text-black hover:bg-white/90"
                    : "bg-white/10 text-white hover:bg-white/20 border border-white/20"
                }`}
              >
                Richiedi Info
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
          <p className="text-white/40 text-sm font-light mb-4">
            Scorri in basso per vedere le nostre foto
          </p>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-6 h-10 border border-white/20 rounded-full mx-auto flex justify-center pt-2"
          >
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}