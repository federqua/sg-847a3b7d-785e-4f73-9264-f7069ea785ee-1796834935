import { useState, useEffect, useCallback, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { translations } from "@/locales/translations";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, Volume2, VolumeX, Maximize, Info, ChevronLeft, ChevronRight, Minimize } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { videoService, type Video } from "@/services/videoService";
import { cn } from "@/lib/utils";
import { Footer } from "@/components/layout/Footer";

export default function Film() {
  const router = useRouter();
  const t = translations[router.locale as keyof typeof translations] || translations.it;
  const [featuredVideo, setFeaturedVideo] = useState<Video | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      const allVideos = await videoService.getAll();
      
      // Featured video (first featured or first video)
      const featured = allVideos.find(v => v.is_featured) || allVideos[0];
      setFeaturedVideo(featured);

      // Tutti i video tranne il featured (se c'è)
      const otherVideos = featured 
        ? allVideos.filter(v => v.id !== featured.id)
        : allVideos;
      
      setVideos(otherVideos);
    } catch (error) {
      console.error("Error loading videos:", error);
    } finally {
      setLoading(false);
    }
  };

  const openVideo = (video: Video) => {
    setSelectedVideo(video);
    setIsMuted(false);
  };

  const closeVideo = () => {
    setSelectedVideo(null);
    setIsMuted(true);
  };

  if (loading) {
    return (
      <>
        <Head>
          <title>{t.film.heroLabel} | Federqua Wedding</title>
          <meta name="description" content="Wedding films by Federqua" />
        </Head>
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="animate-pulse text-white">{t.common.loading}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{t.film.heroLabel} | Federqua Wedding</title>
        <meta name="description" content="Cinematic wedding films by Federqua" />
      </Head>

      <div className="min-h-screen bg-black text-white overflow-x-hidden">
        <Navbar />

        {/* Hero / Featured Video Section */}
        {featuredVideo && (
          <section className="relative h-[85vh] w-full">
            {/* Background Image with Ken Burns */}
            <div className="absolute inset-0 overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${videoService.getThumbnailUrl(
                    videoService.extractYoutubeId(featuredVideo.youtube_url) || "",
                    "maxres"
                  )})`,
                }}
                initial={{ scale: 1 }}
                animate={{ scale: 1.1 }}
                transition={{ duration: 20, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
              />
              {/* Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
            </div>

            {/* Content */}
            <div className="relative z-10 h-full flex flex-col justify-end pb-24 px-6 md:px-12 lg:px-24">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="max-w-3xl"
              >
                <motion.p 
                  className="text-sm md:text-base text-white/70 tracking-[0.3em] uppercase mb-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {t.film.heroLabel}
                </motion.p>
                
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-light mb-6 leading-tight">
                  {featuredVideo.title}
                </h1>
                
                {featuredVideo.description && (
                  <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl line-clamp-3">
                    {featuredVideo.description}
                  </p>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={() => openVideo(featuredVideo)}
                    className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-md hover:bg-white/90 transition-all duration-300 font-medium"
                  >
                    <Play className="w-5 h-5 fill-black" />
                    {t.film.play}
                  </button>
                  
                  <button className="flex items-center gap-3 bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-md hover:bg-white/30 transition-all duration-300">
                    <Info className="w-5 h-5" />
                    {t.film.moreInfo}
                  </button>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* All Videos Grid - No Categories */}
        <section className="relative z-20 -mt-20 pb-20 px-6 md:px-12 lg:px-24">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl font-light mb-8 text-white/90">
              {t.film.allVideos}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos.map((video, index) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onClick={() => openVideo(video)}
                  index={index}
                />
              ))}
            </div>
          </motion.div>
        </section>

        {/* Full Screen Video Player Modal */}
        <AnimatePresence>
          {selectedVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black flex items-center justify-center"
            >
              {/* Close Button */}
              <button
                onClick={closeVideo}
                className="absolute top-6 right-6 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              {/* YouTube Player */}
              <div className="w-full h-full">
                <iframe
                  src={videoService.getEmbedUrl(
                    videoService.extractYoutubeId(selectedVideo.youtube_url) || ""
                  )}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Video Info Overlay */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black via-black/80 to-transparent"
              >
                <h2 className="text-3xl font-light mb-2">{selectedVideo.title}</h2>
                {selectedVideo.description && (
                  <p className="text-white/70 max-w-2xl">{selectedVideo.description}</p>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

// Individual Video Card
function VideoCard({ 
  video, 
  onClick, 
  index 
}: { 
  video: Video; 
  onClick: () => void;
  index: number;
}) {
  const youtubeId = videoService.extractYoutubeId(video.youtube_url);
  const thumbnailUrl = videoService.getThumbnailUrl(youtubeId || "", "hq");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      viewport={{ once: true }}
      onClick={onClick}
      className="relative cursor-pointer group"
    >
      <div className="relative aspect-video rounded-lg overflow-hidden">
        {/* Thumbnail */}
        <img
          src={thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Play className="w-8 h-8 text-white fill-white" />
          </div>
        </div>

        {/* HD Badge */}
        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded text-xs font-medium">
          HD
        </div>
      </div>

      {/* Title */}
      <div className="mt-3">
        <h3 className="text-base font-medium text-white/90 line-clamp-1 group-hover:text-white transition-colors">
          {video.title}
        </h3>
        {video.description && (
          <p className="text-sm text-white/50 mt-1 line-clamp-2">{video.description}</p>
        )}
      </div>
    </motion.div>
  );
}