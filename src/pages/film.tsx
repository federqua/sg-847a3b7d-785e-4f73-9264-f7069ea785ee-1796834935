import { useState, useEffect, useCallback, useRef } from "react";
import Head from "next/head";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, Volume2, VolumeX, Maximize, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { videoService, type Video } from "@/services/videoService";

interface VideoCategory {
  name: string;
  videos: Video[];
}

export default function Film() {
  const [featuredVideo, setFeaturedVideo] = useState<Video | null>(null);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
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

      // Group by category
      const cats: VideoCategory[] = [
        { name: "Seaside", videos: allVideos.filter(v => v.category === "Seaside") },
        { name: "Countryside", videos: allVideos.filter(v => v.category === "Countryside") },
        { name: "Urban", videos: allVideos.filter(v => v.category === "Urban") },
        { name: "Mountain", videos: allVideos.filter(v => v.category === "Mountain") },
      ].filter(cat => cat.videos.length > 0);

      setCategories(cats);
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
          <title>Film | Federqua Wedding</title>
          <meta name="description" content="Wedding films by Federqua" />
        </Head>
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="animate-pulse text-white">Loading...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Film | Federqua Wedding</title>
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
                  In Evidenza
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
                    Riproduci
                  </button>
                  
                  <button className="flex items-center gap-3 bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-md hover:bg-white/30 transition-all duration-300">
                    <Info className="w-5 h-5" />
                    Altre Info
                  </button>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Video Categories - Netflix Style Rows */}
        <section className="relative z-20 -mt-20 pb-20 space-y-12">
          {categories.map((category, catIndex) => (
            <VideoRow 
              key={category.name} 
              category={category} 
              onVideoClick={openVideo}
              index={catIndex}
            />
          ))}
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
                <p className="text-white/70">{selectedVideo.category}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

// Video Row Component with Horizontal Slider
function VideoRow({ 
  category, 
  onVideoClick,
  index 
}: { 
  category: VideoCategory; 
  onVideoClick: (video: Video) => void;
  index: number;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const element = rowRef.current;
    if (!element) return;
    setCanScrollLeft(element.scrollLeft > 0);
    setCanScrollRight(
      element.scrollLeft < element.scrollWidth - element.clientWidth - 10
    );
  }, []);

  const scroll = (direction: "left" | "right") => {
    const element = rowRef.current;
    if (!element) return;
    
    const scrollAmount = element.clientWidth * 0.8;
    element.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    checkScroll();
  }, [category.videos, checkScroll]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="relative group"
    >
      {/* Category Title */}
      <h2 className="text-xl md:text-2xl font-light mb-4 px-6 md:px-12 lg:px-24">
        {category.name}
      </h2>

      {/* Slider Container */}
      <div className="relative">
        {/* Left Arrow */}
        <AnimatePresence>
          {canScrollLeft && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => scroll("left")}
              className="absolute left-0 top-0 bottom-0 w-16 md:w-24 z-10 flex items-center justify-center bg-gradient-to-r from-black/80 to-transparent"
            >
              <ChevronLeft className="w-8 h-8" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Right Arrow */}
        <AnimatePresence>
          {canScrollRight && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => scroll("right")}
              className="absolute right-0 top-0 bottom-0 w-16 md:w-24 z-10 flex items-center justify-center bg-gradient-to-l from-black/80 to-transparent"
            >
              <ChevronRight className="w-8 h-8" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Videos Row */}
        <div
          ref={rowRef}
          onScroll={checkScroll}
          className="flex gap-4 overflow-x-auto scrollbar-hide px-6 md:px-12 lg:px-24 pb-4"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {category.videos.map((video, videoIndex) => (
            <VideoCard
              key={video.id}
              video={video}
              onClick={() => onVideoClick(video)}
              index={videoIndex}
            />
          ))}
        </div>
      </div>
    </motion.div>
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
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      viewport={{ once: true }}
      onClick={onClick}
      className="relative flex-shrink-0 w-72 md:w-80 cursor-pointer group"
    >
      <div className="relative aspect-video rounded-md overflow-hidden">
        {/* Thumbnail */}
        <img
          src={thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Play className="w-8 h-8 text-white fill-white" />
          </div>
        </div>

        {/* Duration Badge (placeholder) */}
        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded text-xs font-medium">
          HD
        </div>
      </div>

      {/* Title (visible on hover) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileHover={{ opacity: 1, y: 0 }}
        className="mt-2 opacity-0 group-hover:opacity-100 transition-all duration-300"
      >
        <h3 className="text-sm font-medium line-clamp-1">{video.title}</h3>
        <p className="text-xs text-white/60 mt-1">{video.category}</p>
      </motion.div>
    </motion.div>
  );
}