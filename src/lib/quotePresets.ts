export interface QuotePreset {
  key: string;
  name_it: string;
  name_en: string;
  description_it: string;
  description_en: string;
}

// Servizi rapidi del preventivatore, con testi curati IT/EN.
export const QUOTE_PRESETS: QuotePreset[] = [
  {
    key: "reportage",
    name_it: "Reportage fotografico",
    name_en: "Wedding photo reportage",
    description_it:
      "Il racconto completo del vostro giorno, dai preparativi alla festa, con uno sguardo discreto e autentico. Una galleria online privata con tutte le immagini in alta risoluzione.",
    description_en:
      "The complete story of your day, from the preparations to the last dance, told with a discreet and authentic eye. A private online gallery with every image in high resolution.",
  },
  {
    key: "videomaking",
    name_it: "Videomaking",
    name_en: "Wedding film",
    description_it:
      "Un film emozionale del vostro matrimonio, girato con sensibilità cinematografica: immagini, suoni e parole che resteranno vivi nel tempo.",
    description_en:
      "An emotional film of your wedding, shot with a cinematic sensibility: images, sounds and words that will stay alive over time.",
  },
  {
    key: "album",
    name_it: "Album",
    name_en: "Album",
    description_it:
      "Un album fine art, cucito a mano, con una selezione editoriale delle immagini più belle: la vostra storia, da sfogliare per sempre.",
    description_en:
      "A hand-bound fine art album with an editorial selection of your finest images: your story, to be turned page by page, forever.",
  },
  {
    key: "album_genitori",
    name_it: "Album genitori",
    name_en: "Parents' albums",
    description_it:
      "Due copie ridotte dell'album, pensate come dono per chi vi ha accompagnato fino a questo giorno.",
    description_en:
      "Two smaller copies of the album, conceived as a gift for those who walked beside you to this day.",
  },
  {
    key: "stampe",
    name_it: "Stampe",
    name_en: "Fine art prints",
    description_it:
      "Stampe fine art su carta d'archivio, scelte insieme, pronte da incorniciare e da vivere ogni giorno nella vostra casa.",
    description_en:
      "Fine art prints on archival paper, chosen together, ready to be framed and lived with every day in your home.",
  },
  {
    key: "seconda_giornata",
    name_it: "Copertura fotografica in una seconda giornata",
    name_en: "Photo coverage on a second day",
    description_it:
      "Una seconda giornata di racconto — la vigilia, il rito civile, il brunch del giorno dopo — perché nessun momento resti fuori dalla vostra storia.",
    description_en:
      "A second day of storytelling — the eve, the civil ceremony, the brunch the morning after — so that no moment is left out of your story.",
  },
];

export const PRESET_KEYS = QUOTE_PRESETS.map((p) => p.key);
