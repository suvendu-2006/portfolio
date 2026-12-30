export type ScentTag = "Aquatic" | "Fresh" | "Daily Wear" | "Statement";

export interface ScentItem {
  id: string;
  name: string;
  house: string;
  concentration: string;
  tags: ReadonlyArray<ScentTag>;
  primaryNote: string;
  tintBg: string;
  bottleGradient: string;
  swatchHex: string;
  capHex: string;
  topNotes: ReadonlyArray<string>;
  heartNotes: ReadonlyArray<string>;
  baseNotes: ReadonlyArray<string>;
  longevity: number; // 1..10
  projection: number; // 1..10
  bestWornWhen: string;
  noteSummary: string;
}

export const SCENT_CATALOG: ReadonlyArray<ScentItem> = [
  {
    id: "acqua-di-gio-profondo",
    name: "Acqua di Giò Profondo",
    house: "Giorgio Armani",
    concentration: "Eau de Parfum",
    tags: ["Aquatic", "Fresh", "Daily Wear"],
    primaryNote: "Mineral Marine",
    tintBg: "#e3f1fa",
    bottleGradient: "linear-gradient(160deg, #1b4965 0%, #0d2137 100%)",
    swatchHex: "#3b82a6",
    capHex: "#1c2430",
    topNotes: ["Sea Notes", "Aquozone", "Bergamot", "Green Mandarin"],
    heartNotes: ["Rosemary", "Lavender", "Cypress", "Mastic"],
    baseNotes: ["Mineral Notes", "Musk", "Patchouli", "Amber"],
    longevity: 8,
    projection: 7,
    bestWornWhen: "8 AM lecture when Bhubaneswar humidity is already losing its mind.",
    noteSummary: "Crisp salt spray over cold slate with zero screechy soapiness.",
  },
  {
    id: "bleu-de-chanel",
    name: "Bleu de Chanel",
    house: "Chanel",
    concentration: "Parfum",
    tags: ["Fresh", "Daily Wear", "Statement"],
    primaryNote: "Zesty Cedar",
    tintBg: "#e4e9f5",
    bottleGradient: "linear-gradient(160deg, #1e2942 0%, #0b0f1c 100%)",
    swatchHex: "#445a8a",
    capHex: "#0f1422",
    topNotes: ["Lemon Zest", "Bergamot", "Mint", "Artemisia"],
    heartNotes: ["Lavender", "Pineapple", "Geranium", "Green Notes"],
    baseNotes: ["Sandalwood", "Cedar", "Iso E Super", "Tonka Bean"],
    longevity: 9,
    projection: 7,
    bestWornWhen: "Pretending to have your entire Q3 roadmap neatly figured out.",
    noteSummary: "Effortless citrus polish drying down into creamy New Caledonian sandalwood.",
  },
  {
    id: "terre-dhermes",
    name: "Terre d'Hermès",
    house: "Hermès",
    concentration: "Eau de Toilette",
    tags: ["Fresh", "Statement"],
    primaryNote: "Bitter Orange & Flint",
    tintBg: "#f6ebdd",
    bottleGradient: "linear-gradient(160deg, #d4894a 0%, #8c4b1e 100%)",
    swatchHex: "#c97a3d",
    capHex: "#241d19",
    topNotes: ["Orange", "Grapefruit"],
    heartNotes: ["Pepper", "Pelargonium", "Flint"],
    baseNotes: ["Vetiver", "Cedar", "Patchouli", "Benzoin"],
    longevity: 8,
    projection: 8,
    bestWornWhen: "Walking into a whitepaper review or a rain-soaked campus courtyard.",
    noteSummary: "Sun-baked terracotta and peeled blood orange anchored by mineral vetiver.",
  },
  {
    id: "ysl-y-edp",
    name: "Y Eau de Parfum",
    house: "Yves Saint Laurent",
    concentration: "Eau de Parfum",
    tags: ["Fresh", "Daily Wear"],
    primaryNote: "Crisp Apple & Sage",
    tintBg: "#e6eef2",
    bottleGradient: "linear-gradient(160deg, #2d3e50 0%, #111821 100%)",
    swatchHex: "#55718c",
    capHex: "#15191f",
    topNotes: ["Apple", "Ginger", "Bergamot"],
    heartNotes: ["Sage", "Juniper Berries", "Geranium"],
    baseNotes: ["Amberwood", "Tonka Bean", "Cedar", "Olibanum"],
    longevity: 9,
    projection: 8,
    bestWornWhen: "Late-evening hackathon demo where you survived on cold brew.",
    noteSummary: "High-voltage clean ginger-apple opening with a modern amberwood trail.",
  },
  {
    id: "nautica-voyage",
    name: "Nautica Voyage",
    house: "Nautica",
    concentration: "Eau de Toilette",
    tags: ["Aquatic", "Fresh", "Daily Wear"],
    primaryNote: "Crushed Green Leaf",
    tintBg: "#e2f5f3",
    bottleGradient: "linear-gradient(160deg, #6ec4c7 0%, #2a7882 100%)",
    swatchHex: "#5bb3b8",
    capHex: "#9aa5ad",
    topNotes: ["Green Leaves", "Apple"],
    heartNotes: ["Lotus", "Mimosa"],
    baseNotes: ["Musk", "Cedar", "Oakmoss", "Amber"],
    longevity: 6,
    projection: 6,
    bestWornWhen: "Post-shower coffee run when spending Rs 15,000 feels unethical.",
    noteSummary: "Cold cucumber-apple breeze that refuses to quit the rotation.",
  },
  {
    id: "tom-ford-oud-wood",
    name: "Oud Wood",
    house: "Tom Ford",
    concentration: "Private Blend",
    tags: ["Statement"],
    primaryNote: "Smoky Rosewood & Cardamom",
    tintBg: "#efe7dc",
    bottleGradient: "linear-gradient(160deg, #433630 0%, #1b1512 100%)",
    swatchHex: "#6e5544",
    capHex: "#241d19",
    topNotes: ["Brazilian Rosewood", "Cardamom", "Sichuan Pepper"],
    heartNotes: ["Agarwood (Oud)", "Sandalwood", "Vetiver"],
    baseNotes: ["Tonka Bean", "Vanilla", "Amber"],
    longevity: 7,
    projection: 5,
    bestWornWhen: "Cool December nights, suit jackets, or quiet dinners with zero rush.",
    noteSummary: "Velvety, civilized oud wrapped in spiced cardamom and warm sandalwood.",
  },
];

