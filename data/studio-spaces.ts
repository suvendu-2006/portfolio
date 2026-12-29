/**
 * Left-rail workspaces, flyout sub-menus, and placeholder scaffolds for Mode 2 (`studio`),
 * structured after the Eve Bouffard Studio / Personal Playground architecture so every
 * left-side hub and subsection renders cleanly while awaiting personal content.
 */

export type PrimarySpaceId =
  | "home"
  | "study"
  | "writing"
  | "public-thinking"
  | "art"
  | "podcasts"
  | "pg-essays";

export interface SpaceSubItem {
  id: string;
  label: string;
  group?: string;
  subtitle: string;
}

export interface LeftRailHub {
  id: string;
  label: string;
  kind: "primary" | "flyout";
  dividerAfter?: boolean;
  scrollableFlyout?: boolean;
  summary: string;
  subItems?: ReadonlyArray<SpaceSubItem>;
}

export interface StudyShelf {
  id: string;
  title: string;
  topics: ReadonlyArray<string>;
}

export const STUDY_SHELVES: ReadonlyArray<StudyShelf> = [
  {
    id: "mind-heart",
    title: "The Mind & the Heart",
    topics: [
      "The 7 Types of Intelligence",
      "The OCEAN Framework",
      "Myers-Briggs Type Indicator (MBTI)",
      "ADHD",
      "Ikigai (生き甲斐)",
      "The 5 Love Languages",
      "Attachment Styles",
      "Soulmates",
    ],
  },
  {
    id: "patterns-puzzles",
    title: "Patterns & Puzzles",
    topics: [
      "The Venn Diagram",
      "The Pareto Principle",
      "The Prisoner's Dilemma",
      "The Innovator's Dilemma",
      "The Bimodal Distribution",
      "The Wayne Gretzky Game",
      "Tree-like Thinking (La Pensée en Arborescence)",
      "Logical Fallacies (Errors of Reasoning)",
    ],
  },
  {
    id: "companies-empires",
    title: "Companies & Empires",
    topics: [
      "The Benihana Operations Case",
      "Y Combinator",
      "Radical Transparency at Bridgewater",
      "Chaebols",
      "Conglomerates",
    ],
  },
  {
    id: "history-civilization",
    title: "History & Civilization",
    topics: [
      "Renaissance Patronage",
      "The Rostra & Anatomy of Roman Discourse",
      "Illuminated Manuscripts",
    ],
  },
  {
    id: "philosophy",
    title: "Philosophy",
    topics: ["The Philosophers"],
  },
  {
    id: "ai-fundamentals",
    title: "AI Fundamentals",
    topics: [
      "How Models Learn",
      "How LLMs Work",
      "Architecture",
      "Training at Scale",
    ],
  },
  {
    id: "curiosities",
    title: "Curiosities",
    topics: ["Dolphin Telepathy", "The Pills (Red, Blue, Black, White)"],
  },
  {
    id: "design-attention",
    title: "Design & Attention",
    topics: ["Ten Principles of Good Design", "Hollywood's Hair Theory"],
  },
];

export const WRITING_ESSAYS: ReadonlyArray<{ id: string; title: string; eta: string }> = [
  { id: "imagination-bottleneck", title: "On imagination as bottleneck", eta: "Draft scaffold" },
  { id: "meaning-of-life", title: "Meaning of life", eta: "Draft scaffold" },
  { id: "noticing", title: "Noticing", eta: "Draft scaffold" },
  { id: "sharing-feedback", title: "Sharing feedback", eta: "Draft scaffold" },
  { id: "candid-feedback", title: "Candid feedback", eta: "Draft scaffold" },
  { id: "side-projects", title: "Side projects", eta: "Draft scaffold" },
  { id: "commute", title: "Commute", eta: "Draft scaffold" },
  { id: "exceptional-people", title: "Exceptional people", eta: "Draft scaffold" },
  { id: "self-criticism", title: "On self-criticism", eta: "Draft scaffold" },
  { id: "jotted-notes", title: "Jotted notes", eta: "Draft scaffold" },
];

