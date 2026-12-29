import {
  DOWNLOADED_MUSEUM_PAINTINGS,
  type MuseumSourceGroup,
} from "./downloaded-paintings";

export type PaintingArchiveGroup = MuseumSourceGroup | "Curated Archive";

export interface CuratedArtwork {
  id: string;
  title: string;
  artist: string;
  year: string;
  collection: string;
  accession?: string;
  why_valuable: string;
  source_page: string;
  source_group: PaintingArchiveGroup;
  thumb: string;
  full: string;
  width: number;
  height: number;
}

const ARCHIVE_CLASSICS: ReadonlyArray<CuratedArtwork> = [
  {
    id: "nastagio-ii",
    title: "The Story of Nastagio degli Onesti, II",
    artist: "Sandro Botticelli",
    year: "1483",
    collection: "Museo Nacional del Prado, Madrid",
    why_valuable:
      "Commissioned by Antonio Pucci for a Medici-circle wedding; turns Boccaccio's pine-forest vision into eerie, rhythmic Florentine narrative painting.",
    source_page:
      "https://www.museodelprado.es/en/the-collection/art-work/the-story-of-nastagio-degli-onesti-ii/4c51e6d2-2381-4435-9445-3d21e6c9059f",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/nastagio-ii.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/nastagio-ii.jpg",
    width: 3840,
    height: 2262,
  },
  {
    id: "starry-night",
    title: "The Starry Night",
    artist: "Vincent van Gogh",
    year: "1889",
    collection: "Museum of Modern Art (MoMA), New York",
    why_valuable:
      "Painted from his asylum window at Saint-R\u00e9my-de-Provence; swirls of cobalt sky and cypress flame transformed subjective emotion into modern color.",
    source_page: "https://www.moma.org/collection/works/79802",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/starry-night.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/starry-night.jpg",
    width: 1516,
    height: 1200,
  },
  {
    id: "school-of-athens",
    title: "The School of Athens",
    artist: "Raphael",
    year: "1509-1511",
    collection: "Apostolic Palace, Vatican Museums",
    why_valuable:
      "Fresco centerpiece of the Stanza della Segnatura uniting Plato, Aristotle, Euclid, and Renaissance masters beneath Bramante-inspired Classical vaults.",
    source_page:
      "https://artsandculture.google.com/asset/the-school-of-athens-raphael/JAG9M8A2tB4XSA",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/school-of-athens.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/school-of-athens.jpg",
    width: 1656,
    height: 1280,
  },
  {
    id: "water-lilies",
    title: "Water Lilies (Nymph\u00e9as)",
    artist: "Claude Monet",
    year: "1906",
    collection: "Art Institute of Chicago",
    why_valuable:
      "Dissolves the horizon of Monet's Giverny garden pond into floating pigment and reflected sky, foreshadowing 20th-century color-field abstraction.",
    source_page: "https://www.artic.edu/artworks/16568/water-lilies",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/water-lilies.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/water-lilies.jpg",
    width: 1332,
    height: 1280,
  },
  {
    id: "great-wave",
    title: "Under the Wave off Kanagawa (The Great Wave)",
    artist: "Katsushika Hokusai",
    year: "c. 1831",
    collection: "Metropolitan Museum of Art, New York",
    why_valuable:
      "Ukiyo-e woodblock triumph fusing Prussian blue ink with geometric asymmetry; helped reshape both Impressionism and modern graphic design.",
    source_page: "https://www.metmuseum.org/art/collection/search/45434",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/great-wave.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/great-wave.jpg",
    width: 1740,
    height: 1200,
  },
  {
    id: "red-fuji",
    title: "Fine Wind, Clear Morning (Red Fuji)",
    artist: "Katsushika Hokusai",
    year: "c. 1830",
    collection: "Thirty-six Views of Mount Fuji",
    why_valuable:
      "Strips nature to pure volcanic scarlet, indigo sky, and cirrus ripples\u2014one of the boldest minimalist landscapes in printmaking history.",
    source_page: "https://www.metmuseum.org/art/collection/search/36490",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/red-fuji.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/red-fuji.jpg",
    width: 1778,
    height: 1200,
  },
  {
    id: "monet-sunrise",
    title: "Impression, Sunrise",
    artist: "Claude Monet",
    year: "1872",
    collection: "Mus\u00e9e Marmottan Monet, Paris",
    why_valuable:
      "The Le Havre harbor painting whose title famously coined 'Impressionism' when exhibited at Nadar's studio in 1874.",
    source_page:
      "https://www.marmottan.fr/en/notice/4014-impression-soleil-levant/",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/monet-sunrise.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/monet-sunrise.jpg",
    width: 1542,
    height: 1200,
  },
  {
    id: "sierra-nevada",
    title: "Among the Sierra Nevada, California",
    artist: "Albert Bierstadt",
    year: "1868",
    collection: "Smithsonian American Art Museum, Washington, DC",
    why_valuable:
      "Luminist panorama staged in Rome from Yosemite studies, projecting celestial alpine light as an emblem of the American West.",
    source_page:
      "https://americanart.si.edu/artwork/among-sierra-nevada-california-2059",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/sierra-nevada.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/sierra-nevada.jpg",
    width: 1920,
    height: 1148,
  },
  {
    id: "sea-of-ice",
    title: "The Sea of Ice (Das Eismeer)",
    artist: "Caspar David Friedrich",
    year: "1823-1824",
    collection: "Hamburger Kunsthalle, Hamburg",
    why_valuable:
      "Monumental Romantic meditation on human fragility, stacking crushed Arctic ice plates into a stark pyramidal altar over a lost ship.",
    source_page:
      "https://online-sammlung.hamburger-kunsthalle.de/en/objekt/HK-1051",
    source_group: "Curated Archive",
    thumb: "/images/studio/thumbs/sea-of-ice.jpg",
    full: "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/sea-of-ice.jpg",
    width: 1570,
    height: 1200,
  },
];