export interface AttentionHead {
  id: string;
  label: string;
  description: string;
  /** Row i = attention distribution from query token i over key tokens j (sums to ~1). */
  weights: ReadonlyArray<ReadonlyArray<number>>;
}

export interface AttentionSentence {
  id: string;
  label: string;
  tokens: ReadonlyArray<string>;
  defaultFocusIdx: number;
  heads: ReadonlyArray<AttentionHead>;
}

export const ATTENTION_PRESETS: ReadonlyArray<AttentionSentence> = [
  {
    id: "animal-tired",
    label: "Winograd Pronoun",
    tokens: ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too", "tired"],
    defaultFocusIdx: 7, // "it"
    heads: [
      {
        id: "coref",
        label: "Head 1 · Pronoun Resolution",
        description: "Links 'it' strongly back to 'animal' because 'tired' semantically pairs with animate nouns.",
        weights: [
          [0.35, 0.55, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.00],
          [0.12, 0.42, 0.05, 0.14, 0.01, 0.03, 0.02, 0.09, 0.02, 0.02, 0.08],
          [0.02, 0.28, 0.34, 0.24, 0.01, 0.03, 0.03, 0.02, 0.01, 0.01, 0.01],
          [0.02, 0.22, 0.12, 0.28, 0.05, 0.24, 0.02, 0.02, 0.01, 0.01, 0.01],
          [0.02, 0.02, 0.01, 0.04, 0.32, 0.54, 0.02, 0.01, 0.01, 0.01, 0.00],
          [0.01, 0.05, 0.03, 0.24, 0.12, 0.42, 0.03, 0.05, 0.01, 0.02, 0.02],
          [0.01, 0.06, 0.08, 0.18, 0.02, 0.05, 0.28, 0.14, 0.05, 0.03, 0.10],
          [0.03, 0.62, 0.02, 0.04, 0.01, 0.06, 0.04, 0.11, 0.02, 0.01, 0.04],
          [0.01, 0.16, 0.04, 0.03, 0.01, 0.03, 0.03, 0.38, 0.16, 0.05, 0.10],
          [0.01, 0.04, 0.02, 0.02, 0.01, 0.02, 0.02, 0.12, 0.14, 0.28, 0.32],
          [0.01, 0.34, 0.03, 0.02, 0.01, 0.02, 0.03, 0.28, 0.06, 0.09, 0.11],
        ],
      },
      {
        id: "adjacent",
        label: "Head 2 · Adjacent Syntax",
        description: "Focuses on immediate left/right neighbors for local phrase structure.",
        weights: [
          [0.32, 0.58, 0.05, 0.02, 0.01, 0.01, 0.01, 0.00, 0.00, 0.00, 0.00],
          [0.36, 0.28, 0.26, 0.05, 0.01, 0.01, 0.01, 0.01, 0.01, 0.00, 0.00],
          [0.03, 0.30, 0.26, 0.34, 0.03, 0.01, 0.01, 0.01, 0.01, 0.00, 0.00],
          [0.01, 0.06, 0.32, 0.22, 0.26, 0.08, 0.02, 0.01, 0.01, 0.01, 0.00],
          [0.01, 0.01, 0.02, 0.26, 0.22, 0.44, 0.02, 0.01, 0.01, 0.00, 0.00],
          [0.01, 0.02, 0.01, 0.08, 0.34, 0.26, 0.24, 0.02, 0.01, 0.01, 0.00],
          [0.00, 0.01, 0.01, 0.02, 0.03, 0.28, 0.24, 0.36, 0.03, 0.01, 0.01],
          [0.00, 0.05, 0.01, 0.01, 0.01, 0.03, 0.32, 0.22, 0.31, 0.03, 0.01],
          [0.00, 0.01, 0.01, 0.01, 0.00, 0.01, 0.04, 0.36, 0.22, 0.29, 0.05],
          [0.00, 0.01, 0.00, 0.00, 0.00, 0.01, 0.01, 0.04, 0.32, 0.22, 0.39],
          [0.00, 0.03, 0.01, 0.01, 0.00, 0.01, 0.01, 0.06, 0.14, 0.44, 0.29],
        ],
      },
      {
        id: "clause",
        label: "Head 3 · Causal Clause",
        description: "Connects causal markers ('because', 'too') to consequence predicates.",
        weights: [
          [0.26, 0.32, 0.12, 0.10, 0.02, 0.04, 0.06, 0.03, 0.02, 0.01, 0.02],
          [0.06, 0.28, 0.16, 0.24, 0.02, 0.05, 0.06, 0.04, 0.02, 0.01, 0.06],
          [0.02, 0.14, 0.22, 0.36, 0.02, 0.06, 0.09, 0.02, 0.01, 0.02, 0.04],
          [0.02, 0.12, 0.24, 0.22, 0.03, 0.14, 0.12, 0.03, 0.01, 0.02, 0.05],
          [0.02, 0.04, 0.04, 0.18, 0.22, 0.38, 0.06, 0.02, 0.02, 0.01, 0.01],
          [0.01, 0.04, 0.06, 0.28, 0.08, 0.26, 0.15, 0.04, 0.02, 0.02, 0.04],
          [0.01, 0.04, 0.18, 0.24, 0.01, 0.04, 0.16, 0.06, 0.03, 0.07, 0.16],
          [0.02, 0.26, 0.06, 0.12, 0.01, 0.05, 0.18, 0.08, 0.04, 0.04, 0.14],
          [0.01, 0.06, 0.06, 0.08, 0.01, 0.03, 0.16, 0.14, 0.10, 0.14, 0.21],
          [0.01, 0.02, 0.04, 0.06, 0.01, 0.02, 0.14, 0.06, 0.08, 0.16, 0.40],
          [0.01, 0.14, 0.16, 0.18, 0.01, 0.03, 0.22, 0.08, 0.04, 0.06, 0.07],
        ],
      },
    ],
  },
  {
    id: "code-demo",
    label: "Demo Anxiety",
    tokens: ["The", "code", "worked", "locally", "because", "it", "feared", "production"],
    defaultFocusIdx: 5, // "it"
    heads: [
      {
        id: "coref",
        label: "Head 1 · Pronoun Resolution",
        description: "Resolves 'it' back to 'code' rather than 'production'.",
        weights: [
          [0.28, 0.62, 0.04, 0.02, 0.01, 0.01, 0.01, 0.01],
          [0.10, 0.42, 0.24, 0.08, 0.02, 0.08, 0.04, 0.02],
          [0.03, 0.36, 0.24, 0.22, 0.04, 0.03, 0.05, 0.03],
          [0.02, 0.16, 0.44, 0.22, 0.05, 0.03, 0.04, 0.04],
          [0.01, 0.10, 0.28, 0.08, 0.22, 0.10, 0.14, 0.07],
          [0.03, 0.64, 0.07, 0.03, 0.04, 0.09, 0.06, 0.04],
          [0.02, 0.18, 0.06, 0.04, 0.05, 0.24, 0.15, 0.26],
          [0.02, 0.22, 0.12, 0.18, 0.04, 0.06, 0.24, 0.12],
        ],
      },
      {
        id: "adjacent",
        label: "Head 2 · Adjacent Syntax",
        description: "Tracks bigram subject-verb and verb-object adjacency.",
        weights: [
          [0.30, 0.60, 0.06, 0.02, 0.01, 0.01, 0.00, 0.00],
          [0.34, 0.24, 0.36, 0.03, 0.01, 0.01, 0.01, 0.00],
          [0.02, 0.32, 0.24, 0.36, 0.04, 0.01, 0.01, 0.00],
          [0.01, 0.04, 0.34, 0.24, 0.32, 0.03, 0.01, 0.01],
          [0.01, 0.02, 0.05, 0.30, 0.22, 0.34, 0.05, 0.01],
          [0.01, 0.06, 0.02, 0.03, 0.32, 0.22, 0.32, 0.02],
          [0.00, 0.02, 0.02, 0.01, 0.04, 0.30, 0.22, 0.39],
          [0.01, 0.04, 0.02, 0.04, 0.02, 0.04, 0.48, 0.35],
        ],
      },
      {
        id: "contrast",
        label: "Head 3 · Environment Contrast",
        description: "Aligns 'locally' cleanly against its antonym 'production'.",
        weights: [
          [0.24, 0.46, 0.12, 0.08, 0.02, 0.02, 0.02, 0.04],
          [0.06, 0.30, 0.22, 0.16, 0.02, 0.06, 0.06, 0.12],
          [0.02, 0.20, 0.24, 0.28, 0.04, 0.02, 0.08, 0.12],
          [0.01, 0.08, 0.16, 0.20, 0.04, 0.02, 0.07, 0.42],
          [0.01, 0.08, 0.20, 0.14, 0.18, 0.06, 0.18, 0.15],
          [0.02, 0.36, 0.08, 0.08, 0.06, 0.10, 0.16, 0.14],
          [0.01, 0.10, 0.14, 0.06, 0.06, 0.18, 0.14, 0.31],
          [0.01, 0.08, 0.08, 0.44, 0.04, 0.03, 0.16, 0.16],
        ],
      },
    ],
  },
  {
    id: "rcb-chase",
    label: "Chinnaswamy Chase",
    tokens: ["Virat", "anchored", "the", "chase", "while", "fans", "opened", "calculators"],
    defaultFocusIdx: 1, // "anchored"
    heads: [
      {
        id: "agent-action",
        label: "Head 1 · Agent & Object",
        description: "Binds 'anchored' strongly to both subject 'Virat' and object 'chase'.",
        weights: [
          [0.34, 0.42, 0.02, 0.14, 0.01, 0.04, 0.02, 0.01],
          [0.44, 0.16, 0.03, 0.31, 0.02, 0.02, 0.01, 0.01],
          [0.03, 0.14, 0.22, 0.56, 0.02, 0.01, 0.01, 0.01],
          [0.24, 0.36, 0.08, 0.20, 0.03, 0.04, 0.02, 0.03],
          [0.06, 0.18, 0.02, 0.14, 0.20, 0.20, 0.14, 0.06],
          [0.08, 0.04, 0.01, 0.06, 0.05, 0.26, 0.32, 0.18],
          [0.02, 0.04, 0.01, 0.06, 0.04, 0.34, 0.15, 0.34],
          [0.04, 0.05, 0.01, 0.16, 0.04, 0.28, 0.26, 0.16],
        ],
      },
      {
        id: "adjacent",
        label: "Head 2 · Adjacent Syntax",
        description: "Captures short-range grammatical neighbors across the line.",
        weights: [
          [0.36, 0.52, 0.06, 0.03, 0.01, 0.01, 0.01, 0.00],
          [0.36, 0.22, 0.30, 0.08, 0.02, 0.01, 0.01, 0.00],
          [0.02, 0.28, 0.20, 0.44, 0.04, 0.01, 0.01, 0.00],
          [0.03, 0.08, 0.32, 0.22, 0.30, 0.03, 0.01, 0.01],
          [0.01, 0.02, 0.04, 0.30, 0.20, 0.38, 0.04, 0.01],
          [0.01, 0.01, 0.01, 0.04, 0.30, 0.22, 0.37, 0.04],
          [0.00, 0.01, 0.01, 0.02, 0.03, 0.32, 0.22, 0.39],
          [0.01, 0.02, 0.01, 0.05, 0.02, 0.06, 0.52, 0.31],
        ],
      },
    ],
  },
];

