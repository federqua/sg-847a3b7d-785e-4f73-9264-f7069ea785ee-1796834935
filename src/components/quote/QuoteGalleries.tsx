import { useRef } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

function HorizontalPhotoRail({ images }: { images: string[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  if (images.length === 0) return null;

  const slide = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.65);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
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
  );
}

interface CompactCarouselProps {
  images: string[];
  title: string;
}

// Prima galleria: carosello orizzontale compatto e fluido con frecce minimali e drag/swipe naturale.
export function QuoteCompactCarousel({ images, title }: CompactCarouselProps) {
  if (images.length === 0) return null;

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

      <HorizontalPhotoRail images={images} />
    </section>
  );
}

function MasonryCard({ src, className, delay = 0 }: { src: string; className: string; delay?: number }) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 1, delay, ease: EASE }}
      className={`overflow-hidden bg-neutral-100 group ${className}`}
    >
      <motion.img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        initial={{ scale: 1.04 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-70px" }}
        transition={{ duration: 1.25, ease: EASE }}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    </motion.figure>
  );
}

// Seconda galleria ("Immaginatevi qui"): prime 3 foto in masonry editoriale + slider orizzontale sotto con tutte le altre.
export function QuoteImagineGallery({ images, title }: { images: string[]; title: string }) {
  if (images.length === 0) return null;

  const topThree = images.slice(0, 3);
  const rest = images.slice(3);

  return (
    <section className="py-28 sm:py-40 border-t border-black/10 bg-white">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: EASE }}
        className="max-w-5xl mx-auto px-5 text-center mb-14 sm:mb-20"
      >
        <h2 className="font-editorial text-3xl sm:text-5xl font-light text-black">{title}</h2>
        <div className="mx-auto mt-6 h-px w-10 bg-black/20" />
      </motion.div>

      <div className="max-w-5xl mx-auto px-5">
        {topThree.length === 1 && (
          <MasonryCard src={topThree[0]} className="aspect-[16/10] w-full" />
        )}

        {topThree.length === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start">
            <MasonryCard src={topThree[0]} className="sm:col-span-7 aspect-[4/5]" />
            <MasonryCard src={topThree[1]} className="sm:col-span-5 aspect-[3/4] sm:mt-10" delay={0.1} />
          </div>
        )}

        {topThree.length === 3 && (
          <div className="grid grid-cols-12 gap-3 sm:gap-6 items-stretch">
            <MasonryCard
              src={topThree[0]}
              className="col-span-12 sm:col-span-7 aspect-[4/5] sm:aspect-auto sm:min-h-[540px]"
            />
            <div className="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-6">
              <MasonryCard src={topThree[1]} className="aspect-[4/5] sm:aspect-[4/3]" delay={0.1} />
              <MasonryCard src={topThree[2]} className="aspect-[4/5] sm:aspect-[4/3]" delay={0.18} />
            </div>
          </div>
        )}
      </div>

      {rest.length > 0 && (
        <div className="mt-8 sm:mt-12">
          <HorizontalPhotoRail images={rest} />
        </div>
      )}
    </section>
  );
}
