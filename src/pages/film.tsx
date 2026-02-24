import { useEffect, useState } from "react";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { getAllVideos, getFeaturedVideos, getVideoCategories, extractYouTubeId, getYouTubeThumbnail } from "@/services/videoService";
import type { Tables } from "@/integrations/supabase/types";
import { Play, X, Clock, Eye } from "lucide-react";

type Video = Tables<"videos">;

export default function Film() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [featuredVideo, setFeaturedVideo] = useState<Video | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [videosByCategory, setVideosByCategory] = useState<Record<string, Video[]>>({});

  useEffect(() => {
    async function loadVideos() {
      const [allVideos, featured, cats] = await Promise.all([
        getAllVideos(),
        getFeaturedVideos(),
        getVideoCategories()
      ]);
      
      setVideos(allVideos);
      setFeaturedVideo(featured[0] || null);
      setCategories(cats);
      
      // Raggruppa video per categoria
      const grouped: Record<string, Video[]> = {};
      cats.forEach(cat => {
        grouped[cat] = allVideos.filter(v => v.category === cat);
      });
      setVideosByCategory(grouped);
      
      setLoading(false);
    }
    loadVideos();
  }, []);

  const openVideo = (video: Video) => {
    setSelectedVideo(video);
    document.body.style.overflow = "hidden";
  };

  const closeVideo = () => {
    setSelectedVideo(null);
    document.body.style.overflow = "auto";
  };

  if (loading) {
    return (
      <>
        <Head>
          <title>Film | Federqua - Frontpage Studio</title>
          <meta name="description" content="Showreel video matrimoni ed eventi." />
        </Head>
        <Navbar />
        <div className="min-h-screen bg-stone-950 pt-32 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-stone-700 border-t-stone-100 rounded-full animate-spin"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Film | Federqua - Frontpage Studio</title>
        <meta name="description" content="Showreel video matrimoni ed eventi." />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-stone-950 text-white">
        {/* Hero Section con Video in Evidenza */}
        {featuredVideo && (
          <section className="relative h-[85vh] w-full overflow-hidden">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ 
                backgroundImage: `url('${featuredVideo.thumbnail_url || getYouTubeThumbnail(extractYouTubeId(featuredVideo.youtube_url) || "", "max")}')` 
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-transparent to-transparent" />
            </div>

            <div className="relative z-10 h-full flex items-end pb-24 pt-32 px-6 md:px-12 lg:px-20">
              <div className="max-w-3xl">
                <span className="text-stone-400 text-xs tracking-[0.3em] uppercase mb-4 block">
                  {featuredVideo.category} — In Evidenza
                </span>
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif mb-6 leading-tight">
                  {featuredVideo.title}
                </h1>
                {featuredVideo.description && (
                  <p className="text-stone-300 text-lg md:text-xl font-light leading-relaxed mb-8 max-w-2xl line-clamp-3">
                    {featuredVideo.description}
                  </p>
                )}
                <div className="flex items-center gap-4 mb-8">
                  <button 
                    onClick={() => openVideo(featuredVideo)}
                    className="flex items-center gap-3 bg-white text-stone-900 px-8 py-4 rounded-none hover:bg-stone-200 transition-all duration-300 group"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span className="text-sm tracking-widest uppercase font-medium">Riproduci</span>
                  </button>
                  <button 
                    onClick={() => openVideo(featuredVideo)}
                    className="flex items-center gap-3 bg-white/10 backdrop-blur-sm text-white border border-white/30 px-8 py-4 rounded-none hover:bg-white/20 transition-all duration-300"
                  >
                    <Eye className="w-5 h-5" />
                    <span className="text-sm tracking-widest uppercase font-medium">Trailer</span>
                  </button>
                </div>
                {featuredVideo.duration && (
                  <div className="flex items-center gap-2 text-stone-400 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{featuredVideo.duration}</span>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Griglia Video per Categoria - Stile Netflix */}
        <section className="px-6 md:px-12 lg:px-20 py-16 space-y-16">
          {categories.map((category) => (
            <div key={category} className="space-y-6">
              <h2 className="text-xl md:text-2xl font-serif text-stone-200 tracking-wide">
                {category}
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {videosByCategory[category]?.map((video) => {
                  const youtubeId = extractYouTubeId(video.youtube_url);
                  const thumbnail = video.thumbnail_url || (youtubeId ? getYouTubeThumbnail(youtubeId, "high") : "");
                  
                  return (
                    <div 
                      key={video.id} 
                      onClick={() => openVideo(video)}
                      className="group cursor-pointer relative aspect-video bg-stone-900 overflow-hidden rounded-sm"
                    >
                      {/* Thumbnail */}
                      <div 
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
                        style={{ backgroundImage: `url('${thumbnail}')` }}
                      />
                      
                      {/* Overlay Gradiente */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      
                      {/* Play Button */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 transform scale-75 group-hover:scale-100 transition-transform duration-500">
                          <Play className="w-6 h-6 text-white fill-current ml-1" />
                        </div>
                      </div>
                      
                      {/* Info in basso */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                        <h3 className="text-white font-serif text-lg mb-1 line-clamp-1">{video.title}</h3>
                        {video.duration && (
                          <span className="text-stone-300 text-xs tracking-wider">{video.duration}</span>
                        )}
                      </div>
                      
                      {/* Bordo hover */}
                      <div className="absolute inset-0 border-2 border-white/0 group-hover:border-white/30 transition-colors duration-500 pointer-events-none" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Video Modal/Lightbox */}
        {selectedVideo && (
          <div 
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 md:p-8"
            onClick={closeVideo}
          >
            <button 
              onClick={closeVideo}
              className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors z-50"
            >
              <X className="w-8 h-8" />
            </button>
            
            <div 
              className="w-full max-w-6xl aspect-video bg-black relative"
              onClick={(e) => e.stopPropagation()}
            >
              <iframe
                src={`https://www.youtube.com/embed/${extractYouTubeId(selectedVideo.youtube_url)}?autoplay=1&rel=0`}
                title={selectedVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            
            <div className="absolute bottom-8 left-8 right-8 max-w-2xl">
              <h2 className="text-2xl md:text-3xl font-serif text-white mb-2">{selectedVideo.title}</h2>
              {selectedVideo.description && (
                <p className="text-stone-400 text-sm md:text-base line-clamp-2">{selectedVideo.description}</p>
              )}
            </div>
          </div>
        )}

        {/* Footer Dark */}
        <footer className="bg-stone-950 border-t border-stone-900 py-16 px-6 mt-16">
          <div className="container mx-auto text-center">
            <p className="font-serif text-stone-300 text-2xl mb-6">Frontpage Studio</p>
            <p className="text-stone-500 text-sm font-light mb-8">
              Wedding Photography & Cinematography
            </p>
            <div className="flex justify-center gap-8 mb-8 text-xs tracking-[0.2em] uppercase text-stone-500">
              <a href="#" className="hover:text-white transition-colors duration-300">Instagram</a>
              <a href="#" className="hover:text-white transition-colors duration-300">Vimeo</a>
              <a href="#" className="hover:text-white transition-colors duration-300">Youtube</a>
              <a href="#" className="hover:text-white transition-colors duration-300">Email</a>
            </div>
            <p className="text-stone-700 text-xs">© 2026 Federqua Photography. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </>
  );
}