export type ReadingCategory = "Philosophy" | "Literature" | "Papers" | "Non-Fiction";

export interface ReadingStackBook {
  id: string;
  title: string;
  author: string;
  year: string;
  category: ReadingCategory;
  spineColor: string;
  textColor: string;
  accentColor: string;
  heightPx: number;
  widthPx: number;
  fontStyle: "serif" | "sans" | "mono";
  statusTag: string;
  verdict: string;
  quote: string;
}

export const READING_STACK: ReadonlyArray<ReadingStackBook> = [
  {
    id: "attention-paper",
    title: "Attention Is All You Need",
    author: "Vaswani et al.",
    year: "2017",
    category: "Papers",
    spineColor: "#14243b",
    textColor: "#f3f7fc",
    accentColor: "#63b3ed",
    heightPx: 236,
    widthPx: 34,
    fontStyle: "mono",
    statusTag: "Still pretending I derive multi-head at 3 AM",
    verdict: "Fifteen pages that accidentally rewired the entire decade and my career plans.",
    quote: "Self-attention connects all positions with a constant number of sequentially executed operations.",
  },
  {
    id: "subtle-art",
    title: "The Subtle Art of Not Giving a F*ck",
    author: "Mark Manson",
    year: "2016",
    category: "Non-Fiction",
    spineColor: "#f26419",
    textColor: "#fff8f2",
    accentColor: "#ffd166",
    heightPx: 214,
    widthPx: 42,
    fontStyle: "sans",
    statusTag: "Changed my brain",
    verdict: "Taught me a rude comment on X does not deserve a 45-minute board meeting in my head.",
    quote: "The desire for more positive experience is itself a negative experience.",
  },
  {
    id: "meditations",
    title: "Meditations",
    author: "Marcus Aurelius",
    year: "c. 170 AD",
    category: "Philosophy",
    spineColor: "#ece4d3",
    textColor: "#231f1b",
    accentColor: "#8b6f47",
    heightPx: 244,
    widthPx: 38,
    fontStyle: "serif",
    statusTag: "Read at 2 AM",
    verdict: "Proof that running an empire still left time for debugging your own ego in a journal.",
    quote: "You have power over your mind—not outside events. Realize this, and you will find strength.",
  },
  {
    id: "ego-enemy",
    title: "Ego Is the Enemy",
    author: "Ryan Holiday",
    year: "2016",
    category: "Philosophy",
    spineColor: "#f7f5f0",
    textColor: "#1b1c20",
    accentColor: "#b8332a",
    heightPx: 206,
    widthPx: 36,
    fontStyle: "serif",
    statusTag: "Humbled me twice",
    verdict: "My ego strongly disagrees with every chapter, which proves the thesis on contact.",
    quote: "Impress people with your results, not with the noise of how hard you are trying.",
  },
  {
    id: "deep-learning-review",
    title: "Deep Learning (Nature)",
    author: "LeCun, Bengio & Hinton",
    year: "2015",
    category: "Papers",
    spineColor: "#1f3a36",
    textColor: "#eefbf7",
    accentColor: "#7be0c7",
    heightPx: 228,
    widthPx: 32,
    fontStyle: "mono",
    statusTag: "Foundational",
    verdict: "The crispest six-page panorama of how representations learn themselves from pixels upward.",
    quote: "Deep learning discovers intricate structure in large data sets by backpropagation.",
  },
  {
    id: "pride-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: "1813",
    category: "Literature",
    spineColor: "#3e2230",
    textColor: "#f8edf1",
    accentColor: "#d99eb4",
    heightPx: 238,
    widthPx: 44,
    fontStyle: "serif",
    statusTag: "Wishlist -> Reading",
    verdict: "Two-hundred-year-old romantic comedy with sharper dialogue than most modern cinema.",
    quote: "I could easily forgive his pride, if he had not mortified mine.",
  },
  {
    id: "sapiens",
    title: "Sapiens",
    author: "Yuval Noah Harari",
    year: "2011",
    category: "Non-Fiction",
    spineColor: "#faf7f0",
    textColor: "#1c222e",
    accentColor: "#c0392b",
    heightPx: 254,
    widthPx: 48,
    fontStyle: "sans",
    statusTag: "Zooms out 70,000 years",
    verdict: "Reminds you that money, borders, and bugs are all shared human stories.",
    quote: "Large numbers of strangers can cooperate successfully by believing in common myths.",
  },
  {
    id: "anne-frank",
    title: "The Diary of a Young Girl",
    author: "Anne Frank",
    year: "1947",
    category: "Literature",
    spineColor: "#7a3b2e",
    textColor: "#fdf4ed",
    accentColor: "#e8c4a2",
    heightPx: 220,
    widthPx: 36,
    fontStyle: "serif",
    statusTag: "Mandatory perspective",
    verdict: "Makes every trivial inconvenience on a Tuesday feel embarrassingly small.",
    quote: "In spite of everything, I still believe that people are really good at heart.",
  },
  {
    id: "48-laws",
    title: "The 48 Laws of Power",
    author: "Robert Greene",
    year: "1998",
    category: "Non-Fiction",
    spineColor: "#18181b",
    textColor: "#e5c158",
    accentColor: "#dc2626",
    heightPx: 260,
    widthPx: 50,
    fontStyle: "serif",
    statusTag: "Strategy manual",
    verdict: "Mostly read so I can spot when someone is running Law 3 on me in real time.",
    quote: "Never outshine the master—wait, also always read the room.",
  },
];
