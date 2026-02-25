import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Lightbox } from "./Lightbox";

interface Image {
  src: string;
  alt?: string;
  caption?: string;
  aspectRatio?: number; // height / width
}

interface MasonryGalleryProps {
  images: Image[];
  columns?: number;
  gap?: number;
}

// Lazy loading hook
function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  { threshold = 0, root = null, rootMargin = "100px" }
) {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const node = elementRef?.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          observer.disconnect(); // Only trigger once
        }
      },
      { threshold, root, rootMargin }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [elementRef, threshold, root, rootMargin]);

  return isIntersecting;
}

// Lazy loaded image component
function LazyImage({
  src,
  alt,
  onClick,
  aspectRatio = 1,
}: {
  src: string;
  alt?: string;
  onClick: () => void;
  aspectRatio: number;
}) {
  const imgRef = useRef<HTMLDivElement>(null);
  const isVisible = useIntersectionObserver(imgRef, { rootMargin: "200px" });

  return (
    <div
      ref={imgRef}
      className="relative overflow-hidden rounded cursor-pointer group"
      style={{ aspectRatio: `1/${aspectRatio}` }}
      onClick={onClick}
    >
      {/* Placeholder / Blur effect */}
      <div className="absolute inset-0 bg-stone-200 animate-pulse" />

      {/* Actual image - loads only when visible */}
      {isVisible && (
        <motion.img
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          src={src}
          alt={alt || ""}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-stone-900"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MasonryGallery({
  images,
  columns = 3,
  gap = 16,
}: MasonryGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Distribute images into columns
  const getColumns = () => {
    const cols: Image[][] = Array.from({ length: columns }, () => []);
    const colHeights = Array(columns).fill(0);

    images.forEach((image) => {
      // Find shortest column
      const shortestCol = colHeights.indexOf(Math.min(...colHeights));
      cols[shortestCol].push(image);
      // Update height (approximate based on aspect ratio)
      colHeights[shortestCol] += image.aspectRatio || 1;
    });

    return cols;
  };

  const columnsData = getColumns();

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <>
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: `${gap}px`,
        }}
      >
        {columnsData.map((column, colIndex) => (
          <div key={colIndex} className="flex flex-col gap-4">
            {column.map((image, imgIndex) => {
              // Calculate global index for lightbox
              let globalIndex = 0;
              for (let i = 0; i < colIndex; i++) {
                globalIndex += columnsData[i].length;
              }
              globalIndex += imgIndex;

              return (
                <LazyImage
                  key={globalIndex}
                  src={image.src}
                  alt={image.alt}
                  aspectRatio={image.aspectRatio || 1.5}
                  onClick={() => openLightbox(globalIndex)}
                />
              );
            })}
          </div>
        ))}
      </div>

      <Lightbox
        images={images.map((img) => ({
          src: img.src,
          alt: img.alt,
          caption: img.caption,
        }))}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        onNext={nextImage}
        onPrev={prevImage}
      />
    </>
  );
}