const NGA_FAVORITES_ADDITIONS: ReadonlyArray<CuratedArtwork> = [
  {
    id: "the-greek-slave",
    title: "The Greek Slave",
    artist: "Hiram Powers",
    year: "model 1841-1843, carved 1846",
    collection: "National Gallery of Art",
    accession: "2014.79.37",
    why_valuable:
      "Signature 19th-century marble sculpture fusing Neoclassical poise with quiet moral indictment of bondage.",
    source_page: "https://www.nga.gov/artworks/166484-greek-slave",
    source_group: "National Gallery of Art",
    thumb: "/images/art/the-greek-slave.jpg",
    full: "/images/art/the-greek-slave.jpg",
    width: 1172,
    height: 1600,
  },
  {
    id: "pansies-in-washington",
    title: "Pansies in Washington",
    artist: "Alma Thomas",
    year: "1969",
    collection: "National Gallery of Art",
    accession: "2015.19.144",
    why_valuable:
      "Luminous concentric rings of hand-daubed color inspired by DC's cherry blossoms and Apollo-era abstraction.",
    source_page: "https://www.nga.gov/artworks/195519-pansies-washington",
    source_group: "National Gallery of Art",
    thumb: "/images/art/pansies-in-washington.jpg",
    full: "/images/art/pansies-in-washington.jpg",
    width: 1533,
    height: 1600,
  },
  {
    id: "house-of-representatives",
    title: "The House of Representatives",
    artist: "Samuel F. B. Morse",
    year: "1822, reworked 1823",
    collection: "National Gallery of Art",
    accession: "2014.79.27",
    why_valuable:
      "Grand evening view of Old Hall of the House illuminated by an oil-lamp chandelier and architectural depth.",
    source_page: "https://www.nga.gov/artworks/166463-house-representatives",
    source_group: "National Gallery of Art",
    thumb: "/images/art/house-of-representatives.jpg",
    full: "/images/art/house-of-representatives.jpg",
    width: 1600,
    height: 1051,
  },
  {
    id: "ground-rules-black-line",
    title: "Ground Rules (black line)",
    artist: "Theaster Gates",
    year: "2015",
    collection: "National Gallery of Art",
    accession: "2018.11.1",
    why_valuable:
      "Reclaimed Chicago gymnasium maple transformed into minimalist sculpture carrying neighborhood memory and sport history.",
    source_page: "https://www.nga.gov/artworks/215454-ground-rules-black-line",
    source_group: "National Gallery of Art",
    thumb: "/images/art/ground-rules-black-line.jpg",
    full: "/images/art/ground-rules-black-line.jpg",
    width: 1600,
    height: 1100,
  },
];

const LEAD_CLASSIC_ORDER: ReadonlyArray<string> = [
  "nastagio-ii",
  "the-greek-slave",
  "birth-of-venus",
  "starry-night",
  "school-of-athens",
  "grande-jatte",
  "night-watch",
  "water-lilies",
  "great-wave",
  "red-fuji",
  "monet-sunrise",
  "sierra-nevada",
  "sea-of-ice",
  "hunters-snow",
];

const leadSet = new Set(LEAD_CLASSIC_ORDER);

function buildOrderedPaintings(): ReadonlyArray<CuratedArtwork> {
  const byId = new Map<string, CuratedArtwork>();
  for (const item of ARCHIVE_CLASSICS) {
    byId.set(item.id, item);
  }
  for (const dl of DOWNLOADED_MUSEUM_PAINTINGS) {
    byId.set(dl.id, dl);
  }
  for (const extra of NGA_FAVORITES_ADDITIONS) {
    byId.set(extra.id, extra);
  }

  const ordered: CuratedArtwork[] = [];
  for (const id of LEAD_CLASSIC_ORDER) {
    const entry = byId.get(id);
    if (entry) ordered.push(entry);
  }
  for (const dl of DOWNLOADED_MUSEUM_PAINTINGS) {
    if (!leadSet.has(dl.id)) ordered.push(dl);
  }
  for (const extra of NGA_FAVORITES_ADDITIONS) {
    if (!leadSet.has(extra.id)) ordered.push(extra);
  }
  return ordered;
}

export const CURATED_MUSEUM_PAINTINGS: ReadonlyArray<CuratedArtwork> =
  buildOrderedPaintings();

export { DOWNLOADED_MUSEUM_PAINTINGS };
export type { MuseumSourceGroup };
