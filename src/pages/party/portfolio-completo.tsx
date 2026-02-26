import { useState, useEffect } from "react";
import Head from "next/head";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { Camera, Utensils, Users, Sparkles, Music, Image, BookHeart, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getSiteImagesBySection } from "@/services/siteImagesService";
import type { SiteImage } from "@/services/siteImagesService";

const sections = [
  {
    id: "buffet",
    title: "Buffet e dettagli del locale",
    icon: Utensils,
    description: "Tutte le emozioni ci fanno perdere spesso i colori dei dettagli che contano. E, quando vogliamo raccontare ai nostri amici quant'era buono questo o quel piatto, ci ritroviamo con qualche foto del cellulare. Ma come, il fotografo non dovrebbe pensare solo alla festa? Anche questi dettagli sono centrali nella festa.",
    images: [
      "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80"
    ]
  },
  {
    id: "set",
    title: "Un set bellissimo",
    icon: Camera,
    description: "Prendiamoci il nostro tempo. Mezz'ora prima dell'inizio della festa scattiamo qualche foto senza pose stucchevoli. Prendiamo anche la famiglia, i fratelli e i migliori amici: ricordiamo un bel tramonto, un momento speciale o un angolo incantevole prima dell'inizio della festa: un giorno amerai guardarti con quel vestito o con quelle persone accanto a te.",
    images: [
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80"
    ]
  },
  {
    id: "ingresso",
    title: "L'inizio e l'ingresso",
    icon: Sparkles,
    description: "Anche qui dipende dai locali e dal festeggiato: alcuni lo desiderano con fuochi d'artificio e ingressi scenici, altri invece preferiscono cominciare la festa sin da subito, senza essere annunciati. Vediamo qualche ingresso insieme.",
    images: [
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=80",
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80"
    ]
  },
  {
    id: "ballo",
    title: "Balliamo!",
    icon: Music,
    description: "Adesso la festa va nel suo momento più bello: hai chiamato un dj oppure musica dal vivo? Sarò al centro della scena, presente ma senza mai dar fastidio.",
    images: [
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80",
      "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=80",
      "https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=800&q=80"
    ]
  },
  {
    id: "polaroid",
    title: "Le polaroid e le stampe",
    icon: Image,
    description: "Le amano tutti, le vogliono tutti. Le polaroid sono il ricordo reale della festa. Che siano con la macchina instax o con le stampe in una cornicetta, sono tutte lì per te. Le distribuiamo ai ragazzi.",
    images: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80",
      "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=800&q=80",
      "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800&q=80"
    ]
  },
  {
    id: "album",
    title: "Gli album",
    icon: BookHeart,
    description: "I ricordi non lasciarli in digitale, falli tuoi. Un album semplice, pratico e dalle dimensioni discrete per ricordare la tua festa è ideale. Ma se hai idee diverse, possiamo personalizzarlo come vuoi.",
    images: [
      "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800&q=80",
      "https://images.unsplash.com/photo-1512474932049-78ac69ede12c?w=800&q=80",
      "https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=800&q=80"
    ]
  }
];

export default function PartyPortfolioCompleto() {
  const [currentPage, setCurrentPage] = useState(1);
  const [dbImages, setDbImages] = useState<Record<string, SiteImage[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  const sections = [
    { id: "buffet", title: "Buffet", description: "L'arte della tavola" },
    { id: "set", title: "Allestimento", description: "Dettagli che fanno la differenza" },
    { id: "ingresso", title: "Ingresso", description: "Il primo impatto" },
    { id: "ballo", title: "Ballo", description: "Energia pura" },
    { id: "polaroid", title: "Polaroid", description: "Ricordi istantanei" },
    { id: "album", title: "Album", description: "Le storie più belle" }
  ];

  const imagesPerPage = 3;

  const totalPages = sections.length;
  const currentSection = sections[currentPage - 1];
  const currentImages = dbImages[currentSection.id] || [];

  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  useEffect(() => {
    loadImages();
  }, []);

  async function loadImages() {
    setIsLoading(true);
    try {
      const allImages = await getSiteImagesBySection("party-portfolio");
      
      // Raggruppa le immagini per subsection (key)
      const grouped: Record<string, SiteImage[]> = {};
      sections.forEach(section => {
        grouped[section.id] = allImages
          .filter(img => img.key === section.id)
          .sort((a, b) => a.order_index - b.order_index);
      });
      
      setDbImages(grouped);
    } catch (error) {
      console.error("Error loading party portfolio images:", error);
    } finally {
      setIsLoading(false);
    }
  }
}