export const PG_ESSAY_GROUPS: ReadonlyArray<{
  year: string;
  items: ReadonlyArray<{ title: string; url?: string }>;
}> = [
  {
    year: "2026 — Favorites",
    items: [
      { title: "Add your favorite recent PG essays here", url: "https://paulgraham.com/articles.html" },
      { title: "How to Do Great Work", url: "https://paulgraham.com/greatwork.html" },
    ],
  },
  {
    year: "Classics Archive",
    items: [
      { title: "Do Things that Don't Scale", url: "https://paulgraham.com/ds.html" },
      { title: "Hackers and Painters", url: "https://paulgraham.com/hp.html" },
      { title: "Maker's Schedule, Manager's Schedule", url: "https://paulgraham.com/makersschedule.html" },
    ],
  },
];

export const LEFT_RAIL_HUBS: ReadonlyArray<LeftRailHub> = [
  {
    id: "home",
    label: "Home",
    kind: "primary",
    dividerAfter: true,
    summary: "Personal life journal, reading column, and Mode 2 wallpaper canvas.",
  },
  {
    id: "study",
    label: "Study of the World",
    kind: "primary",
    summary: "Two-pane Notion-style knowledge wiki organized across 8 shelves and 33 flash topics.",
  },
  {
    id: "writing",
    label: "Writing",
    kind: "primary",
    summary: "Long-form personal essays, observations, and draft notes.",
  },
  {
    id: "public-thinking",
    label: "Public thinking",
    kind: "primary",
    summary: "Chronological archive of short thoughts, threads, and visual notes.",
  },
  {
    id: "art",
    label: "Art",
    kind: "primary",
    summary: "Curated fine-art gallery paired with live background preview controls.",
  },
  {
    id: "playground",
    label: "Playground",
    kind: "flyout",
    summary: "Interactive conceptual experiments and visual design notes.",
    subItems: [
      { id: "playground:shape-of-minds", label: "Shape of Minds", subtitle: "Interactive mental model canvas placeholder." },
      { id: "playground:highlights", label: "Shape of Minds Highlights", subtitle: "Curated excerpts and visual highlights placeholder." },
      { id: "playground:design-md", label: "shape-of-minds-design.md", subtitle: "Architecture & visual grammar specification note." },
      { id: "playground:data-md", label: "shape-of-minds-data.md", subtitle: "Structured dataset & ontology note." },
      { id: "playground:imagination", label: "Imagination Engineering", subtitle: "Playground essay & prototype slot." },
    ],
  },
  {
    id: "explorations",
    label: "Explorations",
    kind: "flyout",
    summary: "Visual experiments, shaders, cinema logs, typography, and inspiration boards.",
    subItems: [
      { id: "explorations:ms-paint", label: "Microsoft Paint", subtitle: "Retro canvas doodle sandbox placeholder." },
      { id: "explorations:paper-effects", label: "Paper Effects", subtitle: "Optical paper & glass texture tests." },
      { id: "explorations:paper-filters", label: "Paper Filters", subtitle: "Interactive grading & shader filter studies." },
      { id: "explorations:webgl-fuji", label: "WebGL Fuji", subtitle: "Mount Fuji shader & parallax experiment slot." },
      { id: "explorations:food", label: "Food", subtitle: "Visual culinary diary & dishes placeholder." },
      { id: "explorations:agent-builders", label: "Agent Builders", subtitle: "Notes on tools & workflows for building AI agents." },
      { id: "explorations:sf-cinema", label: "SF Cinema", subtitle: "Cinema theaters, screenings, and film notes." },
      { id: "explorations:worlds-fair-1915", label: "World's Fair 1915", subtitle: "Archival photography & exhibition study." },
      { id: "explorations:quotes", label: "Quotes", subtitle: "Collected lines and margin notes." },
      { id: "explorations:typeface", label: "Typeface", subtitle: "Live specimen board for editorial typography." },
      { id: "explorations:wallpapers", label: "Desktop wallpapers", subtitle: "Curated wallpaper pack & crop previews." },
      { id: "explorations:inspiration-board", label: "QM Inspiration Board", subtitle: "Moodboard grid waiting for visual artifacts." },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    kind: "flyout",
    summary: "Small custom interactive creative and web utilities.",
    subItems: [
      { id: "tools:tshirt", label: "Tshirt Exploration", subtitle: "Custom graphic tee layout builder placeholder." },
      { id: "tools:animation", label: "Animation Tool", subtitle: "Easing & motion timing sandbox placeholder." },
      { id: "tools:office-catalog", label: "Office Catalog", subtitle: "Hardware, desk gear & workspace inventory." },
      { id: "tools:x-preview", label: "X Preview", subtitle: "Post formatting & social card previewer." },
      { id: "tools:midwit-meme", label: "Midwit meme", subtitle: "Bell-curve diagram caption generator placeholder." },
    ],
  },
  {
    id: "podcasts",
    label: "Podcasts",
    kind: "primary",
    summary: "Chronological podcast episode & show listening log.",
  },
  {
    id: "pg-essays",
    label: "PG Essays",
    kind: "primary",
    summary: "Curated index of favorite Paul Graham essays sorted by year.",
  },
  {
    id: "everything-else",
    label: "Everything else",
    kind: "flyout",
    scrollableFlyout: true,
    summary: "Nostalgia, games, shows, emoji museums, and miscellaneous curiosities.",
    subItems: [
      { id: "more:stardew-valley", group: "Games", label: "Stardew Valley", subtitle: "Cozy farming memories & farm screenshots slot." },
      { id: "more:sims-3", group: "Games", label: "The Sims 3", subtitle: "Childhood world-building & architecture notes." },
      { id: "more:farmville", group: "Games", label: "FarmVille", subtitle: "Early browser game nostalgia." },
      { id: "more:animal-crossing", group: "Games", label: "Animal Crossing", subtitle: "Island snapshots & villager notes." },
      { id: "more:club-penguin", group: "Games", label: "Club Penguin", subtitle: "Mini-games & childhood corner of the internet." },
      { id: "more:the-simpsons", group: "Shows", label: "The Simpsons", subtitle: "Favorite episodes & frames." },
      { id: "more:black-mirror", group: "Shows", label: "Black Mirror", subtitle: "Episode rankings & sci-fi reflections." },
      { id: "more:slack-emojis", group: "Visual & Emoji Museums", label: "Slack emojis", subtitle: "Custom workspace emoji shelf placeholder." },
      { id: "more:emoticons", group: "Visual & Emoji Museums", label: "Emoticons", subtitle: "Favorite text kaomoji & classic emoticons." },
      { id: "more:ios-emojis", group: "Visual & Emoji Museums", label: "iOS emojis", subtitle: "Favorite expressive icons & pairings." },
      { id: "more:favorite-gifs", group: "Visual & Emoji Museums", label: "Favorite GIFs", subtitle: "Reaction library & internet loops." },
      { id: "more:lexical-field", group: "Writing & Meta", label: "Lexical Field", subtitle: "Clusters of words that orbit an idea." },
      { id: "more:movie-nights", group: "Writing & Meta", label: "Movie nights", subtitle: "Themed screening lineups & notes." },
      { id: "more:ryos-reflection", group: "Writing & Meta", label: "Ryo's reflection", subtitle: "Saved reflection & engineering wisdom." },
      { id: "more:jessica-livingston", group: "Writing & Meta", label: "Jessica Livingston", subtitle: "Notes on founders, interviews & stories." },
      { id: "more:chaebols", group: "Writing & Meta", label: "Chaebols", subtitle: "Notes on conglomerate history & scale." },
      { id: "more:photography", group: "Writing & Meta", label: "Photography", subtitle: "Personal camera roll & light studies." },
      { id: "more:sitemap", group: "Writing & Meta", label: "Sitemap", subtitle: "Directory index of every section and space." },
    ],
  },
];

export function findSubItemById(spaceId: string): { hub: LeftRailHub; item?: SpaceSubItem } | null {
  for (const hub of LEFT_RAIL_HUBS) {
    if (hub.id === spaceId) return { hub };
    const found = hub.subItems?.find((s) => s.id === spaceId);
    if (found) return { hub, item: found };
  }
  return null;
}
