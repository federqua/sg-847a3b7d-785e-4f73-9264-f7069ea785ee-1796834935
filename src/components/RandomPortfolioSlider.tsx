import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { CarouselApi } from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";

export function RandomPortfolioSlider() {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    async function fetchImages() {
      try {
        // Recuperiamo cover images dai progetti e immagini generiche dalle gallery
        const { data: projects } = await supabase.from('projects').select('cover_image').eq('published', true);
        const { data: gallery } = await supabase.from('project_images').select('image_url').limit(100);
        
        let allUrls = [
          ...(projects?.map(p => p.cover_image) || []),
          ...(gallery?.map(g => g.image_url) || [])
        ].filter(Boolean);
        
        // Rimuoviamo eventuali duplicati
        allUrls = Array.from(new Set(allUrls));
        
        // Mischiamo l'array e ne prendiamo 12 per lo slider
        const shuffled = allUrls.sort(() => 0.5 - Math.random()).slice(0, 12);
        
        setImages(shuffled);
      } catch (error) {
        console.error("Error fetching random images:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchImages();
  }, []);

  // Autoplay functionality
  useEffect(() => {
    if (!api) return;
    
    const interval = setInterval(() => {
      api.scrollNext();
    }, 4000);
    
    return () => clearInterval(interval);
  }, [api]);

  if (loading) {
    return (
      <div className="flex gap-4 overflow-hidden w-full">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="w-full md:basis-1/2 lg:basis-1/3 aspect-[4/5] bg-white/5 rounded-sm shrink-0" />
        ))}
      </div>
    );
  }

  if (images.length === 0) return null;

  return (
    <Carousel 
      setApi={setApi}
      opts={{ align: "start", loop: true }}
      className="w-full cursor-grab active:cursor-grabbing"
    >
      <CarouselContent className="-ml-4">
        {images.map((img, i) => (
          <CarouselItem key={i} className="pl-4 md:basis-1/2 lg:basis-1/3">
            <div className="aspect-[4/5] overflow-hidden rounded-sm group relative">
              <img 
                src={img} 
                alt={`Portfolio highlight ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="flex justify-end gap-4 mt-8 mr-4">
        <CarouselPrevious className="static transform-none bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white" />
        <CarouselNext className="static transform-none bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white" />
      </div>
    </Carousel>
  );
}