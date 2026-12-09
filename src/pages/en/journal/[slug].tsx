import { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MessageCircle, ArrowLeft, Calendar, Tag, Share2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { getPostBySlug, incrementPostViews, type Post } from "@/services/blogService";
import { SchemaOrg } from "@/components/SchemaOrg";
import { getWhatsAppNumber } from "@/services/siteSettingsService";

const categories: Record<string, string> = {
  storie: "Stories",
  guide: "Guides"
};

const LightboxGallery = ({ images }: { images: string[] }) => {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentIndex === null) return;
      if (e.key === 'Escape') setCurrentIndex(null);
      if (e.key === 'ArrowLeft') setCurrentIndex(prev => (prev! > 0 ? prev! - 1 : images.length - 1));
      if (e.key === 'ArrowRight') setCurrentIndex(prev => (prev! < images.length - 1 ? prev! + 1 : 0));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, images?.length]);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-8">
        {images.map((img: string, idx: number) => (
          <img 
            key={idx} 
            src={img} 
            alt="" 
            className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity" 
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>
      
      {currentIndex !== null && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <button 
            className="absolute top-6 right-6 text-white hover:text-gray-300 p-2 z-[110]"
            onClick={() => setCurrentIndex(null)}
          >
            <X className="w-8 h-8" />
          </button>
          
          <button 
            className="absolute left-6 text-white hover:text-gray-300 p-2 z-[110]"
            onClick={() => setCurrentIndex(prev => (prev! > 0 ? prev! - 1 : images.length - 1))}
          >
            <ChevronLeft className="w-10 h-10" />
          </button>
          
          <img 
            src={images[currentIndex]} 
            className="max-h-[90vh] max-w-[90vw] object-contain relative z-[105]"
            alt=""
          />
          
          <button 
            className="absolute right-6 text-white hover:text-gray-300 p-2 z-[110]"
            onClick={() => setCurrentIndex(prev => (prev! < images.length - 1 ? prev! + 1 : 0))}
          >
            <ChevronRight className="w-10 h-10" />
          </button>
        </div>
      )}
    </>
  );
};

const renderMarkdown = (text: string) => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) {
      return <h2 key={i} className="font-serif text-3xl text-stone-100 mb-6 mt-8">{line.replace('## ', '')}</h2>;
    } else if (line.startsWith('### ')) {
      return <h3 key={i} className="font-serif text-2xl text-stone-100 mb-4 mt-6">{line.replace('### ', '')}</h3>;
    } else if (line.trim() !== '') {
      return <p key={i} className="text-lg md:text-xl leading-relaxed text-stone-300 font-light mb-8 whitespace-pre-wrap">{line}</p>;
    }
    return null;
  });
};

const renderParagraphContent = (text: string) => {
  if (!text) return null;

  if (/<\/?[a-z][\s\S]*>/i.test(text)) {
    return (
      <div
        className="space-y-6 text-lg md:text-xl leading-relaxed text-stone-300 font-light"
        dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, "<br />") }}
      />
    );
  }

  return text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) {
      return <h2 key={i} className="font-serif text-3xl text-stone-100 mb-6 mt-8">{line.replace('## ', '')}</h2>;
    } else if (line.startsWith('### ')) {
      return <h3 key={i} className="font-serif text-2xl text-stone-100 mb-4 mt-6">{line.replace('### ', '')}</h3>;
    } else if (line.trim() !== '') {
      return <p key={i} className="text-lg md:text-xl leading-relaxed text-stone-300 font-light mb-8 whitespace-pre-wrap">{line}</p>;
    }
    return null;
  });
};

const BlockRenderer = ({ block, whatsappNumber }: { block: any; whatsappNumber: string }) => {
  switch (block.type) {
    case "paragraph":
      return <>{renderParagraphContent(block.content)}</>;
    case "heading":
      const HeadingTag = `h${block.level}` as keyof JSX.IntrinsicElements;
      return (
        <HeadingTag className={`font-serif text-stone-100 mb-6 ${
          block.level === 2 ? "text-3xl" : block.level === 3 ? "text-2xl" : "text-xl"
        }`}>
          {block.content}
        </HeadingTag>
      );
    case "title":
      return (
        <h2 className="mt-16 font-serif text-[2rem] leading-tight text-white">
          {block.content}
        </h2>
      );
    case "image":
      return (
        <figure className="my-12">
          <img src={block.url} alt={block.caption || ""} className="w-full rounded-lg" />
          {block.caption && <figcaption className="text-center text-stone-500 text-sm mt-4">{block.caption}</figcaption>}
        </figure>
      );
    case "quote":
      return (
        <blockquote className="border-l-4 border-amber-500 pl-6 my-8 italic text-xl text-stone-300">
          {block.content}
          {block.author && <cite className="block mt-4 text-sm not-italic text-stone-500">— {block.author}</cite>}
        </blockquote>
      );
    case "gallery":
      return <LightboxGallery images={block.images} />;
    case "video":
      return (
        <div className="my-8 aspect-video rounded-lg overflow-hidden bg-stone-900">
          <video src={block.url} controls className="w-full h-full" poster={block.poster} />
        </div>
      );
    case "cta":
      return (
        <div className="w-full bg-[#1a1a1a] border border-[#4a4a4a] py-16 px-4 my-12 text-center rounded-lg">
          <h2 className="font-serif text-3xl md:text-4xl text-white mb-8">Want to know if I am available for your date?</h2>
          <a 
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-white hover:bg-gray-200 text-black px-8 py-4 rounded-full font-medium transition-colors"
          >
            Text me on WhatsApp
          </a>
        </div>
      );
    default:
      return null;
  }
};

