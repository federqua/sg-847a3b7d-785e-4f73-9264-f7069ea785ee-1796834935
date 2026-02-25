import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Lightbox } from "./Lightbox";

interface ImageData {
  src: string;
  alt?: string;
  caption?: string;
}

interface MasonryGalleryProps {
  images: ImageData[];
  onImageClick?: (image: ImageData, index: number) => void;
  columns?: 2 | 3 | 4;
  gap?: number;
}

export function MasonryGallery({ 
  images, 
  onImageClick,
  columns = 3, 
  gap = 16 
}: MasonryGalleryProps) {
  const [visibleImages, setVisibleImages] = useState<Set<number>>(new Set());
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set());
  
  // Distribute images into columns
  const getColumns = () => {
    const cols: ImageData[][] = Array.from({ length: columns }, () => []);
    images.forEach((img, i) => {
      const colIndex = i % columns;
      cols[colIndex].push(img);
    });
    return cols;
  };

  const imageCols = getColumns();

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute("data-index"));
            setVisibleImages((prev) => new Set(prev).add(index));
          }
        });
      },
      { rootMargin: "200px", threshold: 0 }
    );

    const imgElements = document.querySelectorAll("[data-masonry-img]");
    imgElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [images]);

  const handleImageLoad = (index: number) => {
    setLoadedImages((prev) => new Set(prev).add(index));
  };

  return (
    <div 
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      style={{ gap: `${gap}px` }}
    >
      {imageCols.map((column, colIndex) => (
        <div key={colIndex} className="flex flex-col gap-4">
          {column.map((image, imgIndex) => {
            const globalIndex = colIndex + imgIndex * columns;
            const isVisible = visibleImages.has(globalIndex);
            const isLoaded = loadedImages.has(globalIndex);

            return (
              <motion.div
                key={globalIndex}
                data-masonry-img
                data-index={globalIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ 
                  opacity: isLoaded ? 1 : 0.3, 
                  y: isLoaded ? 0 : 20 
                }}
                transition={{ duration: 0.5, delay: imgIndex * 0.1 }}
                className="relative overflow-hidden rounded-lg cursor-pointer group"
                onClick={() => onImageClick?.(image, globalIndex)}
              >
                {isVisible ? (
                  <>
                    <img
                      src={image.src}
                      alt={image.alt || ""}
                      className="w-full h-auto transition-transform duration-500 group-hover:scale-105"
                      onLoad={() => handleImageLoad(globalIndex)}
                    />
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-stone-200 animate-pulse aspect-[3/4] rounded-lg" />
                )}
                {image.caption && (
                  <p className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white p-3 text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    {image.caption}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      ))}
    </div>
  );
}