import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface CompactCarouselProps {
  images: string[];
  title: string;
}

// Prima galleria: carosello orizzontale compatto e fluido con frecce minimali e drag/swipe naturale.
export function QuoteCompactCarousel({ images, title }: CompactCarouselProps) {
  const railRef = useRef<HTMLDivElement>(null);

  if (images.length === 0) return null;

  const slide = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.65);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section className="py-24 sm:py-36 bg-white">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: EASE }}
        className="max-w-5xl mx-auto px-5 mb-12 sm:mb-16 text-center"
      >
        <h2 className="font-editorial text-3xl sm:text-5xl font-light tracking-[0.04em] text-black">
          {title}
        </h2>
        <div className="mx-auto mt-6 h-px w-10 bg-black/20" />
      </motion.div>

      <div className="relative max-w-6xl mx-auto">
        <div
          ref={railRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth px-5 sm:px-10 pb-4 cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <motion.figure
              key={src + i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.9, delay: Math.min(i * 0.06, 0.3), ease: EASE }}
              className="snap-center shrink-0 w-[64vw] sm:w-[34vw] lg:w-[24vw] aspect-[4/5] overflow-hidden bg-neutral-100 group"
            >
              <motion.img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                initial={{ scale: 1.04 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 1.2, ease: EASE }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </motion.figure>
          ))}
        </div>

        {images.length > 2 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => slide(-1)}
              aria-label="Immagine precedente"
              className="h-10 w-10 rounded-full border border-black/15 flex items-center justify-center text-black/70 hover:border-black hover:text-black transition-colors duration-300"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              aria-label="Immagine successiva"
              className="h-10 w-10 rounded-full border border-black/15 flex items-center justify-center text-black/70 hover:border-black hover:text-black transition-colors duration-300"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ParallaxFrame({ src, wide }: { src: string; wide: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 1, ease: EASE }}
      className={`overflow-hidden bg-neutral-100 group ${wide ? "col-span-2 aspect-[16/10]" : "aspect-[3/4]"}`}
    >
      <motion.img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        style={{ y }}
        initial={{ scale: 1.04 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-70px" }}
        transition={{ duration: 1.3, ease: EASE }}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    </motion.div>
  );
}

// Seconda galleria (posizionata DOPO il preventivo): apparizione fluida allo scorrimento + parallasse sottile.
export function QuoteImagineGallery({ images, title }: { images: string[]; title: string }) {
  if (images.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto px-5 py-28 sm:py-40 border-t border-black/10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: EASE }}
        className="text-center mb-16 sm:mb-24"
      >
        <h2 className="font-editorial text-3xl sm:text-5xl font-light text-black">{title}</h2>
        <div className="mx-auto mt-6 h-px w-10 bg-black/20" />
      </motion.div>
      <div className="grid grid-cols-2 gap-4 sm:gap-7">
        {images.map((src, i) => (
          <ParallaxFrame key={src + i} src={src} wide={i % 3 === 0} />
        ))}
      </div>
    </section>
  );
}