export default function BlogPostEN() {
  const router = useRouter();
  const { slug } = router.query;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("393755906426");

  useEffect(() => {
    if (slug && typeof slug === "string") {
      loadPost(slug);
    }
  }, [slug]);

  useEffect(() => {
    const loadWhatsAppNumber = async () => {
      const number = await getWhatsAppNumber();
      setWhatsappNumber(number);
    };

    void loadWhatsAppNumber();
  }, []);

  const loadPost = async (postSlug: string) => {
    try {
      const data = await getPostBySlug(postSlug);
      if (data) {
        setPost(data);
        await incrementPostViews(data.id);
      }
    } catch (error) {
      console.error("Error loading post:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-serif text-3xl mb-4">Article not found</h1>
            <button 
              onClick={() => router.push("/en/journal")}
              className="text-amber-500 hover:text-amber-400"
            >
              Back to Journal
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const contentEn = typeof post.content_en === "string" ? JSON.parse(post.content_en) : post.content_en;
  const hasEnglishVersion = Boolean(post.title_en || contentEn?.blocks?.length);

  if (!hasEnglishVersion) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
        <Navbar customToggleLink={`/journal/${post.slug}`} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="font-serif text-3xl mb-4">English version not available yet</h1>
            <button 
              onClick={() => router.push("/en/journal")}
              className="text-amber-500 hover:text-amber-400"
            >
              Back to Journal
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const translatedTitle = post.title_en || post.title;
  const content = contentEn;
  const customToggleLink = `/journal/${post.slug}`;

  return (
    <>
      <Head>
        <title>{translatedTitle} | Federico Quagliuolo</title>
        <meta name="description" content={post.meta_description || post.excerpt || ""} />
        <link rel="canonical" href={`https://www.frontpagestudio.it/en/journal/${post.slug}`} />
        <meta property="og:title" content={translatedTitle} />
        <meta property="og:description" content={post.excerpt || ""} />
        <meta property="og:image" content={post.cover_image} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://www.frontpagestudio.it/en/journal/${post.slug}`} />
        <meta property="article:published_time" content={post.published_at || post.created_at} />
        <link rel="alternate" hrefLang="en" href={`https://www.frontpagestudio.it/en/journal/${post.slug}`} />
        <link rel="alternate" hrefLang="it" href={`https://www.frontpagestudio.it/journal/${post.slug}`} />
        <link rel="alternate" hrefLang="x-default" href={`https://www.frontpagestudio.it/journal/${post.slug}`} />
      </Head>
      <SchemaOrg type="article" data={post} />

      <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
        <Navbar customToggleLink={customToggleLink} />
        
        <article className="pt-20">
          <section className="relative h-[70vh] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/40 to-transparent z-10" />
            <motion.img
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5 }}
              src={post.cover_image || "https://via.placeholder.com/1920x1080/1a1a1a/666"}
              alt={post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 z-20 p-4 md:p-8 lg:p-16">
              <div className="max-w-4xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <span className="inline-block px-4 py-1 bg-amber-600 text-white text-xs uppercase tracking-wider mb-4">
                    {categories[post.category] || post.category}
                  </span>
                  <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl mb-4">
                    {translatedTitle}
                  </h1>
                  <div className="flex flex-wrap items-center gap-6 text-stone-400">
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      })}
                    </span>
                    <span className="flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      {post.views} views
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
            <button
              onClick={() => router.push("/en/journal")}
              className="inline-flex items-center gap-2 text-stone-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Journal
            </button>
          </div>

          <section className="max-w-3xl mx-auto px-4 md:px-8 pb-20">
            {post.excerpt && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="text-xl md:text-2xl text-stone-300 leading-relaxed mb-12 font-light"
              >
                {post.excerpt}
              </motion.p>
            )}

            <div className="prose prose-invert prose-lg max-w-none">
              {content.blocks?.map((block: any, index: number) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  viewport={{ once: true }}
                >
                  <BlockRenderer block={block} whatsappNumber={whatsappNumber} />
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mt-16 pt-8 border-t border-white/10"
            >
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Share this article</span>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: translatedTitle,
                        url: window.location.href
                      });
                    }
                  }}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </section>

          <section className="sticky bottom-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/95 to-transparent pt-20 pb-8 px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="bg-gradient-to-r from-amber-900/30 to-stone-900/30 border border-amber-500/20 rounded-2xl p-6 md:p-8 text-center"
              >
                <h3 className="font-serif text-2xl md:text-3xl mb-3">
                  Let&apos;s talk about you
                </h3>
                <p className="text-stone-400 mb-6">
                  Let&apos;s get to know each other. Send me a message to book a private call.
                </p>
                <a 
                  href={`https://wa.me/${whatsappNumber}?text=Hi Federico, I read your article "${translatedTitle}" and would like to book a private call.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#128C7E] text-white px-8 py-4 rounded-full transition-all transform hover:scale-105 shadow-lg shadow-[#25D366]/20"
                >
                  <MessageCircle className="w-5 h-5" />
                  Send me a message
                </a>
              </motion.div>
            </div>
          </section>
        </article>
        <Footer />
      </div>
    </>
  );
}