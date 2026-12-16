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
    name_en: "Videomaking",
    description_it:
      "Un film del vostro matrimonio, girato da professionisti della wedding cinematography. Riceverete un film e una versione short.",
    description_en:
      "A film of your wedding, shot by wedding cinematography professionals. You will receive a full film and a short version.",
  },
  {
    key: "album",
    name_it: "Album",
    name_en: "Album",
    description_it:
      "Album fine art, rilegato a mano, con una selezione di almeno 80 fotografie da voi indicate e copertina di materiali pregiati.",
    description_en:
      "Hand-bound fine art album featuring a selection of at least 80 photographs chosen by you and a cover crafted from fine materials.",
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
      "Prodotte su carta d’archivio e consegnate alla fine dell’evento. Una raccolta di momenti spontanei, ritratti e gruppi da regalare ai vostri ospiti e da portare a casa.",
    description_en:
      "Printed on archival paper and delivered at the end of the event. A collection of candid moments, portraits and group photographs to gift your guests and take home.",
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
