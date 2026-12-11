import { motion } from "framer-motion";

interface GalleryProps {
  images: string[];
  title: string;
}

export function QuoteEditorialGallery({ images, title }: GalleryProps) {
  if (images.length === 0) return null;
  return (
    <section className="max-w-6xl mx-auto px-5 py-24 sm:py-32">
      <h2 className="font-serif text-3xl sm:text-5xl text-[#0c1e3a] mb-14 sm:mb-20">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {images.map((src, i) => {
          const wide = i % 3 === 0;
          return (
            <motion.div
              key={src + i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className={`overflow-hidden bg-[#cfe0ef] ${wide ? "col-span-2 aspect-[16/10]" : "aspect-[3/4]"}`}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-[1500ms] hover:scale-[1.03]"
              />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export function QuoteHorizontalGallery({ images, title, hint }: GalleryProps & { hint: string }) {
  if (images.length === 0) return null;
  return (
    <section className="py-20 sm:py-28 bg-[#dfeaf4]">
      <div className="max-w-6xl mx-auto px-5 flex items-end justify-between mb-8">
        <h2 className="font-serif text-2xl sm:text-4xl text-[#0c1e3a]">{title}</h2>
        <span className="text-[11px] uppercase tracking-[0.3em] text-[#2f5d8a]">{hint} →</span>
      </div>
      <div className="flex gap-3 sm:gap-5 overflow-x-auto snap-x snap-mandatory px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {images.map((src, i) => (
          <div key={src + i} className="snap-start shrink-0 w-[72vw] sm:w-[38vw] lg:w-[28vw] aspect-[4/5] overflow-hidden bg-[#cfe0ef]">
            <img src={src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
