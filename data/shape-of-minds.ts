export type ShapeDimensionId =
  | "thinking"
  | "obsessions"
  | "quotes"
  | "craft"
  | "origins"
  | "routines"
  | "worldview"
  | "habits"
  | "knowledge"
  | "principles"
  | "risks"
  | "quirks"
  | "collaboration"
  | "mentors"
  | "curiosity"
  | "legacy";

export type MindCategory = "ancient" | "ai-pioneer" | "tech-builder";

export interface ShapeDimensionMeta {
  id: ShapeDimensionId;
  label: string;
  description: string;
  featuredMindId: string;
}

export interface ShapeMindSource {
  label: string;
  url: string;
}

export interface ShapeDimensionEntry {
  traits: ReadonlyArray<string>;
  note: string;
  sources: ReadonlyArray<ShapeMindSource>;
}

export interface ShapeMind {
  id: string;
  name: string;
  dates: string;
  role: string;
  category: MindCategory;
  portrait: string;
  sprite: string;
  wingTone: string;
  sizeScale: number;
  restAngle: number;
  dimensions: Record<ShapeDimensionId, ShapeDimensionEntry>;
}

/**
 * Naturalist wing pigments strictly calibrated to shape-of-minds-design §2.
 * Pigments appear ONLY on specimens and trait bars — UI chrome stays #3D372B on paper.
 */
export const SPECIMEN_PIGMENTS = [
  "#6f7f4e", // moss green
  "#3f6f6a", // deep teal
  "#b0813a", // ochre
  "#a24b34", // terracotta
  "#6d5876", // muted plum
  "#4f6b84", // slate blue
  "#556f3f", // fern
  "#8a7a30", // mustard
  "#a86a52", // clay
  "#7a6a44", // olive brown
  "#9c7b4e", // tan
  "#8a8168", // warm grey
] as const;

export const SHAPE_DIMENSIONS: ReadonlyArray<ShapeDimensionMeta> = [
  {
    id: "thinking",
    label: "Thinking",
    description: "how they reason, solve problems & test ideas",
    featuredMindId: "alan-turing",
  },
  {
    id: "obsessions",
    label: "Obsessions",
    description: "unsolved questions they couldn't stop chasing",
    featuredMindId: "nikola-tesla",
  },
  {
    id: "quotes",
    label: "Quotes",
    description: "defining lines they repeated or built by",
    featuredMindId: "steve-jobs",
  },
  {
    id: "craft",
    label: "Craft",
    description: "how they prototyped, engineered & refined work",
    featuredMindId: "john-carmack",
  },
  {
    id: "origins",
    label: "Origins",
    description: "early sparks, hardships & formative turning points",
    featuredMindId: "marie-curie",
  },
  {
    id: "routines",
    label: "Routines",
    description: "daily rhythm, walks & how deep work got scheduled",
    featuredMindId: "andrej-karpathy",
  },
  {
    id: "worldview",
    label: "Worldview",
    description: "political, scientific & philosophical outlook",
    featuredMindId: "socrates",
  },
  {
    id: "habits",
    label: "Habits",
    description: "repeated notebooks, experiments & reading rituals",
    featuredMindId: "claude-shannon",
  },
  {
    id: "knowledge",
    label: "Knowledge",
    description: "disciplines & foundational truths they mastered",
    featuredMindId: "john-von-neumann",
  },
  {
    id: "principles",
    label: "Principles",
    description: "non-negotiable operating rules they lived by",
    featuredMindId: "linus-torvalds",
  },
  {
    id: "risks",
    label: "Risks",
    description: "contrarian bets people mocked before they worked",
    featuredMindId: "elon-musk",
  },
  {
    id: "quirks",
    label: "Quirks",
    description: "unusual contradictions & human eccentricities",
    featuredMindId: "richard-sutton",
  },
  {
    id: "collaboration",
    label: "Collaboration",
    description: "how they argued, mentored & worked with teams",
    featuredMindId: "ashish-vaswani",
  },
  {
    id: "mentors",
    label: "Mentors",
    description: "teachers, predecessors & rivals who shaped them",
    featuredMindId: "ilya-sutskever",
  },
  {
    id: "curiosity",
    label: "Curiosity",
    description: "unexpected domains & side quests they chased",
    featuredMindId: "marvin-minsky",
  },
  {
    id: "legacy",
    label: "Legacy",
    description: "what shifted permanently because they shipped",
    featuredMindId: "tim-berners-lee",
  },
];

export const DEFAULT_PAPER_SETTINGS = {
  baseColor: "#F1E3C4",
  foldColor: "#E4D1AC",
  contrast: 1.0,
  roughness: 0.4,
  fiber: 0.3,
  fiberSize: 0.2,
  crumples: 0.3,
  crumpleSize: 0.35,
  folds: 0.65,
  fade: 0.0,
  drops: 0.2,
  foldCount: 5,
  scale: 0.6,
  seed: 6,
} as const;

export type PaperTextureSettings = {
  baseColor: string;
  foldColor: string;
  contrast: number;
  roughness: number;
  fiber: number;
  fiberSize: number;
  crumples: number;
  crumpleSize: number;
  folds: number;
  fade: number;
  drops: number;
  foldCount: number;
  scale: number;
  seed: number;
};

/**
 * Assign deterministic naturalist pigment per trait name within any dimension so
 * shared-trait clusters, edge colors, and legend bars match cleanly.
 */
export function getTraitColor(trait: string): string {
  let hash = 0;
  for (let i = 0; i < trait.length; i++) {
    hash = (hash * 31 + trait.charCodeAt(i)) >>> 0;
  }
  return SPECIMEN_PIGMENTS[hash % SPECIMEN_PIGMENTS.length];
}

export const SHAPE_MINDS: ReadonlyArray<ShapeMind> = [
  {
    id: "socrates",
    name: "Socrates",
    dates: "c. 470–399 BCE",
    role: "Classical Greek Philosopher",
    category: "ancient",
    portrait: "/images/minds/socrates.jpg",
    sprite: "/images/shape-nodes/n01.png",
    wingTone: "#7a6a44",
    sizeScale: 1.06,
    restAngle: 14,
    dimensions: {
      thinking: {
        traits: ["self examination", "first principles", "adversarial questioning"],
        note: "Socrates reasoned by stripping away confident assumptions until only what withstood scrutiny remained. Instead of delivering lectures, he treated inquiry as live debugging between two minds in conversation.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socrates" },
          { label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" },
        ],
      },
      obsessions: {
        traits: ["moral clarity", "epistemic humility"],
        note: "He chased the exact definition of virtue, justice, and wisdom across Athenian marketplaces, convinced unexamined certainty caused most human harm.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" }],
      },
      quotes: {
        traits: ["epistemic humility", "clarity over comfort"],
        note: "\"The unexamined life is not worth living.\" — Delivered at his trial in Athens, choosing honest inquiry over quiet exile.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Apology_(Plato)" }],
      },
      craft: {
        traits: ["live dialectic", "oral precision"],
        note: "He authored zero books; his medium was spoken cross-examination tuned precisely to each listener's blind spot.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" }],
      },
      origins: {
        traits: ["working class grit", "wartime composure"],
        note: "Born to a stonemason and a midwife in Athens, he served bravely as a hoplite before turning civic life into a classroom.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socrates" }],
      },
      routines: {
        traits: ["walking inquiry", "minimalist living"],
        note: "He wandered Athens barefoot year-round, spending afternoons at gymnasia and stoas testing ideas with shoemakers, generals, and students alike.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socrates" }],
      },
      worldview: {
        traits: ["truth over popularity", "reasoned ethics"],
        note: "No one knowingly errs if they truly grasp what is good; confusion, not malice, is the primary root of foolish action.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" }],
      },
      habits: {
        traits: ["long pauses", "systematic questioning"],
        note: "At Potidaea he reportedly stood motionless for a full day and night lost in thought—following a thread until it resolved cleanly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Symposium_(Plato)" }],
      },
      risks: {
        traits: ["defied orthodoxy", "refused compromise"],
        note: "Refusing to appease Athens's court by begging or writing a crowd-pleasing defense cost him his life—and immortalized intellectual integrity.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Trial_of_Socrates" }],
      },
      quirks: {
        traits: ["barefoot minimalism", "inner daimonion"],
        note: "Claimed an inner warning sign stopped him whenever he was about to speak recklessly, while dressing the same in summer and winter.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" }],
      },
      collaboration: {
        traits: ["fearless candor", "mentored successors"],
        note: "Through patient confrontation he shaped Plato, Xenophon, and the philosophical tradition that taught the West how to argue cleanly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socrates" }],
      },
      knowledge: {
        traits: ["ethics & dialectic", "human psychology"],
        note: "Cross-examined generals, poets, and craftsmen until he exposed how rarely expertise transfers from craft mastery to wisdom about living.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" }],
      },
      principles: {
        traits: ["integrity under pressure", "question everything"],
        note: "Refused to betray civic justice or bribe jailers to escape hemlock, keeping philosophy identical with life conduct.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socrates" }],
      },
      mentors: {
        traits: ["learned from everyone", "philosophical lineage"],
        note: "Studied natural philosophy under Archelaus before turning away from cosmology toward human ethical accountability.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/socrates/" }],
      },
      curiosity: {
        traits: ["ordinary trades", "music late in life"],
        note: "Reportedly picked up the lyre in old age so he wouldn't die ignorant of harmony.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socrates" }],
      },
      legacy: {
        traits: ["invented method", "foundation of western thought"],
        note: "Invented the Socratic method—still the gold standard for adversarial testing in law, engineering, and scientific alignment.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Socratic_method" }],
      },
    },
  },
  {
    id: "plato",
    name: "Plato",
    dates: "c. 428–348 BCE",
    role: "Philosopher & Founder of the Academy",
    category: "ancient",
    portrait: "/images/minds/plato.jpg",
    sprite: "/images/shape-nodes/n06.png",
    wingTone: "#6d5876",
    sizeScale: 1.02,
    restAngle: -16,
    dimensions: {
      thinking: {
        traits: ["mathematical structure", "first principles", "visual thinking"],
        note: "Plato looked past shifting sensory appearances toward stable underlying forms and geometric invariants. Long before latent spaces existed, he proposed that particulars participate in abstract ideal structures.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" },
          { label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/plato/" },
        ],
      },
      obsessions: {
        traits: ["abstract forms", "just governance"],
        note: "Obsessed with what stays invariant when appearances decay—applying geometry's eternal rigor to politics, knowledge, and the soul.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/plato/" }],
      },
      quotes: {
        traits: ["mathematical rigor", "long-horizon vision"],
        note: "\"Let no one ignorant of geometry enter here.\" — Attributed to the threshold of his Athenian Academy.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Platonic_Academy" }],
      },
      craft: {
        traits: ["literary dialogues", "philosophical theater"],
        note: "Instead of dry treatises, he preserved thought inside dramatic conversations where ideas collide with human ego and character.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" }],
      },
      origins: {
        traits: ["early pivot", "mentor shock"],
        note: "Abandoned political ambition as a young Athenian aristocrat after watching democracy execute his teacher Socrates.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" }],
      },
      routines: {
        traits: ["structured academy", "walking dialogue"],
        note: "Built the Academy just outside Athens as an enduring community of shared research groves, lectures, and mathematical disputation.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Platonic_Academy" }],
      },
      worldview: {
        traits: ["underlying structure", "reasoned ethics"],
        note: "Sensory world is a noisy projection of deeper rational laws; genuine education turns the eye from shadows toward light.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Allegory_of_the_cave" }],
      },
      habits: {
        traits: ["endless revision", "careful prose"],
        note: "Ancient biographers noted he rewrote the opening sentence of The Republic multiple times chasing effortless cadence.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" }],
      },
      risks: {
        traits: ["institutional pioneer", "defied orthodoxy"],
        note: "Traveled thrice to Syracuse hoping to mentor a tyrant into a philosopher-ruler, nearly getting enslaved for his stubbornness.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" }],
      },
      quirks: {
        traits: ["burned early plays", "playful nicknames"],
        note: "Supposedly burned his tragic plays upon meeting Socrates, and wrote under a wrestling nickname meaning 'broad'.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" }],
      },
      collaboration: {
        traits: ["built research lab", "mentored successors"],
        note: "Hosted Eudoxus, Speusippus, and Aristotle inside the Academy—turning solo philosophy into Europe's first permanent research institute.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Platonic_Academy" }],
      },
      knowledge: {
        traits: ["pure mathematics", "political theory"],
        note: "Treated geometry as mandatory mental scaffolding before attempting ethics, governance, or metaphysics.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/plato/" }],
      },
      principles: {
        traits: ["first principles truth", "steward institutions"],
        note: "Built the Academy to endure beyond any individual teacher rather than hoarding secrets inside a private clique.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Platonic_Academy" }],
      },
      mentors: {
        traits: ["student of socrates", "pythagorean math"],
        note: "Synthesized Socrates's moral interrogation with Pythagorean mathematics learned in southern Italy.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/plato/" }],
      },
      curiosity: {
        traits: ["myth & allegory", "astronomy"],
        note: "Used vivid spatial parables—caves, winged chariots, Atlantis—whenever dry formalism fell short.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Plato" }],
      },
      legacy: {
        traits: ["built institutions", "foundation of western thought"],
        note: "Created the blueprint of the modern university and framed the core questions of representation, math, and meaning.",
        sources: [{ label: "plato.stanford.edu", url: "https://plato.stanford.edu/entries/plato/" }],
      },
    },
  },
  {
    id: "alexander-the-great",
    name: "Alexander the Great",
    dates: "356–323 BCE",
    role: "King of Macedon & Strategist",
    category: "ancient",
    portrait: "/images/minds/alexander-the-great.jpg",
    sprite: "/images/shape-nodes/n02.png",
    wingTone: "#a24b34",
    sizeScale: 1.12,
    restAngle: -8,
    dimensions: {
      thinking: {
        traits: ["first principles", "velocity as weapon", "cross domain analogy"],
        note: "Tutored directly by Aristotle, Alexander fused geographic reconnaissance, logistical speed, and bold asymmetry. At the Granicus, Issus, and Gaugamela he read terrain and enemy psychology in real time rather than following rigid textbook scripts.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" },
          { label: "britannica.com", url: "https://www.britannica.com/biography/Alexander-the-Great" },
        ],
      },
      obsessions: {
        traits: ["unmapped horizons", "surpassing precedents"],
        note: "Driven by 'pothos'—an unquenchable longing to push beyond known maps, see the eastern ocean, and leave no peer unbeaten.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      quotes: {
        traits: ["extreme agency", "bias to action"],
        note: "\"There is nothing impossible to him who will try.\" — Capturing the audacity that carried forty thousand troops across three continents.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      craft: {
        traits: ["logistical mastery", "adaptive engineering"],
        note: "Constructed a kilometer-long sea causeway under fire to take island Tyre—turning engineering itself into maneuver warfare.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Siege_of_Tyre_(332_BC)" }],
      },
      origins: {
        traits: ["mentor shock", "early responsibility"],
        note: "Tamed the untamable stallion Bucephalus by noticing it feared its own shadow, then regent Macedon at sixteen.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      routines: {
        traits: ["frontline presence", "field notebooks"],
        note: "Marched with surveyors, historians, and botanists—documenting flora, harbors, and cities even mid-campaign.",
        sources: [{ label: "britannica.com", url: "https://www.britannica.com/biography/Alexander-the-Great" }],
      },
      worldview: {
        traits: ["synthesis of cultures", "unbounded scale"],
        note: "Refused provincial borders, fusing Greek philosophy, Persian administration, and Egyptian science into connected cities.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      habits: {
        traits: ["night reading", "high tempo execution"],
        note: "Kept an annotated copy of Homer's Iliad and a dagger beside his pillow throughout campaigns across Asia.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      risks: {
        traits: ["burned boats", "contrarian speed"],
        note: "Disbanded his outnumbered navy rather than fight at sea, forcing victory by capturing Persia's Mediterranean ports from land.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      quirks: {
        traits: ["cut gordian knot", "theatrical flair"],
        note: "Faced with the impossibly tangled Gordian Knot, he bypassed ritual subtlety and sliced it cleanly or slipped the pin.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Gordian_Knot" }],
      },
      collaboration: {
        traits: ["shared hardship", "built inner circle"],
        note: "Refused water in the Gedrosian desert when his soldiers had none, earning fierce loyalty across brutal marches.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      knowledge: {
        traits: ["classical synthesis", "geography & logistics"],
        note: "Absorbed zoology, medicine, Homer, and civic politics from Aristotle before commanding armies across unfamiliar deserts.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      principles: {
        traits: ["lead from front", "speed over hesitation"],
        note: "Crossed rivers first beside ordinary soldiers rather than directing campaigns safely behind baggage lines.",
        sources: [{ label: "britannica.com", url: "https://www.britannica.com/biography/Alexander-the-Great" }],
      },
      mentors: {
        traits: ["taught by aristotle", "rivalry with history"],
        note: "Trained three years under Aristotle at Mieza while keeping Achilles and Cyrus the Great as personal benchmarks.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      curiosity: {
        traits: ["natural history", "divergent cultures"],
        note: "Sent rare Indian plants, animals, and coastal charts back to Athens for scientific cataloging during campaigns.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alexander_the_Great" }],
      },
      legacy: {
        traits: ["connected civilizations", "unbounded scale"],
        note: "Alexandria's Library and Hellenistic trade routes preserved Greek geometry, Indian astronomy, and Mediterranean scholarship for centuries.",
        sources: [{ label: "britannica.com", url: "https://www.britannica.com/biography/Alexander-the-Great" }],
      },
    },
  },
  {
    id: "alan-turing",
    name: "Alan Turing",
    dates: "1912–1954",
    role: "Mathematician / Father of AI",
    category: "ai-pioneer",
    portrait: "/images/minds/alan-turing.jpg",
    sprite: "/images/shape-nodes/n05.png",
    wingTone: "#3f6f6a",
    sizeScale: 1.24,
    restAngle: -10,
    dimensions: {
      thinking: {
        traits: ["first principles", "thought experiments", "symbolic encoding", "obsessive iteration"],
        note: "Turing stripped intelligence and computation down to tape, discrete symbols, and finite state transitions. In 1950 he bypassed metaphysical arguments over 'consciousness' with a crisp behavioral test that still frames AI evaluation today.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" },
          { label: "academic.oup.com", url: "https://doi.org/10.1093/mind/LIX.236.433" },
        ],
      },
      obsessions: {
        traits: ["machine intelligence", "biological patterns"],
        note: "Moved effortlessly from breaking Enigma ciphers to asking whether silicon could learn from childhood like a brain—and why leopard spots form mathematically.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      quotes: {
        traits: ["long-horizon vision", "epistemic humility"],
        note: "\"We can only see a short distance ahead, but we can see plenty there that needs to be done.\" — Computing Machinery and Intelligence (1950).",
        sources: [{ label: "academic.oup.com", url: "https://doi.org/10.1093/mind/LIX.236.433" }],
      },
      craft: {
        traits: ["hardware + theory", "systematic experiment"],
        note: "Never stayed abstract for long: he soldered relays at Bletchley Park, designed the ACE stored-program computer, and wrote chess routines on paper.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Automatic_Computing_Engine" }],
      },
      origins: {
        traits: ["outsider curiosity", "early chemistry"],
        note: "Taught himself relativity and calculus ahead of school syllabi, inspired by botanical illustrations and his friend Christopher Morcom.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      routines: {
        traits: ["long-distance running", "solitary focus"],
        note: "Ran marathon distances between Bletchley and London meetings at near-Olympic pace to clear mental queues.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      worldview: {
        traits: ["substrate independence", "scientific optimism"],
        note: "Predicted before a single transistor was commercialized that by 2000, speaking of 'thinking machines' wouldn't provoke contradiction.",
        sources: [{ label: "academic.oup.com", url: "https://doi.org/10.1093/mind/LIX.236.433" }],
      },
      habits: {
        traits: ["notebooks", "endurance movement"],
        note: "Worked out morphogenesis differential equations manually long before fast plots existed, verifying pattern equations by hand.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      risks: {
        traits: ["contrarian bet", "institutional pioneer"],
        note: "Argued for training 'child-machines' with reward and punishment in 1950—six decades before reinforcement learning scaled.",
        sources: [{ label: "academic.oup.com", url: "https://doi.org/10.1093/mind/LIX.236.433" }],
      },
      quirks: {
        traits: ["chained mug to radiator", "gas mask cycling"],
        note: "Cycled through pollen season wearing a WWII gas mask and chained his Bletchley tea mug to a radiator so colleagues wouldn't borrow it.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      collaboration: {
        traits: ["brilliant solo bursts", "interdisciplinary work"],
        note: "Teamed tightly with Hut 8 cryptanalysts and co-signed the urgent Churchill letter that finally unlocked Bombe funding.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      knowledge: {
        traits: ["pure mathematics", "cryptanalysis & hardware"],
        note: "Moved fluently between Gödelian foundations, relay wiring, Bayesian statistics, and biological reaction-diffusion.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      principles: {
        traits: ["first principles truth", "rigorous empirical proof"],
        note: "Dismissed hand-wavy authority unless backed by either an airtight machine diagram or working numbers.",
        sources: [{ label: "academic.oup.com", url: "https://academic.oup.com/mind/article/LIX/236/433/986238" }],
      },
      mentors: {
        traits: ["alonzo church lineage", "independent genius"],
        note: "Discovered decidability independently, then went to Princeton to work alongside Alonzo Church and von Neumann.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
      curiosity: {
        traits: ["morphogenesis", "violin & running"],
        note: "Spent his final years solving how chemicals self-organize into stripes and daisy spirals in living embryos.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/The_Chemical_Basis_of_Morphogenesis" }],
      },
      legacy: {
        traits: ["invented field", "civilizational shift"],
        note: "Defined universal computation, helped shorten World War II, and seeded artificial intelligence, computer chess, and computational biology.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Alan_Turing" }],
      },
    },
  },
  {
    id: "claude-shannon",
    name: "Claude Shannon",
    dates: "1916–2001",
    role: "Father of Information Theory",
    category: "ai-pioneer",
    portrait: "/images/minds/claude-shannon.jpg",
    sprite: "/images/shape-nodes/n03.png",
    wingTone: "#4f6b84",
    sizeScale: 1.08,
    restAngle: 12,
    dimensions: {
      thinking: {
        traits: ["symbolic encoding", "first principles", "mathematical structure", "cross domain analogy"],
        note: "At twenty-one, Shannon realized 19th-century Boolean algebra mapped cleanly onto electrical switches—creating digital circuit design overnight. In 1948 he stripped communication down to pure bits and entropy, giving every compression algorithm and cross-entropy loss function its math.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" },
          { label: "ieeexplore.ieee.org", url: "https://ieeexplore.ieee.org/document/6773024" },
        ],
      },
      obsessions: {
        traits: ["limits of signal", "playful machines"],
        note: "Alternated between founding information theory and building mechanical juggling clowns, chess engines, and maze-solving robotic mice.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Theseus_(robot)" }],
      },
      quotes: {
        traits: ["curious play", "long-horizon vision"],
        note: "\"I visualize a time when we will be to robots what dogs are to humans, and I'm rooting for the machines.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      craft: {
        traits: ["playful prototypes", "minimal elegance"],
        note: "Built Theseus—a copper-whiskered mouse using telephone relays to learn maze memory in 1950—turning abstract cybernetics into physical proof.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Theseus_(robot)" }],
      },
      origins: {
        traits: ["tinkering childhood", "outsider curiosity"],
        note: "Grew up in Gaylord, Michigan building barbed-wire telegraphs to friends' houses and inspired by distant cousin Thomas Edison.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      routines: {
        traits: ["protected solitude", "playful hobbies"],
        note: "Spent evenings in his basement 'toy room' machining brass unicycles and flame-throwing trumpets alongside theoretical proofs.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      worldview: {
        traits: ["noise is conquerable", "mathematical optimism"],
        note: "Showed mathematically that error-free communication over noisy channels is always possible up to channel capacity.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Shannon%E2%80%93Hartley_theorem" }],
      },
      habits: {
        traits: ["notebooks", "tinkering by hand"],
        note: "Kept 'creative thinking' lectures advising students to shrink hard problems down to tiny toy cases until they crack.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      risks: {
        traits: ["contrarian bet", "built without hype"],
        note: "Sat calmly on his revolutionary channel-capacity insight at Bell Labs for years until every equation felt airtight.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      quirks: {
        traits: ["juggled down hallways", "mechanical oddities"],
        note: "Unicycled through Bell Labs corridors while juggling balls and built a 'useless machine' whose sole function was shutting itself off.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      collaboration: {
        traits: ["generous mentor", "quiet presence"],
        note: "Avoided spotlight and crowded committees yet mentored generations of MIT engineers—and partnered with Ed Thorp on wearable blackjack computers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      knowledge: {
        traits: ["pure mathematics", "Boolean circuits & physics"],
        note: "United symbolic logic, differential equations, and electrical hardware before either computing or telecom had common terminology.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      principles: {
        traits: ["strip to essentials", "joyful playfulness"],
        note: "Believed the cleanest breakthroughs start by throwing away unessential details until a toy version shines.",
        sources: [{ label: "ieeexplore.ieee.org", url: "https://ieeexplore.ieee.org/document/6773024" }],
      },
      mentors: {
        traits: ["vannevar bush lab", "bell labs peers"],
        note: "Operated the Differential Analyzer for Vannevar Bush at MIT before trading ideas at Bell Labs alongside Nyquist and Hartley.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      curiosity: {
        traits: ["juggling robotics", "stock market math"],
        note: "Formulated optimal betting math with Ed Thorp and invented mechanical juggling rigs purely out of delight.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
      legacy: {
        traits: ["invented field", "civilizational shift"],
        note: "Every fiber-optic packet, JPEG, zip file, and LLM cross-entropy training objective rests directly on Shannon's 1948 mathematics.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Claude_Shannon" }],
      },
    },
  },
  {
    id: "john-von-neumann",
    name: "John von Neumann",
    dates: "1903–1957",
    role: "Mathematician & Computer Architect",
    category: "ai-pioneer",
    portrait: "/images/minds/john-von-neumann.jpg",
    sprite: "/images/shape-nodes/n04.png",
    wingTone: "#8a7a30",
    sizeScale: 1.06,
    restAngle: -18,
    dimensions: {
      thinking: {
        traits: ["mathematical structure", "first principles", "symbolic encoding"],
        note: "Von Neumann possessed uncanny formal speed: he saw quantum mechanics, game theory, economics, and stored-program computers as variations of formal axiom systems.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      obsessions: {
        traits: ["self-reproduction", "universal architecture"],
        note: "Late in life he spent every waking hour formalizing cellular automata—asking mathematically how machines could replicate and grow complexity.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Von_Neumann_universal_constructor" }],
      },
      quotes: {
        traits: ["epistemic humility", "mathematical precision"],
        note: "\"In mathematics you don't understand things. You just get used to them.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      craft: {
        traits: ["blueprint precision", "architecture first"],
        note: "Drafted the EDVAC First Draft report uniting code and data in shared memory—the architecture still inside every modern CPU and GPU.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Von_Neumann_architecture" }],
      },
      origins: {
        traits: ["prodigy memory", "polyglot youth"],
        note: "Could recite columns of phone books at six and joke with his father in Ancient Greek in Budapest before mastering graduate math in teens.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      routines: {
        traits: ["early dawn sprints", "party-to-proof"],
        note: "Frequently slipped away from Princeton dinner parties he hosted just to scribble equations until morning.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      worldview: {
        traits: ["formal precision", "historical realism"],
        note: "Believed technology accelerates toward 'an essential singularity' beyond which human affairs cannot continue unchanged.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Technological_singularity" }],
      },
      habits: {
        traits: ["mental calculation", "encyclopedic recall"],
        note: "Goldstine recalled him solving hydrodynamical approximations in his head faster than room-sized punch-card calculators.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      risks: {
        traits: ["early compute bet", "interdisciplinary leap"],
        note: "Pushed the IAS to build a physical computer in 1945 when pure mathematicians dismissed engineering as beneath abstract theory.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/IAS_machine" }],
      },
      quirks: {
        traits: ["three-piece suit everywhere", "terrible driver"],
        note: "Insisted on riding mules down the Grand Canyon in a formal three-piece suit and famously wrecked cars while reading books at the wheel.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      collaboration: {
        traits: ["bridge across fields", "generous catalyst"],
        note: "Partnered with Morgenstern on game theory, Ulam on Monte Carlo simulation, and Stanislaw engineers on the Manhattan and IAS builds.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      knowledge: {
        traits: ["pure mathematics", "quantum physics & architecture"],
        note: "Contributed founding axioms across functional analysis, operator algebras, quantum theory, nuclear hydrodynamics, economics, and CPU design.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      principles: {
        traits: ["formal exactness", "clarity under pressure"],
        note: "Reduced chaotic physical problems down to tight discrete numerical methods computers could grind rapidly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Von_Neumann_architecture" }],
      },
      mentors: {
        traits: ["david hilbert school", "budapest gymnasium"],
        note: "Trained directly alongside David Hilbert in Göttingen before shaping Princeton's Institute for Advanced Study alongside Einstein.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      curiosity: {
        traits: ["self-replication", "weather modeling"],
        note: "Organized the first computerized numerical weather forecasts on ENIAC in 1950.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
      legacy: {
        traits: ["invented architecture", "civilizational shift"],
        note: "Stored-program architecture, game theory, Monte Carlo sampling, and cellular automata still run modern computing and AI.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_von_Neumann" }],
      },
    },
  },
  {
    id: "john-mccarthy",
    name: "John McCarthy",
    dates: "1927–2011",
    role: "Coined 'Artificial Intelligence' & LISP",
    category: "ai-pioneer",
    portrait: "/images/minds/john-mccarthy.jpg",
    sprite: "/images/shape-nodes/n07.png",
    wingTone: "#556f3f",
    sizeScale: 0.96,
    restAngle: 20,
    dimensions: {
      thinking: {
        traits: ["symbolic encoding", "mathematical structure", "first principles"],
        note: "McCarthy believed human-level common sense could be captured cleanly in formal mathematical logic and lambda-like symbolic trees.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      obsessions: {
        traits: ["machine intelligence", "formal commonsense"],
        note: "Focused fifty years on the 'Advice Taker' dream: software able to infer obvious world facts without hard-coding every branch.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/mccarthy_0239596.cfm" }],
      },
      quotes: {
        traits: ["clarity over comfort", "contrarian realism"],
        note: "\"As soon as it works, no one calls it AI anymore.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      craft: {
        traits: ["minimal elegance", "invented tooling"],
        note: "Created LISP from a half-page mathematical evaluator—giving programmers recursion, garbage collection, and code-as-data.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Lisp_(programming_language)" }],
      },
      origins: {
        traits: ["prodigy self-study", "immigrant grit"],
        note: "Read Caltech undergraduate math textbooks while sickly as a Los Angeles teenager, bypassing introductory courses entirely on arrival.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      routines: {
        traits: ["late night coding", "structured labs"],
        note: "Turned Stanford AI Lab (SAIL) into an open, counter-cultural night haven for robotics, time-sharing, and early vision experiments.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Stanford_Artificial_Intelligence_Laboratory" }],
      },
      worldview: {
        traits: ["scientific optimism", "abundant future"],
        note: "Maintained a famous 'Human Progress' page defending technological abundance, cheap energy, and rational problem-solving.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      habits: {
        traits: ["direct essays", "formalization"],
        note: "Drafted short, blunt memos like the 1955 Dartmouth proposal naming 'Artificial Intelligence' to crystallize an unbuilt discipline.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Dartmouth_workshop" }],
      },
      risks: {
        traits: ["named unbuilt field", "time-sharing pioneer"],
        note: "Championed interactive time-sharing computers in the 1950s so people could talk directly to machines instead of batch punch cards.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/mccarthy_0239596.cfm" }],
      },
      quirks: {
        traits: ["brutally candid", "minimalist fashion"],
        note: "Notorious for falling asleep in dry talks, waking suddenly to ask one razor-sharp question that dismantled the speaker's premise.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      collaboration: {
        traits: ["built research lab", "cross-campus organizer"],
        note: "Organized Dartmouth 1956 with Minsky, Rochester, and Shannon—uniting ten strangers who launched an entire century of research.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Dartmouth_workshop" }],
      },
      knowledge: {
        traits: ["symbolic logic", "programming languages"],
        note: "Bridged mathematical logic, lambda calculus, and interactive operating systems into AI's founding toolkit.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/mccarthy_0239596.cfm" }],
      },
      principles: {
        traits: ["open access computing", "first principles truth"],
        note: "Argued computation should work like public utility electricity shared cleanly on demand rather than hoarded.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      mentors: {
        traits: ["john von neumann spark", "shannon & minsky"],
        note: "Got pushed toward automata and game trees after attending the 1948 Hixon Symposium where von Neumann spoke.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      curiosity: {
        traits: ["space elevators & chess", "science fiction realism"],
        note: "Computed feasibility of orbital tethers and hosted Soviet chess-engine diplomacy matches in the 1960s.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_McCarthy_(computer_scientist)" }],
      },
      legacy: {
        traits: ["invented field", "created core tools"],
        note: "Named AI, built LISP and garbage collection, pioneered time-sharing, and led Stanford's AI Lab for decades.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/mccarthy_0239596.cfm" }],
      },
    },
  },
  {
    id: "marvin-minsky",
    name: "Marvin Minsky",
    dates: "1927–2016",
    role: "Cognitive Scientist & MIT AI Co-founder",
    category: "ai-pioneer",
    portrait: "/images/minds/marvin-minsky.jpg",
    sprite: "/images/shape-nodes/n08.png",
    wingTone: "#9c7b4e",
    sizeScale: 0.94,
    restAngle: -6,
    dimensions: {
      thinking: {
        traits: ["cross domain analogy", "thought experiments", "visual thinking"],
        note: "Minsky saw intelligence not as a single magical algorithm, but as a noisy society of simple dumb agents negotiating and checking one another—remarkably prophetic of today's multi-agent systems.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      obsessions: {
        traits: ["society of agents", "how minds work"],
        note: "Built his first neural-network machine (SNARC) with 300 vacuum tubes in 1951 while chasing how brains organize messy sub-skills.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      quotes: {
        traits: ["polymath wit", "clarity over comfort"],
        note: "\"You don't understand anything until you learn it more than one way.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      craft: {
        traits: ["hardware + theory", "playful prototypes"],
        note: "Patented the confocal microscope—which still powers biological cell imaging—while simultaneously inventing MIT's first robotics arms.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Confocal_microscopy" }],
      },
      origins: {
        traits: ["art + math home", "polyglot youth"],
        note: "Raised in a New York household full of eye surgery tools, optics, and music; studied physics, math, and neurophysiology before founding AI.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/minsky_7440781.cfm" }],
      },
      routines: {
        traits: ["improvisation on piano", "night lab sessions"],
        note: "Improvised Baroque fugues at the piano at 2 a.m. in MIT's Tech Square, insisting real-time music mirrors cognitive planning.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      worldview: {
        traits: ["pluralistic intelligence", "anti-dogma"],
        note: "Warned that trying to explain consciousness with a single master trick misses the layered scaffolding evolution actually built.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Society_of_Mind" }],
      },
      habits: {
        traits: ["micro-world experiments", "optical tinkering"],
        note: "Built simplified 'block worlds' so robots could learn vision, planning, and manipulation cleanly before facing messy street chaos.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      risks: {
        traits: ["defied orthodoxy", "interdisciplinary leap"],
        note: "Co-authored Perceptrons (1969) proving single-layer nets couldn't compute XOR—a sharp critique that paused shallow nets until multi-layer backprop solved it.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Perceptrons_(book)" }],
      },
      quirks: {
        traits: ["pockets full of tools", "improvised fugues"],
        note: "Kept screwdrivers, optics lenses, and toys in his shirt pockets even at black-tie dinners, ready to disassemble gadgets on request.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      collaboration: {
        traits: ["built research lab", "mentored pioneers"],
        note: "Mentored Danny Hillis, Patrick Winston, Gerald Sussman, and Seymour Papert inside MIT's legendary Artificial Intelligence Lab.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/minsky_7440781.cfm" }],
      },
      knowledge: {
        traits: ["neuroscience & optics", "cognitive architecture"],
        note: "Combined experimental brain anatomy, LISP computation, optics mechanics, and developmental child psychology.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      principles: {
        traits: ["learn multiple ways", "anti-dogmatism"],
        note: "Warned students against getting trapped inside one sleek mathematical lens when human minds deploy dozens.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Society_of_Mind" }],
      },
      mentors: {
        traits: ["shannon & mccarthy", "mcculloch & pitts"],
        note: "Built directly on Warren McCulloch and Walter Pitts's neural logic models before advising Seymour Papert.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/minsky_7440781.cfm" }],
      },
      curiosity: {
        traits: ["baroque improvisation", "microscopes & synths"],
        note: "Co-created the Muse music synthesizer and confocal optics between AI lab sessions.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
      legacy: {
        traits: ["invented field", "built institutions"],
        note: "Co-founded MIT's AI Lab, shaped robotics and cognitive science, and articulated 'Society of Mind' multi-agent cognition.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marvin_Minsky" }],
      },
    },
  },
  {
    id: "geoffrey-hinton",
    name: "Geoffrey Hinton",
    dates: "1947–present",
    role: "Godfather of Deep Learning",
    category: "ai-pioneer",
    portrait: "/images/minds/geoffrey-hinton.jpg",
    sprite: "/images/shape-nodes/n09.png",
    wingTone: "#3f6f6a",
    sizeScale: 1.2,
    restAngle: 9,
    dimensions: {
      thinking: {
        traits: ["obsessive iteration", "cross domain analogy", "contrarian persistence"],
        note: "While symbolic AI ruled funding for thirty years, Hinton stubbornly bet that intelligence lives inside distributed vectors adjusted by simple gradient descent. Physics gave him Boltzmann intuition; neuroscience gave him patience.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" },
          { label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/2024/hinton/facts/" },
        ],
      },
      obsessions: {
        traits: ["neural representations", "backpropagation"],
        note: "Spent fifty years asking how messy populations of neurons encode structure—from 1986 backpropagation to AlexNet, Dropout, and Capsule Networks.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/2024/hinton/facts/" }],
      },
      quotes: {
        traits: ["contrarian realism", "epistemic humility"],
        note: "\"Always keep going when senior people tell you you're wasting your time—provided you actually have a working hunch.\"",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/hinton_4791679.cfm" }],
      },
      craft: {
        traits: ["empirical intuition", "clean math + code"],
        note: "Read weight histograms visually like an experimental physicist, refining small MATLAB and GPU prototypes until errors dropped cleanly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      origins: {
        traits: ["carpentry + science", "late bloomer"],
        note: "Briefly worked as a carpenter after changing majors from physics to philosophy to experimental psychology before finding AI.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      routines: {
        traits: ["standing work", "quiet morning proofs"],
        note: "Due to a severe spinal disc injury, Hinton stood or lay flat for decades—rarely sitting—using standing desks long before Silicon Valley adopted them.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      worldview: {
        traits: ["epistemic honesty", "safety urgency"],
        note: "Once mocked AI doomers until frontier models began learning faster than brains; left Google in 2023 so he could warn humanity freely.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      habits: {
        traits: ["small team sprints", "direct mentoring"],
        note: "Worked intensely shoulder-to-shoulder with two or three grad students rather than running bloated 50-person labs.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/hinton_4791679.cfm" }],
      },
      risks: {
        traits: ["contrarian bet", "defied orthodoxy"],
        note: "Persisted on neural networks throughout two brutal AI winters when conferences rejected connectionist papers on sight.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/2024/hinton/facts/" }],
      },
      quirks: {
        traits: ["rarely sits", "dry British humor"],
        note: "Didn't sit down for almost twenty years because of back pain, delivering Turing lectures upright with dry British self-deprecation.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      collaboration: {
        traits: ["mentored pioneers", "shared breakthroughs"],
        note: "Trained Alex Krizhevsky and Ilya Sutskever on ImageNet 2012—the Toronto triangle that flipped the entire AI industry overnight.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/AlexNet" }],
      },
      knowledge: {
        traits: ["neuroscience & physics", "statistical learning"],
        note: "Imported statistical mechanics energy landscapes directly into neural network optimization and representation theory.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/2024/hinton/facts/" }],
      },
      principles: {
        traits: ["trust working hunches", "stay close to experiments"],
        note: "Refused to outsource coding intuition entirely to managers—staying close to small working prototypes.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/hinton_4791679.cfm" }],
      },
      mentors: {
        traits: ["david rumelhart ally", "george boole lineage"],
        note: "Descended from George Boole and partnered with David Rumelhart to ignite 1986 backpropagation.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      curiosity: {
        traits: ["biological plausibility", "psychology & carpentry"],
        note: "Still puzzles over how real cortical synapses might adjust without global backward error passes (Forward-Forward algorithm).",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Geoffrey_Hinton" }],
      },
      legacy: {
        traits: ["deep learning revolution", "nobel + turing"],
        note: "Co-won both the Turing Award (2018) and the Nobel Prize in Physics (2024) for laying the foundation of modern neural networks.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/2024/hinton/facts/" }],
      },
    },
  },
  {
    id: "yann-lecun",
    name: "Yann LeCun",
    dates: "1960–present",
    role: "CNNs, Self-Supervised Learning & JEPA",
    category: "ai-pioneer",
    portrait: "/images/minds/yann-lecun.jpg",
    sprite: "/images/shape-nodes/n10.png",
    wingTone: "#4f6b84",
    sizeScale: 1.12,
    restAngle: -14,
    dimensions: {
      thinking: {
        traits: ["visual thinking", "obsessive iteration", "first principles"],
        note: "Inspired by cat visual-cortex experiments, LeCun gave neural networks spatial weight sharing and hierarchical convolutions—and now argues true intelligence predicts abstract representations (JEPA), not noisy raw pixels.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" },
          { label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/lecun_6017366.cfm" },
        ],
      },
      obsessions: {
        traits: ["world models", "neural representations"],
        note: "Refuses to treat autocomplete next-token text as the summit of intelligence; relentlessly pushes Objective-Driven / JEPA world models.",
        sources: [{ label: "openreview.net", url: "https://openreview.net/forum?id=BZ5a1r-kVsf" }],
      },
      quotes: {
        traits: ["contrarian realism", "bias to action"],
        note: "\"A baby learns more physics in nine months of watching objects fall than an LLM gets from reading the entire internet.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      craft: {
        traits: ["real-world deployment", "hardware + theory"],
        note: "His 1990s LeNet-5 Bell Labs system read roughly 10% of all checks in the United States years before the phrase 'deep learning' caught on.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/lecun_6017366.cfm" }],
      },
      origins: {
        traits: ["tinkering childhood", "outsider curiosity"],
        note: "Raised near Paris by an aerospace engineer father; devoured philosophy debates over free will and perception before writing neural net C code in grad school.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      routines: {
        traits: ["open-source advocacy", "public debate"],
        note: "Balances running fundamental AI labs at NYU and Meta with daily open-science debates defending transparent weights.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      worldview: {
        traits: ["open-weights advocate", "scientific optimism"],
        note: "Argues frontier AI platforms must stay open like Linux rather than gated inside two proprietary monopolies.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      habits: {
        traits: ["hands-on software", "systematic experiment"],
        note: "Co-created the Lush and Torch ecosystems—understanding that open developer libraries spread architectures faster than papers alone.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      risks: {
        traits: ["defied orthodoxy", "contrarian bet"],
        note: "When top vision conferences outright rejected neural network papers in the 2000s, he co-organized secret workshops—the root of ICLR.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/lecun_6017366.cfm" }],
      },
      quirks: {
        traits: ["luthier / folk instruments", "fearless online sparring"],
        note: "Plays traditional wind/string instruments and restores vintage hardware while cheerfully debating peers on X.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      collaboration: {
        traits: ["co-founded conferences", "cross-campus organizer"],
        note: "With Yoshua Bengio, founded ICLR and broke closed academic gatekeeping by adopting open peer review (OpenReview).",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/International_Conference_on_Learning_Representations" }],
      },
      knowledge: {
        traits: ["visual neuroscience", "signal & image math"],
        note: "Turned Hubel & Wiesel visual receptive fields into trainable convolutional kernels for practical document and scene reading.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/lecun_6017366.cfm" }],
      },
      principles: {
        traits: ["open-source commons", "ship real deployments"],
        note: "Insists algorithms only prove their worth when running cheaply on physical messy inputs in production.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      mentors: {
        traits: ["geoffrey hinton postdoc", "bell labs engineers"],
        note: "Spent pivotal postdoc years with Hinton in Toronto before joining Larry Jackel's Bell Labs adaptive systems group.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/lecun_6017366.cfm" }],
      },
      curiosity: {
        traits: ["robotic drones & luthiery", "folk wind instruments"],
        note: "Hand-crafts and collects esoteric European woodwinds while funding autonomous embodied robotics.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yann_LeCun" }],
      },
      legacy: {
        traits: ["deep learning revolution", "open-source AI"],
        note: "Convolutional networks, MNIST benchmarks, open weights (Llama/PyTorch lineage), and Joint-Embedding Predictive Architectures.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/lecun_6017366.cfm" }],
      },
    },
  },
  {
    id: "yoshua-bengio",
    name: "Yoshua Bengio",
    dates: "1964–present",
    role: "Deep Learning & AI Safety Pioneer",
    category: "ai-pioneer",
    portrait: "/images/minds/yoshua-bengio.jpg",
    sprite: "/images/shape-nodes/n11.png",
    wingTone: "#6f7f4e",
    sizeScale: 1.06,
    restAngle: 16,
    dimensions: {
      thinking: {
        traits: ["self examination", "mathematical structure", "contrarian persistence"],
        note: "Bengio united neural language models, early attention mechanisms (Bahdanau-Cho-Bengio), and compositional reasoning—and then turned the same rigor toward scientific safeguards.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" },
          { label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/bengio_3406375.cfm" },
        ],
      },
      obsessions: {
        traits: ["neural representations", "safe alignment"],
        note: "Pioneered neural probabilistic language modeling in 2003 before pivoting his later focus toward non-agentic, mathematically verifiable AI safety.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      quotes: {
        traits: ["epistemic humility", "clarity over comfort"],
        note: "\"Scientists cannot stay neutral observers once a technology reshapes human agency.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      craft: {
        traits: ["clean math + code", "empirical intuition"],
        note: "Led Montreal's Mila team building Theano—the foundational symbolic-differentiation Python engine that preceded TensorFlow and PyTorch.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Theano_(software)" }],
      },
      origins: {
        traits: ["late bloomer", "polyglot youth"],
        note: "Born in Paris, grew up in Montreal reading science fiction while developing lifelong taste for open cooperative inquiry.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      routines: {
        traits: ["academic stewardship", "quiet morning proofs"],
        note: "Chose public university leadership at Mila over billion-dollar industry exclusivity so graduate students could publish openly.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/bengio_3406375.cfm" }],
      },
      worldview: {
        traits: ["epistemic honesty", "safety urgency"],
        note: "Refuses to let commercial speed outrun democratic governance when models cross autonomous agency thresholds.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      habits: {
        traits: ["long-view synthesis", "direct mentoring"],
        note: "Co-authored the canonical 'Deep Learning' textbook with Ian Goodfellow and Aaron Courville, giving millions of students a clean entry.",
        sources: [{ label: "deeplearningbook.org", url: "https://www.deeplearningbook.org/" }],
      },
      risks: {
        traits: ["contrarian bet", "built without hype"],
        note: "Co-pioneered machine translation attention in 2014 (preceding Transformers) and risked reputation signing global AI pause/governance warnings.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1409.0473" }],
      },
      quirks: {
        traits: ["soft-spoken urgency", "public academic stance"],
        note: "Maintains one of the highest citation counts in computer science history while working primarily out of an unpretentious Montreal institute.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      collaboration: {
        traits: ["built research lab", "mentored pioneers"],
        note: "Built Mila into one of the world's largest academic deep learning hubs, mentoring dozens of modern AI leaders.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Mila_(research_institute)" }],
      },
      knowledge: {
        traits: ["probability & NLP", "symbolic learning"],
        note: "Bridged statistical n-grams into continuous distributed word vectors and soft neural alignment.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/bengio_3406375.cfm" }],
      },
      principles: {
        traits: ["public science first", "human safety priority"],
        note: "Places democratic safety oversight ahead of secretive commercial acceleration.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      mentors: {
        traits: ["bell labs & hinton circle", "academic brotherhood"],
        note: "Shared Montreal summer research fellowships with Yann LeCun and Geoffrey Hinton during CIFAR's lonely connectionist years.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      curiosity: {
        traits: ["conscious attention", "scientific governance"],
        note: "Studies cognitive workspace theories of human consciousness to test safer System-2 AI reasoning.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Yoshua_Bengio" }],
      },
      legacy: {
        traits: ["deep learning revolution", "nobel + turing"],
        note: "Shared the 2018 Turing Award and helped invent neural language modeling, Theano, GANs/attention roots, and international AI safety reports.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/bengio_3406375.cfm" }],
      },
    },
  },
  {
    id: "jurgen-schmidhuber",
    name: "Jürgen Schmidhuber",
    dates: "1963–present",
    role: "Co-creator of LSTM & Meta-Learning",
    category: "ai-pioneer",
    portrait: "/images/minds/jurgen-schmidhuber.jpg",
    sprite: "/images/shape-nodes/n12.png",
    wingTone: "#6d5876",
    sizeScale: 0.94,
    restAngle: -20,
    dimensions: {
      thinking: {
        traits: ["contrarian persistence", "mathematical structure", "symbolic encoding"],
        note: "Decades before sequence modeling hit phones, Schmidhuber tackled vanishing gradients head-on with Sepp Hochreiter—inventing LSTM gates and fast-weight programmers closely tied to linear attention.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      obsessions: {
        traits: ["backpropagation", "self-improving AI"],
        note: "Started his 1987 diploma thesis aiming to build a Gödel machine—a mathematical agent able to inspect and rewrite its own learning algorithm.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      quotes: {
        traits: ["long-horizon vision", "contrarian realism"],
        note: "\"AI is not just another product; it is the next stage of evolution compressing history.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      craft: {
        traits: ["clean math + code", "empirical intuition"],
        note: "Designed gated recurrence (1997 LSTM) alongside intrinsic curiosity objectives and adversarial predictors well ahead of broad adoption.",
        sources: [{ label: "direct.mit.edu", url: "https://doi.org/10.1162/neco.1997.9.8.1735" }],
      },
      origins: {
        traits: ["early responsibility", "outsider curiosity"],
        note: "Set a childhood mission in Munich to make himself obsolete by creating an entity smarter than himself so he could retire and think.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      routines: {
        traits: ["swiss alpine focus", "archive precision"],
        note: "Directed IDSIA in Lugano inside the Swiss Alps, publishing densely cited histories linking 1960s–90s math to modern deep nets.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/IDSIA" }],
      },
      worldview: {
        traits: ["historical continuity", "unbounded scale"],
        note: "Views scientific progress as a single compressed trajectory connecting Leibniz and Gauss directly to self-organizing neural networks.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      habits: {
        traits: ["exhaustive attribution", "long-view synthesis"],
        note: "Keeps meticulous chronological timelines tracing neural algorithms back to early pioneers like Alexey Ivakhnenko and Seppo Linnainmaa.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      risks: {
        traits: ["contrarian bet", "defied orthodoxy"],
        note: "Kept pushing recurrent deep networks in the late 1990s when SVMs dominated peer review.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      quirks: {
        traits: ["citation crusader", "bavarian hat"],
        note: "Famous at NeurIPS for polite, relentless reminders citing earlier forgotten papers whenever new architectures rediscovered old math.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      collaboration: {
        traits: ["mentored pioneers", "small focused lab"],
        note: "Partnered with Sepp Hochreiter on LSTM and Dan Cireșan on early GPU convolutional image breakthroughs at IDSIA.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Long_short-term_memory" }],
      },
      knowledge: {
        traits: ["information compression", "recurrent math"],
        note: "Formulates art, humor, and scientific discovery cleanly as sudden gains in data compression.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      principles: {
        traits: ["credit earlier work", "mathematical universality"],
        note: "Defends historical rigor obsessively, insisting scientific truth belongs to honest citation timelines.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      mentors: {
        traits: ["godel & kolmogorov lineage", "sepp hochreiter alliance"],
        note: "Modeled his vision directly on Kurt Gödel's self-reference and paired with Sepp Hochreiter to invent LSTM.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Long_short-term_memory" }],
      },
      curiosity: {
        traits: ["algorithmic beauty", "intrinsic curiosity"],
        note: "Formulated equations teaching artificial robots to seek unexpected patterns out of pure curiosity rather than food rewards.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/J%C3%BCrgen_Schmidhuber" }],
      },
      legacy: {
        traits: ["deep learning revolution", "sequence architecture"],
        note: "LSTMs powered speech recognition, translation, and handwriting across billions of phones for an entire decade before Transformers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Long_short-term_memory" }],
      },
    },
  },
  {
    id: "richard-sutton",
    name: "Richard S. Sutton",
    dates: "1958–present",
    role: "Father of Reinforcement Learning",
    category: "ai-pioneer",
    portrait: "/images/minds/richard-sutton.jpg",
    sprite: "/images/shape-nodes/n13.png",
    wingTone: "#b0813a",
    sizeScale: 1.04,
    restAngle: 8,
    dimensions: {
      thinking: {
        traits: ["first principles", "scaling laws & simplicity", "contrarian persistence"],
        note: "Sutton condensed seventy years of AI research into 'The Bitter Lesson': clever human hand-crafted heuristics always lose in the long run to general methods that leverage search and learning over vast compute.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" },
          { label: "incompleteideas.net", url: "http://www.incompleteideas.net/IncIdeas/BitterLesson.html" },
        ],
      },
      obsessions: {
        traits: ["reward + agency", "world models"],
        note: "Committed his career to temporal-difference learning—asking how an agent learns continuously straight from interaction with zero human supervision.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Temporal_difference_learning" }],
      },
      quotes: {
        traits: ["contrarian realism", "clarity over comfort"],
        note: "\"The biggest lesson that can be read from 70 years of AI research is that general methods that leverage computation are ultimately the most effective.\"",
        sources: [{ label: "incompleteideas.net", url: "http://www.incompleteideas.net/IncIdeas/BitterLesson.html" }],
      },
      craft: {
        traits: ["minimal elegance", "clean math + code"],
        note: "Co-wrote the bible of Reinforcement Learning with Andrew Barto—stripping complex agency down to states, actions, rewards, and value functions.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" }],
      },
      origins: {
        traits: ["psychology + computing", "outsider curiosity"],
        note: "Studied psychology at Stanford first, captivated by Pavlovian conditioning theories before translating animal learning into temporal-difference math.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" }],
      },
      routines: {
        traits: ["quiet morning proofs", "north-country calm"],
        note: "Moved away from coastal hype to Edmonton, Alberta so he could focus deeply on fundamental lifelong learning.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" }],
      },
      worldview: {
        traits: ["substrate independence", "mathematical optimism"],
        note: "Believes goal-directed learning ('Reward Is Enough') can eventually account for perception, language, social intelligence, and planning.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" }],
      },
      habits: {
        traits: ["clear short essays", "long-view synthesis"],
        note: "Writes crisp, plain-spoken essays like 'The Bitter Lesson' and 'The Alberta Plan' that shift entire research labs overnight.",
        sources: [{ label: "incompleteideas.net", url: "http://www.incompleteideas.net/IncIdeas/BitterLesson.html" }],
      },
      risks: {
        traits: ["contrarian bet", "built without hype"],
        note: "Rejected supervised imitation alone when RL looked too noisy, staying loyal until AlphaGo, PPO, and reasoning models validated search + reward.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/sutton_5887996.cfm" }],
      },
      quirks: {
        traits: ["quiet bluntness", "edmonton solitude"],
        note: "Wears a relaxed ponytail and speaks with calm unhurried precision even when challenging the latest multi-billion-dollar benchmark craze.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" }],
      },
      collaboration: {
        traits: ["built research lab", "mentored pioneers"],
        note: "Co-built DeepMind's Edmonton research team and mentored David Silver (lead creator of AlphaGo) alongside Andrew Barto.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/sutton_5887996.cfm" }],
      },
      knowledge: {
        traits: ["reinforcement learning", "behavioral psychology"],
        note: "Converted Rescorla-Wagner animal learning rules into mathematical Bellman value iteration.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/sutton_5887996.cfm" }],
      },
      principles: {
        traits: ["bitter lesson clarity", "general scalable algorithms"],
        note: "Always chooses general computation methods over fragile domain heuristics.",
        sources: [{ label: "incompleteideas.net", url: "http://www.incompleteideas.net/IncIdeas/BitterLesson.html" }],
      },
      mentors: {
        traits: ["harry klopf & andrew barto", "mentored david silver"],
        note: "Took Klopf's hedonistic neuron hunch and formalized it with Andrew Barto across a 40-year partnership.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/sutton_5887996.cfm" }],
      },
      curiosity: {
        traits: ["continual learning", "cognitive science"],
        note: "Pursues agents that never stop updating weights during lifetime experience rather than freezing after training.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Richard_S._Sutton" }],
      },
      legacy: {
        traits: ["invented field", "nobel + turing"],
        note: "Winner of the 2024 Turing Award with Andrew Barto; temporal-difference RL now drives robotics, AlphaZero, and reasoning LLMs.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/sutton_5887996.cfm" }],
      },
    },
  },
  {
    id: "fei-fei-li",
    name: "Fei-Fei Li",
    dates: "1976–present",
    role: "Creator of ImageNet & Spatial Intelligence",
    category: "ai-pioneer",
    portrait: "/images/minds/fei-fei-li.jpg",
    sprite: "/images/shape-nodes/n14.png",
    wingTone: "#a86a52",
    sizeScale: 1.08,
    restAngle: -11,
    dimensions: {
      thinking: {
        traits: ["visual thinking", "direct observation", "contrarian persistence"],
        note: "When vision researchers obsessed exclusively over tweaking smarter algorithms on tiny 20-category datasets, Fei-Fei Li realized the bottleneck was raw visual experience—creating ImageNet's 14 million labeled images.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      obsessions: {
        traits: ["spatial intelligence", "machine perception"],
        note: "Asked why it took biological vision 540 million years to ignite the Cambrian explosion—and dedicated her career to helping machines see and act in 3D space.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      quotes: {
        traits: ["humanist tech", "long-horizon vision"],
        note: "\"AI has no borders, nor should its benefits—human-centered intelligence must amplify dignity, not replace people.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      craft: {
        traits: ["dataset engineering", "real-world deployment"],
        note: "Organized massive crowdsourced annotation pipelines via Amazon Mechanical Turk to make ImageNet clean enough to reveal AlexNet's 2012 leap.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/ImageNet" }],
      },
      origins: {
        traits: ["immigrant grit", "working class grit"],
        note: "Immigrated from China to New Jersey at sixteen knowing little English; cleaned houses and ran a family dry-cleaner while excelling in Princeton physics.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      routines: {
        traits: ["academic + founder bridge", "careful teaching"],
        note: "Co-created Stanford CS231n—still one of the clearest visual deep-learning courses—while building Stanford HAI and World Labs.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      worldview: {
        traits: ["human-centered AI", "scientific optimism"],
        note: "Champions 'human-centered AI': uniting engineers with ethicists, doctors, and artists before deployment hurts real lives.",
        sources: [{ label: "hai.stanford.edu", url: "https://hai.stanford.edu/" }],
      },
      habits: {
        traits: ["data-first diagnosis", "direct mentoring"],
        note: "Looks first at dataset diversity and bias whenever a model hallucinates or misclassifies edge cases.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/ImageNet" }],
      },
      risks: {
        traits: ["contrarian bet", "defied orthodoxy"],
        note: "Advisors warned spending years labeling images was academic suicide; ImageNet went on to trigger the 2012 deep-learning explosion.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/ImageNet" }],
      },
      quirks: {
        traits: ["dry-cleaner hustle", "cross-discipline curiosity"],
        note: "Still talks fondly about running a Parsippany dry cleaner during college weekends as her real-world crash course in operations.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      collaboration: {
        traits: ["co-founded institutes", "mentored pioneers"],
        note: "Co-founded AI4ALL to broaden access to computing, co-leads Stanford HAI, and launched spatial-AI startup World Labs.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      knowledge: {
        traits: ["computer vision & physics", "neuroscience & semantics"],
        note: "Fused Princeton physics problem-solving with Caltech visual neuroscience to rethink semantic scene labeling.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      principles: {
        traits: ["human-centered design", "scale data responsibly"],
        note: "Maintains technology succeeds only when it expands human capability and representation cleanly.",
        sources: [{ label: "hai.stanford.edu", url: "https://hai.stanford.edu/" }],
      },
      mentors: {
        traits: ["christof koch & pietro perona", "collaborative coalition"],
        note: "Trained under Pietro Perona and Christof Koch at Caltech before shaping the next generation at Stanford.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      curiosity: {
        traits: ["3D spatial intelligence", "eldercare robotics"],
        note: "Tested smart ambient vision sensors inside real hospital ICUs to spot preventable clinical errors.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Fei-Fei_Li" }],
      },
      legacy: {
        traits: ["deep learning revolution", "built institutions"],
        note: "ImageNet proved data scale + GPUs + neural nets work together—igniting modern computer vision and generative multimodal AI.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/ImageNet" }],
      },
    },
  },
  {
    id: "demis-hassabis",
    name: "Demis Hassabis",
    dates: "1976–present",
    role: "DeepMind Co-founder & Nobel Laureate",
    category: "ai-pioneer",
    portrait: "/images/minds/demis-hassabis.jpg",
    sprite: "/images/shape-nodes/n15.png",
    wingTone: "#3f6f6a",
    sizeScale: 1.14,
    restAngle: 7,
    dimensions: {
      thinking: {
        traits: ["cross domain analogy", "obsessive iteration", "first principles"],
        note: "Hassabis treated chess and StarCraft games not as hobbies, but as laboratory testbeds for building general scientific problem-solvers like AlphaZero and AlphaFold.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" },
          { label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/facts/" },
        ],
      },
      obsessions: {
        traits: ["solving intelligence", "accelerating science"],
        note: "Follows a crisp two-step mission since founding DeepMind in 2010: first solve intelligence, then use it to crack science's hardest bottlenecks.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/facts/" }],
      },
      quotes: {
        traits: ["long-horizon vision", "epistemic humility"],
        note: "\"If we can build general AI tools responsibly, they can act as the ultimate lens for unlocking the secrets of biology and physics.\"",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/facts/" }],
      },
      craft: {
        traits: ["systemic benchmarking", "interdisciplinary fusion"],
        note: "Paired reinforcement-learning engineers straight with structural biologists and attention researchers to predict 200M+ protein structures.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/AlphaFold" }],
      },
      origins: {
        traits: ["prodigy chess", "game studio roots"],
        note: "A chess master at thirteen who co-designed the hit simulation game Theme Park at seventeen before earning a neuroscience PhD at UCL.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      routines: {
        traits: ["night creative surge", "structured labs"],
        note: "Known for deep midnight reading shifts between 10 p.m. and 3 a.m. to absorb biology, physics, and strategy uninterrupted.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      worldview: {
        traits: ["scientific optimism", "safety urgency"],
        note: "Treats AI as civilization's highest-leverage scientific instrument—demanding steady, empirical validation rather than reckless deployment.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      habits: {
        traits: ["game-board intuition", "long-view synthesis"],
        note: "Still tests strategic tradeoffs mentally like a grandmaster looking four moves past obvious board captures.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      risks: {
        traits: ["contrarian bet", "institutional pioneer"],
        note: "Pitched investors on building AGI in London in 2010 when 'AI' was still nearly a forbidden word in venture capital decks.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Google_DeepMind" }],
      },
      quirks: {
        traits: ["olympiad gamer", "late-night owl"],
        note: "Won the Pentamind World Championship at the Mind Sports Olympiad five times across chess, backgammon, poker, and strategy games.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      collaboration: {
        traits: ["built research lab", "interdisciplinary work"],
        note: "Co-founded DeepMind with Shane Legg and Mustafa Suleyman, hiring top minds across neuroscience, RL, and structural chemistry.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Google_DeepMind" }],
      },
      knowledge: {
        traits: ["neuroscience & search", "structural biology"],
        note: "Paired Monte Carlo tree search with deep neural evaluation to crack Go, protein structures, and materials physics.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/facts/" }],
      },
      principles: {
        traits: ["scientific discipline", "mission before hype"],
        note: "Measures AI milestones strictly by verified breakthroughs in science and mathematics.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      mentors: {
        traits: ["peter molyneux & turing", "deepmind coalition"],
        note: "Cut his teeth programming games with Peter Molyneux before adopting Alan Turing as his north star.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Demis_Hassabis" }],
      },
      curiosity: {
        traits: ["nuclear fusion & math", "olympiad strategy"],
        note: "Applies AlphaZero-style systems everywhere from fusion plasma control to Olympiad geometry proofs.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Google_DeepMind" }],
      },
      legacy: {
        traits: ["nobel + turing", "civilizational shift"],
        note: "AlphaGo, AlphaZero, and Nobel-winning AlphaFold solved the 50-year protein-folding problem in biology.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/facts/" }],
      },
    },
  },
  {
    id: "ilya-sutskever",
    name: "Ilya Sutskever",
    dates: "1986–present",
    role: "AI Scientist · AlexNet & Frontier Scaling",
    category: "ai-pioneer",
    portrait: "/images/minds/ilya-sutskever.jpg",
    sprite: "/images/shape-nodes/n16.png",
    wingTone: "#556f3f",
    sizeScale: 1.16,
    restAngle: -13,
    dimensions: {
      thinking: {
        traits: ["scaling laws & simplicity", "first principles", "contrarian persistence"],
        note: "Sutskever recognized early that compressing data well—predicting the next token accurately—forces neural networks to build rich internal world models if you scale data and compute honestly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      obsessions: {
        traits: ["backpropagation", "safe superintelligence"],
        note: "From AlexNet and seq2seq to GPT-1 through GPT-4 and Safe Superintelligence (SSI), his north star stayed singular: safe machine intelligence.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      quotes: {
        traits: ["long-horizon vision", "epistemic humility"],
        note: "\"Predicting the next token well means you understand the underlying reality that produced it.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      craft: {
        traits: ["clean math + code", "empirical intuition"],
        note: "Famously hands-on with early GPU training loops—co-writing AlexNet, sequence-to-sequence models, and TensorFlow's earliest neural primitives.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/AlexNet" }],
      },
      origins: {
        traits: ["immigrant grit", "mentor shock"],
        note: "Born in Nizhny Novgorod, grew up in Jerusalem, then moved to Toronto and knocked relentlessly on Geoffrey Hinton's door until accepted.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      routines: {
        traits: ["deep study silence", "minimalist living"],
        note: "Avoids conference theatre and media chatter; pours attention into long whiteboard derivations and reading papers slowly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      worldview: {
        traits: ["safety urgency", "unbounded scale"],
        note: "Treats safe superintelligence as the defining engineering problem of our century—requiring patient focus ahead of short-term product hype.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      habits: {
        traits: ["reading foundational papers", "direct mentoring"],
        note: "Once told John Carmack that absorbing ~30 carefully chosen foundational papers thoroughly equips you for frontier AI research.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      risks: {
        traits: ["contrarian bet", "built without hype"],
        note: "Bet on unsupervised next-token pretraining in 2018 when most NLP labs laughed at autoregressive language models scaling into reasoning.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      quirks: {
        traits: ["calm intensity", "mystical clarity"],
        note: "Speaks about loss curves and generalization with quiet awe, blending Kolmogorov complexity with childlike wonder.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      collaboration: {
        traits: ["mentored pioneers", "shared breakthroughs"],
        note: "Co-created AlexNet with Hinton and Krizhevsky, seq2seq with Oriol Vinyals and Quoc Le, and co-founded OpenAI and SSI.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      knowledge: {
        traits: ["deep neural networks", "kolmogorov complexity"],
        note: "Treats neural generalization geometrically as finding the simplest lossless program explaining the training distribution.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      principles: {
        traits: ["respect scaling laws", "safety over speed"],
        note: "Believes scaling works reliably when objectives align cleanly—and pivots decisively when incentives drift.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      mentors: {
        traits: ["geoffrey hinton disciple", "andrew ng & google brain"],
        note: "Sought out Geoffrey Hinton relentlessly as a teenager in Toronto, learning intuition straight from the source.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      curiosity: {
        traits: ["compression theory", "philosophy of mind"],
        note: "Reads deeply into information bounds and emergence, convinced neural circuits discover structure nobody hand-programmed.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
      legacy: {
        traits: ["deep learning revolution", "civilizational shift"],
        note: "Pioneered the twin pillars of modern AI: GPU-accelerated CNNs (AlexNet) and generative language pretraining (GPT).",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ilya_Sutskever" }],
      },
    },
  },
  {
    id: "andrej-karpathy",
    name: "Andrej Karpathy",
    dates: "1986–present",
    role: "'Software 2.0' Architect & Educator",
    category: "ai-pioneer",
    portrait: "/images/minds/andrej-karpathy.jpg",
    sprite: "/images/shape-nodes/n03.png",
    wingTone: "#4f6b84",
    sizeScale: 1.04,
    restAngle: 11,
    dimensions: {
      thinking: {
        traits: ["first principles", "clean math + code", "scaling laws & simplicity"],
        note: "Karpathy refuses black-box mystique: to understand a Transformer or vision net, he writes the whole thing from scratch in a single crystal-clear C or Python file without hiding behind frameworks.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" },
          { label: "karpathy.medium.com", url: "https://karpathy.medium.com/software-2-0-a64152b37c35" },
        ],
      },
      obsessions: {
        traits: ["neural representations", "minimal zero-dependency code"],
        note: "Coined 'Software 2.0' to name neural weights replacing explicit logic—and built micrograd, makemore, and llm.c to expose every gradient step cleanly.",
        sources: [{ label: "karpathy.medium.com", url: "https://karpathy.medium.com/software-2-0-a64152b37c35" }],
      },
      quotes: {
        traits: ["clarity over comfort", "contrarian realism"],
        note: "\"Don't be a hero—inspect the data, print every tensor shape, and build the simplest baseline first.\"",
        sources: [{ label: "karpathy.github.io", url: "https://karpathy.github.io/2019/04/25/recipe/" }],
      },
      craft: {
        traits: ["minimal elegance", "real-world deployment"],
        note: "Led Tesla Autopilot computer vision from 2017 to 2022—wiring end-to-end multi-camera neural occupancy nets onto custom silicon.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      origins: {
        traits: ["immigrant grit", "tinkering childhood"],
        note: "Born in Bratislava, moved to Toronto at fifteen; solved Rubik's cubes in under twenty seconds and started Stanford CS231n with Fei-Fei Li.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      routines: {
        traits: ["hands-on coding", "open teaching"],
        note: "Alternates between deep systems sprints and long zero-to-hero YouTube tutorials coding Transformers from an empty file.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      worldview: {
        traits: ["software 2.0", "open-education ethos"],
        note: "Treats AI literacy as a civic skill—building Eureka Labs to make frontier understanding approachable rather than gated behind buzzwords.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      habits: {
        traits: ["empirical diagnostics", "direct essays"],
        note: "His blog post 'A Recipe for Training Neural Networks' remains the most pinned debugging checklist on engineering teams worldwide.",
        sources: [{ label: "karpathy.github.io", url: "https://karpathy.github.io/2019/04/25/recipe/" }],
      },
      risks: {
        traits: ["early compute bet", "contrarian simplicity"],
        note: "Left premier OpenAI and Tesla leadership roles cleanly whenever curiosity pulled him back toward bare-metal building and education.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      quirks: {
        traits: ["benchmarking humans", "rubik's obsession"],
        note: "Personally tested himself on 1,500 ImageNet photos so researchers knew human visual accuracy (~5.1% top-5 error) firsthand.",
        sources: [{ label: "karpathy.github.io", url: "https://karpathy.github.io/" }],
      },
      collaboration: {
        traits: ["open-source catalyst", "mentored generations"],
        note: "Taught an entire generation of today's AI founders through CS231n, nanoGPT, and Zero-to-Hero videos.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      knowledge: {
        traits: ["deep learning systems", "full-stack intuition"],
        note: "Knows both backward-pass calculus derivatives and bare CUDA shared-memory coalescing inside out.",
        sources: [{ label: "karpathy.medium.com", url: "https://karpathy.medium.com/software-2-0-a64152b37c35" }],
      },
      principles: {
        traits: ["understand the whole stack", "teach clearly"],
        note: "Refuses magic black boxes: if you want to master AI, write the raw matrix math yourself.",
        sources: [{ label: "karpathy.github.io", url: "https://karpathy.github.io/2019/04/25/recipe/" }],
      },
      mentors: {
        traits: ["fei-fei li & richard sutton", "open developer community"],
        note: "Built CS231n alongside Fei-Fei Li and mentored early RL agents inside OpenAI and Tesla Autopilot.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
      curiosity: {
        traits: ["speedcubing & OS craft", "micro-LLMs"],
        note: "Explores how tiny OS-like LLM kernels ('LLM OS') can run seamlessly on personal hardware.",
        sources: [{ label: "karpathy.github.io", url: "https://karpathy.github.io/" }],
      },
      legacy: {
        traits: ["open-source AI", "invented tooling"],
        note: "Shaped how engineers visualize, debug, and learn deep learning—bridging research intuition with crisp bare-metal execution.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrej_Karpathy" }],
      },
    },
  },
  {
    id: "ashish-vaswani",
    name: "Ashish Vaswani",
    dates: "1986–present",
    role: "Lead Author · Transformer Architecture",
    category: "ai-pioneer",
    portrait: "/images/minds/ashish-vaswani.jpg",
    sprite: "/images/shape-nodes/n06.png",
    wingTone: "#b0813a",
    sizeScale: 1.0,
    restAngle: -19,
    dimensions: {
      thinking: {
        traits: ["scaling laws & simplicity", "parallelism insight", "first principles"],
        note: "Instead of chaining slow sequential RNN time-steps, Vaswani and his Google Brain/Research co-authors realized self-attention lets every token talk directly to every other token in parallel.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" },
          { label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" },
        ],
      },
      obsessions: {
        traits: ["parallel attention", "enterprise reasoning"],
        note: "Focused on shedding sequential bottlenecks so sequence models scale cleanly across massive GPU/TPU clusters—and now builds reasoning AI at Essential AI.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      quotes: {
        traits: ["clarity over comfort", "contrarian simplicity"],
        note: "\"Recurrence was the bottleneck—once attention could attend across all positions in constant path length, scale finally worked.\"",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      craft: {
        traits: ["minimal elegance", "clean math + code"],
        note: "Replaced tangled LSTM + convolutional pipelines with multi-head scaled dot-product attention, residual connections, and Tensor2Tensor code.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Transformer_(deep_learning_architecture)" }],
      },
      origins: {
        traits: ["immigrant grit", "machine translation roots"],
        note: "Earned his PhD at USC's Information Sciences Institute researching statistical machine translation before joining Google Brain.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" }],
      },
      routines: {
        traits: ["whiteboard sprints", "hallway collisions"],
        note: "Assembled the eight-author Transformer squad largely from spontaneous cafeteria debates and whiteboard sessions inside Google Brain.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" }],
      },
      worldview: {
        traits: ["parallel compute", "unbounded scale"],
        note: "Recognized hardware parallelism—not hand-crafted linguistic recurrence—unlocks exponential improvements in sequence intelligence.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      habits: {
        traits: ["aggressive ablation", "empirical rigor"],
        note: "Measured every architectural layer strictly by training speed, GPU utilization, and BLEU accuracy until nothing unnecessary survived.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      risks: {
        traits: ["defied orthodoxy", "contrarian bet"],
        note: "Dropping recurrence completely in 2017 looked reckless to translation peers—until the Transformer trained at a fraction of LSTM cost.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" }],
      },
      quirks: {
        traits: ["the Beatles-inspired title", "eight-way co-authorship"],
        note: "Titled the landmark 2017 paper 'Attention Is All You Need' echoing the Beatles' 'All You Need Is Love'—and all eight authors contributed equally.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" }],
      },
      collaboration: {
        traits: ["peer co-authorship", "open-source catalyst"],
        note: "Shared leadership cleanly across Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan Gomez, Łukasz Kaiser, and Illia Polosukhin.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      knowledge: {
        traits: ["statistical NLP", "parallel tensor hardware"],
        note: "Bridged computational linguistics with TPU matrix multiplication economics inside Google Brain.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      principles: {
        traits: ["remove bottlenecks", "empirical simplicity"],
        note: "Measures architectures by throughput and training scalability rather than ornate complexity.",
        sources: [{ label: "arxiv.org", url: "https://arxiv.org/abs/1706.03762" }],
      },
      mentors: {
        traits: ["david chiang & google brain", "eight-author synergy"],
        note: "Came up through USC statistical translation research before assembling the peer Transformer team.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" }],
      },
      curiosity: {
        traits: ["enterprise scientific agents", "music & attention"],
        note: "Now applies transformer reasoning natively to industrial and materials workflows.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need" }],
      },
      legacy: {
        traits: ["civilizational shift", "deep learning revolution"],
        note: "The 'T' in GPT, BERT, Claude, Gemini, and AlphaFold 3 traces directly to that single 2017 NeurIPS paper.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Transformer_(deep_learning_architecture)" }],
      },
    },
  },
  {
    id: "nikola-tesla",
    name: "Nikola Tesla",
    dates: "1856–1943",
    role: "Electrical Engineer & Inventor",
    category: "tech-builder",
    portrait: "/images/minds/nikola-tesla.jpg",
    sprite: "/images/shape-nodes/n05.png",
    wingTone: "#4f6b84",
    sizeScale: 1.18,
    restAngle: -15,
    dimensions: {
      thinking: {
        traits: ["visual thinking", "thought experiments", "obsessive iteration"],
        note: "Tesla simulated entire alternating-current motors mentally in three dimensions—running parts in his mind for weeks to inspect friction and wear before bending a single wire in brass.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      obsessions: {
        traits: ["alternating power", "wireless energy"],
        note: "Envisioned a single resonant planetary grid lighting continents wirelessly without copper scarcity or wasted steam.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Wardenclyffe_Tower" }],
      },
      quotes: {
        traits: ["long-horizon vision", "contrarian realism"],
        note: "\"The present is theirs; the future, for which I really worked, is mine.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      craft: {
        traits: ["mental simulation", "hardware + theory"],
        note: "Saw the rotating magnetic field in a Budapest park at sunset, tracing the vector diagram directly in dirt with a walking stick.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      origins: {
        traits: ["near-fatal illness", "immigrant grit"],
        note: "Convinced his priest father during a severe teenage cholera bout to let him study engineering instead of seminary if he survived.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      routines: {
        traits: ["nocturnal bursts", "protected solitude"],
        note: "Slept barely two to four hours, dining meticulously alone at Delmonico's with crisp stacks of napkins before heading to late lab tests.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      worldview: {
        traits: ["harmonic nature", "scientific optimism"],
        note: "Understood the universe through energy, frequency, and vibration—seeing wireless radio and robotics as natural human extensions.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      habits: {
        traits: ["mental simulation", "walk-triggered insight"],
        note: "Long brisk walks through Budapest and Manhattan parks repeatedly triggered visual solutions to stator phase problems.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      risks: {
        traits: ["defied orthodoxy", "contrarian bet"],
        note: "Tore up roughly millions in AC royalty rights to keep George Westinghouse's company solvent during the War of the Currents.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/War_of_the_currents" }],
      },
      quirks: {
        traits: ["obsessed with threes", "feared pearls"],
        note: "Walked around a block three times before entering any building, despised round jewelry, and tenderly fed Manhattan pigeons every evening.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      collaboration: {
        traits: ["brilliant solo bursts", "high-stakes alliance"],
        note: "Partnered explosively with Westinghouse to electrify the 1893 Chicago World's Fair and Niagara Falls, though often struggled with financiers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      knowledge: {
        traits: ["electromagnetism", "mechanical resonance"],
        note: "Held rotating magnetic phase equations, high-frequency coils, and turbine fluid flow simultaneously in spatial memory.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      principles: {
        traits: ["visualize before building", "serve future centuries"],
        note: "Rarely built random trial gizmos until an entire apparatus spun cleanly in mental imagery.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      mentors: {
        traits: ["faraday & maxwell lineage", "charles batchelor letter"],
        note: "Arrived in New York carrying Charles Batchelor's note: 'My dear Edison, I know two great men and you are one of them; the other is this young man.'",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      curiosity: {
        traits: ["bladeless turbines", "teleautomatics"],
        note: "Demonstrated the world's first wireless radio-controlled boat inside Madison Square Garden in 1898.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
      legacy: {
        traits: ["civilizational shift", "invented field"],
        note: "Every polyphase AC grid, induction motor, and radio oscillator on Earth owes direct ancestry to Tesla's 1888–1900 patents.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Nikola_Tesla" }],
      },
    },
  },
  {
    id: "tim-berners-lee",
    name: "Tim Berners-Lee",
    dates: "1955–present",
    role: "Inventor of the World Wide Web",
    category: "tech-builder",
    portrait: "/images/minds/tim-berners-lee.jpg",
    sprite: "/images/shape-nodes/n07.png",
    wingTone: "#3f6f6a",
    sizeScale: 1.06,
    restAngle: 15,
    dimensions: {
      thinking: {
        traits: ["cross domain analogy", "first principles", "minimal elegance"],
        note: "At CERN, physicists kept losing papers across incompatible computers. Berners-Lee welded two existing parts—hypertext and TCP/IP—using just three plain open standards: URLs, HTTP, and HTML.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      obsessions: {
        traits: ["universal hypertext", "decentralized open commons"],
        note: "Obsessed since childhood with linking unrelated facts cleanly without asking any central authority for permission.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      quotes: {
        traits: ["open-commons ethos", "long-horizon vision"],
        note: "\"This is for everyone.\" — Flashed live across the London 2012 Olympic Stadium.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      craft: {
        traits: ["minimal elegance", "real-world deployment"],
        note: "Wrote the first web browser, HTML editor, and web server himself on a NeXTcube at CERN in late 1990—and posted the sticker 'This machine is a server. DO NOT POWER IT DOWN!!'",
        sources: [{ label: "info.cern.ch", url: "https://info.cern.ch/hypertext/WWW/TheProject.html" }],
      },
      origins: {
        traits: ["tinkering childhood", "computing parents"],
        note: "Both parents built early Ferranti Mark 1 computers in Manchester; he built his own micro-computer from an old TV and soldering iron at Oxford.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      routines: {
        traits: ["quiet craftsmanship", "standards stewardship"],
        note: "Moved quietly from CERN to MIT to steward the W3C consensus process rather than chasing billion-dollar equity.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/berners-lee_8087960.cfm" }],
      },
      worldview: {
        traits: ["open-weights advocate", "human-centered technology"],
        note: "Believes public protocols must remain royalty-free commons—now building Solid so users rather than platforms hold personal data.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Solid_(web_decentralization_project)" }],
      },
      habits: {
        traits: ["side-project utility", "careful prose"],
        note: "Originally coded ENQUIRE in 1980 purely for his own personal notes to remember who worked on which CERN accelerator tube.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/ENQUIRE" }],
      },
      risks: {
        traits: ["gave invention free", "built without hype"],
        note: "Persuaded CERN in 1993 to place the World Wide Web completely into the public domain royalty-free—the single gift that made the modern internet explode.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      quirks: {
        traits: ["humble understated", "wrote 'vague but exciting' margin"],
        note: "His boss Mike Sendall scribbled 'Vague, but exciting...' across his 1989 Web proposal—the most famous understatement in computing history.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      collaboration: {
        traits: ["bridge across fields", "humble stewardship"],
        note: "Teamed closely with Belgian engineer Robert Cailliau at CERN to rally early labs into adopting open hyperlinks over proprietary gophers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      knowledge: {
        traits: ["hypertext & networking", "minimal protocol design"],
        note: "Mastered both real-time embedded hardware instrumentation at CERN and global internetworking standards.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      principles: {
        traits: ["royalty-free openness", "no central gatekeeper"],
        note: "Refused every temptation to patent HTTP/HTML, insisting the Web stays open infrastructure for humanity.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/berners-lee_8087960.cfm" }],
      },
      mentors: {
        traits: ["computing parents", "vannervar bush memex lineage"],
        note: "Inherited practical Ferranti computer literacy from both parents while extending Vannevar Bush & Ted Nelson's hypertext dream.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tim_Berners-Lee" }],
      },
      curiosity: {
        traits: ["semantic data ownership", "personal knowledge graphs"],
        note: "Spent later decades architecting Solid data pods so users keep personal digital sovereignty.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Solid_(web_decentralization_project)" }],
      },
      legacy: {
        traits: ["civilizational shift", "nobel + turing"],
        note: "Turing Award laureate (2016) whose royalty-free URL/HTTP/HTML trio connected humanity's collective knowledge.",
        sources: [{ label: "amturing.acm.org", url: "https://amturing.acm.org/award_winners/berners-lee_8087960.cfm" }],
      },
    },
  },
  {
    id: "ada-lovelace",
    name: "Ada Lovelace",
    dates: "1815–1852",
    role: "Mathematician & First Programmer",
    category: "tech-builder",
    portrait: "/images/minds/ada-lovelace.jpg",
    sprite: "/images/shape-nodes/n01.png",
    wingTone: "#6d5876",
    sizeScale: 1.0,
    restAngle: 18,
    dimensions: {
      thinking: {
        traits: ["symbolic encoding", "cross domain analogy", "thought experiments"],
        note: "While Babbage saw his Analytical Engine as a faster number cruncher, Lovelace realized punched cards could manipulate any abstract symbol—music, letters, images, and formal logic.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      obsessions: {
        traits: ["poetical science", "general symbol engines"],
        note: "Chased 'poetical science'—fusing rigorous algebra with artistic imagination long before software even had a word.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      quotes: {
        traits: ["long-horizon vision", "epistemic humility"],
        note: "\"The Analytical Engine weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      craft: {
        traits: ["minimal elegance", "step-by-step rigor"],
        note: "Her 1843 'Notes' tripled the length of Menabrea's paper and laid out Note G: a complete step-by-step loop table computing Bernoulli numbers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      origins: {
        traits: ["math as antidote", "poetic lineage"],
        note: "Daughter of poet Lord Byron and mathematician Anne Milbanke; trained rigorously in math so she wouldn't inherit her father's volatility.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      routines: {
        traits: ["disciplined correspondence", "late-night study"],
        note: "Exchanged dense technical letters with Augustus De Morgan and Charles Babbage between family duties in 1840s London.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      worldview: {
        traits: ["substrate independence", "bounded humility"],
        note: "Noted famously ('Lovelace's Objection', cited by Turing in 1950) that a machine only executes what we know how to instruct it—sparking a century-long debate over AI creativity.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      habits: {
        traits: ["careful prose", "long-view synthesis"],
        note: "Insisted on re-verifying every variable state table manually in ink so zero ambiguous branches lingered inside Note G.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      risks: {
        traits: ["saw past peers", "defied social norms"],
        note: "Wrote and published pioneering mathematical systems work in Victorian England when women were barred from university societies.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      quirks: {
        traits: ["designed steam wings", "horse-racing math"],
        note: "At twelve she drafted an illustrated treatise ('Flyology') studying bird wing anatomy and steam-powered flight before programming existed.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      collaboration: {
        traits: ["sharpest critic-ally", "interdisciplinary work"],
        note: "Pressed Babbage to stop tinkering aimlessly and publish clear functional specs—serving as his clearest intellectual interpreter.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      knowledge: {
        traits: ["calculus & functional analysis", "jacquard loom mechanics"],
        note: "Read advanced European analysis papers while studying English textile loom punch cards firsthand.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      principles: {
        traits: ["unite imagination + rigor", "poetical science"],
        note: "Saw calculation and artistic beauty not as opposites, but two wings of symbolic thought.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      mentors: {
        traits: ["mary somerville & de morgan", "charles babbage"],
        note: "Corresponded closely with physicist Mary Somerville and mathematician Augustus De Morgan while interpreting Babbage.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      curiosity: {
        traits: ["avian flight anatomy", "brain electrophysiology"],
        note: "Asked friends for anatomical specimens and galvanic literature to model nervous systems mathematically.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
      legacy: {
        traits: ["invented field", "civilizational shift"],
        note: "Recognized as the world's first computer programmer and visionary prophet of general-purpose symbolic computing.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Ada_Lovelace" }],
      },
    },
  },
  {
    id: "grace-hopper",
    name: "Grace Hopper",
    dates: "1906–1992",
    role: "Compiler Pioneer & Rear Admiral",
    category: "tech-builder",
    portrait: "/images/minds/grace-hopper.jpg",
    sprite: "/images/shape-nodes/n08.png",
    wingTone: "#556f3f",
    sizeScale: 1.06,
    restAngle: -9,
    dimensions: {
      thinking: {
        traits: ["symbolic encoding", "first principles", "human-readable abstraction"],
        note: "In 1952 everybody assumed only mathematicians could write raw machine hex. Hopper asked why machines shouldn't translate English sentences into opcodes—inventing the compiler.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      obsessions: {
        traits: ["machine translation", "making tools humane"],
        note: "Believed computers existed to amplify data-rich human managers, engineers, and accountants—not just pure octal priests.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      quotes: {
        traits: ["bias to action", "clarity over comfort"],
        note: "\"The most dangerous phrase in the language is, 'We've always done it this way.'\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      craft: {
        traits: ["invented tooling", "real-world deployment"],
        note: "Created A-0, FLOW-MATIC, and guided COBOL's English-keyword design—making code portable across competing hardware vendors.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/COBOL" }],
      },
      origins: {
        traits: ["tinkering childhood", "stubborn persistence"],
        note: "Took apart seven alarm clocks around her bedroom at age seven trying to figure out how gears moved—then rejoined the Navy twice after retiring.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      routines: {
        traits: ["relentless teaching", "prop-driven clarity"],
        note: "Flew nationwide late into her seventies carrying pieces of 11.8-inch copper wire so executives could literally hold 'one nanosecond' in their hands.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      worldview: {
        traits: ["human-centered tech", "bias to experiment"],
        note: "Consistently reminded teams: 'It is easier to ask forgiveness than it is to get permission' when pioneering useful tooling.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      habits: {
        traits: ["nanosecond wire props", "empirical rigor"],
        note: "Coined or popularized 'debugging' around the 1947 Mark II logbook where operators taped an actual moth pulled from relay #70.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Software_bug" }],
      },
      risks: {
        traits: ["defied orthodoxy", "built without hype"],
        note: "Built A-0 in secret over years because skeptics insisted machines could only calculate arithmetic—never manipulate words.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      quirks: {
        traits: ["counterclockwise clock", "nanosecond wires"],
        note: "Kept a clock running backwards in her office to prove habits can always be rewired, and handed out wire 'nanoseconds' at lectures.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      collaboration: {
        traits: ["standards coalition", "mentored generations"],
        note: "Brought rival IBM, Univac, and government teams together to adopt standard programming tests and interoperable languages.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      knowledge: {
        traits: ["mathematics & compilers", "distributed COBOL standards"],
        note: "Paired Yale PhD algebraic geometry rigor with practical naval systems operations.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      principles: {
        traits: ["ship working proof", "never hide behind tradition"],
        note: "Always brought working running prototypes before committees could stall with excuses.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      mentors: {
        traits: ["howard aiken Mark I lab", "mentored generations"],
        note: "Cut her computing teeth programming Harvard Mark I alongside Howard Aiken in 1944.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      curiosity: {
        traits: ["miniature distributed grids", "clock engineering"],
        note: "Predicted long before the cloud era that clusters of linked small computers would beat giant monolithic mainframes.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
      legacy: {
        traits: ["created core tools", "invented field"],
        note: "Every modern high-level compiler (Rust, TypeScript, Python, CUDA toolchains) follows the trail Hopper blazed.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Grace_Hopper" }],
      },
    },
  },
  {
    id: "linus-torvalds",
    name: "Linus Torvalds",
    dates: "1969–present",
    role: "Creator of Linux & Git",
    category: "tech-builder",
    portrait: "/images/minds/linus-torvalds.jpg",
    sprite: "/images/shape-nodes/n10.png",
    wingTone: "#7a6a44",
    sizeScale: 1.1,
    restAngle: 5,
    dimensions: {
      thinking: {
        traits: ["first principles", "clean math + code", "contrarian persistence"],
        note: "Torvalds prizes 'good taste' in data structures over clever abstractions: choosing invariants that wipe out special cases completely rather than patching edge bugs forever.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      obsessions: {
        traits: ["kernels & internals", "zero-friction collaboration"],
        note: "Built Linux because he wanted a Unix-like kernel on a 386 PC—and ten days in 2005 wrote Git purely to keep Linux patching unblocked.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Git" }],
      },
      quotes: {
        traits: ["bias to action", "clarity over comfort"],
        note: "\"Talk is cheap. Show me the code.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      craft: {
        traits: ["minimal elegance", "real-world deployment"],
        note: "Wrote Git's content-addressed DAG model with the cold discipline of a kernel hacker who hates slow network servers and corrupted state.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Git" }],
      },
      origins: {
        traits: ["nordic tinkering", "outsider curiosity"],
        note: "Started hex-coding Commodore VIC-20 assembly on his mathematician grandfather's lap in Helsinki before ever attending university.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      routines: {
        traits: ["treadmill desk", "protected solitude"],
        note: "Works calmly from an ordinary home office in Oregon, reviewing thousands of subsystem pull requests cleanly at a slow-paced treadmill desk.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      worldview: {
        traits: ["open-weights advocate", "scientific optimism"],
        note: "Views himself not as an evangelist or visionary, just a pragmatic engineer allergic to broken infrastructure and artificial gatekeepers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      habits: {
        traits: ["regression zero tolerance", "taste check"],
        note: "Enforces one unbreakable rule across the Linux kernel: 'Never break user space.'",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linux_kernel" }],
      },
      risks: {
        traits: ["built without hype", "defied orthodoxy"],
        note: "Called his 1991 Usenet post 'just a hobby, won't be big and professional like gnu'—then steadily absorbed servers, supercomputers, and phones.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      quirks: {
        traits: ["brutally candid", "home-office bathrobe calm"],
        note: "Wears socks and sandals in Portland rain while peacefully holding the steering wheel of global cloud infrastructure via plain-text emails.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      collaboration: {
        traits: ["distributed trust tree", "fearless candor"],
        note: "Built a hierarchical web of trusted kernel maintainers rather than micromanaging millions of lines of global open-source commits alone.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      knowledge: {
        traits: ["operating systems", "cryptographic DAG graphs"],
        note: "Mastered x86 protected mode internals, filesystem journaling, and distributed SHA-1 merkle trees.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      principles: {
        traits: ["never break user space", "good data structures first"],
        note: "Prioritizes backward compatibility and clean data layout above clever abstractions.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linux_kernel" }],
      },
      mentors: {
        traits: ["andrew tanenbaum minix spark", "unix tradition"],
        note: "Built Linux because Tanenbaum's Minix restricted hacking—then out-shipped every proprietary Unix vendor.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Tanenbaum%E2%80%93Torvalds_debate" }],
      },
      curiosity: {
        traits: ["scuba dive logging", "low-level micro-ops"],
        note: "Created Subsurface—an open-source scuba dive log app—when he wanted a better vacation hobby project.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
      legacy: {
        traits: ["open-source AI", "created core tools"],
        note: "Built the two pieces of plumbing powering nearly every AI data center and engineering team on Earth: Linux and Git.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Linus_Torvalds" }],
      },
    },
  },
  {
    id: "john-carmack",
    name: "John Carmack",
    dates: "1970–present",
    role: "Graphics Engineer & Systems Architect",
    category: "tech-builder",
    portrait: "/images/minds/john-carmack.jpg",
    sprite: "/images/shape-nodes/n12.png",
    wingTone: "#a24b34",
    sizeScale: 1.04,
    restAngle: -16,
    dimensions: {
      thinking: {
        traits: ["obsessive iteration", "visual thinking", "first principles"],
        note: "Carmack attacks impossible performance walls directly at the hardware bottleneck: binary space partitioning for Doom, shadow volumes, and bit-level square-root tricks—all tested empirically against the frame timer.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      obsessions: {
        traits: ["latency & physics", "pure AGI code"],
        note: "Spent decades cutting photon-to-pixel latency to sub-milliseconds across Doom, Quake, rockets, and VR—and now focuses exclusively on Keen Technologies AGI.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      quotes: {
        traits: ["bias to action", "contrarian realism"],
        note: "\"Focus is a matter of deciding what things you are not going to do.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      craft: {
        traits: ["clean math + code", "empirical intuition"],
        note: "Famed for writing crisp, plain C/C++ files where every clock cycle is accounted for—avoiding over-abstracted class hierarchies.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      origins: {
        traits: ["tinkering childhood", "relentless drive"],
        note: "Built thermite to break into a school lab just to touch an Apple II at fourteen, later earning a disciplined respect for hard engineering.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      routines: {
        traits: ["monastic code lock-ins", "solitary focus"],
        note: "Historically checked into hotels alone without internet distraction for two-week coding sprints, living on Diet Coke and pizza.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      worldview: {
        traits: ["abundant future", "scientific optimism"],
        note: "Views artificial intelligence as a compact, solvable algorithms-and-systems puzzle rather than an organizational megaproject.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      habits: {
        traits: ["engineering notebooks", "reading foundational papers"],
        note: "Archived every .plan engineering update publicly in the 1990s—read religiously like treasure maps by young programmers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      risks: {
        traits: ["contrarian bet", "built without hype"],
        note: "Left Meta/Oculus in 2022 to pursue AGI alone at Keen Technologies rather than sit comfortably inside Big Tech bureaucracy.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      quirks: {
        traits: ["static analysis evangelist", "rocket engineer hobby"],
        note: "Spent millions founding Armadillo Aerospace just to iterate liquid-oxygen vertical landers on weekends between Quake engines.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Armadillo_Aerospace" }],
      },
      collaboration: {
        traits: ["open-source catalyst", "fearless candor"],
        note: "Open-sourced the Wolfenstein, Doom, and Quake engines for the public good, launching thousands of indie developers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      knowledge: {
        traits: ["3D rasterization & physics", "low-level hardware assembly"],
        note: "Moved fluidly from VGA bitplanes and quaternion math to rocket valve feedback loops and neural nets.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      principles: {
        traits: ["focus by cutting", "measure real latency"],
        note: "Audits every millisecond objectively rather than trusting vague engineering intuitions.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      mentors: {
        traits: ["michael abrash alliance", "self-taught papers"],
        note: "Teamed up with Michael Abrash on Quake's software rasterizer and constantly devoured SIGGRAPH papers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      curiosity: {
        traits: ["liquid rockets", "frontier AGI architectures"],
        note: "Funded aerospace rocketry out-of-pocket and read Sutskever's recommended ML canon end-to-end.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
      legacy: {
        traits: ["created core tools", "civilizational shift"],
        note: "Defined real-time 3D rendering, competitive gaming, open engine culture, and modern VR tracking mechanics.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/John_Carmack" }],
      },
    },
  },
  {
    id: "steve-jobs",
    name: "Steve Jobs",
    dates: "1955–2011",
    role: "Apple Co-founder & Product Designer",
    category: "tech-builder",
    portrait: "/images/minds/steve-jobs.jpg",
    sprite: "/images/shape-nodes/n02.png",
    wingTone: "#8a7a30",
    sizeScale: 1.22,
    restAngle: 10,
    dimensions: {
      thinking: {
        traits: ["visual thinking", "obsessive iteration", "cross domain analogy"],
        note: "Jobs worked at the intersection of liberal arts and silicon: insisting the backs of circuit boards and fonts invisible to casual users still mattered to a product's soul.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      obsessions: {
        traits: ["taste & subtraction", "making tools humane"],
        note: "Cut Apple's chaotic 1997 hardware grid down to four sharp boxes—understanding craft is deciding what to delete.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      quotes: {
        traits: ["clarity over comfort", "long-horizon vision"],
        note: "\"Stay hungry. Stay foolish.\" — Delivered at Stanford (2005), honoring curiosity without cynicism.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      craft: {
        traits: ["end-to-end integration", "minimal elegance"],
        note: "Refused to divorce hardware, software, typography, and industrial tooling—yielding Macs, iPhones, and Pixar's animation pipelines.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      origins: {
        traits: ["outsider curiosity", "mentor shock"],
        note: "Adopted by a machinist and payroll clerk in Mountain View; audited Reed College calligraphy classes purely out of taste after dropping out.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      routines: {
        traits: ["long walking meetings", "protected simplicity"],
        note: "Paced Palo Alto neighborhood sidewalks on crucial one-on-one strategic talks—letting physical motion keep arguments uncluttered.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      worldview: {
        traits: ["human-centered tech", "intersection of arts + tech"],
        note: "Called the personal computer 'a bicycle for our minds'—designed to amplify ordinary people rather than confuse them.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      habits: {
        traits: ["saying no relentlessly", "walking meetings"],
        note: "Repeatedly vetoed dozens of good features so the three magical ones felt effortless on glass.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      risks: {
        traits: ["contrarian bet", "defied orthodoxy"],
        note: "Killed floppy drives, physical smartphone keyboards, and Flash despite fierce industry mockery—and bet Apple on a phone.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/IPhone_(1st_generation)" }],
      },
      quirks: {
        traits: ["black turtleneck uniform", "fruitarian intensity"],
        note: "Wore the identical Issey Miyake turtleneck daily to avoid trivial decisions and kept his early Palo Alto living room nearly empty except a lamp and Bach records.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      collaboration: {
        traits: ["built inner circle", "fearless candor"],
        note: "Demanded 'A-players' who loved the work directly—forging fierce twenty-year creative partnerships with Jony Ive, Ed Catmull, and Tim Cook.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      knowledge: {
        traits: ["typography & consumer craft", "silicon-to-store supply chains"],
        note: "Combined Reed College calligraphic proportion with Sony/Braun industrial precision and NeXT software stacks.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      principles: {
        traits: ["subtract complexity", "end-to-end ownership"],
        note: "Refused mediocre shipping deadlines until the tactile feel on glass matched human intuition.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      mentors: {
        traits: ["alan kay & edwin land", "bob noyce & bill campbell"],
        note: "Revered Polaroid's Edwin Land and Xerox PARC's Alan Kay for proving deep science can become magical personal tools.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
      curiosity: {
        traits: ["calligraphy & zen tea ceramics", "animation cinema"],
        note: "Bought Pixar as a failing hardware division and helped reinvent animated cinema forever.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Pixar" }],
      },
      legacy: {
        traits: ["civilizational shift", "built institutions"],
        note: "Reshaped personal computers, digital typography, animation cinema (Pixar), smartphones, and modern minimalist industrial design.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Steve_Jobs" }],
      },
    },
  },
  {
    id: "jensen-huang",
    name: "Jensen Huang",
    dates: "1963–present",
    role: "NVIDIA Co-founder & Compute Architect",
    category: "tech-builder",
    portrait: "/images/minds/jensen-huang.jpg",
    sprite: "/images/shape-nodes/n04.png",
    wingTone: "#556f3f",
    sizeScale: 1.16,
    restAngle: -10,
    dimensions: {
      thinking: {
        traits: ["first principles", "parallelism insight", "scaling laws & simplicity"],
        note: "While CPUs optimized sequential speed, Huang bet NVIDIA's balance sheet on programmable parallel GPUs + CUDA—creating the compute engine waiting right when AlexNet arrived.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      obsessions: {
        traits: ["accelerated computing", "zero-margin execution"],
        note: "Chased markets nobody existed inside yet—spending fifteen years building CUDA tools for researchers before AI became Wall Street's obsession.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/CUDA" }],
      },
      quotes: {
        traits: ["long-horizon vision", "contrarian realism"],
        note: "\"Our company is thirty days from going out of business.\" — The edge-of-extinction urgency he held onto for decades.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      craft: {
        traits: ["hardware + software stack", "real-world deployment"],
        note: "Realized silicon alone is a commodity; marrying chips to CUDA, cuDNN, and NVLink interconnects built an unassailable full-stack platform.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      origins: {
        traits: ["immigrant grit", "working class grit"],
        note: "Sent to America from Taiwan at age nine, accidentally placed in a tough Kentucky reform-style school where he scrubbed toilets and survived bullying before discovering engineering.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      routines: {
        traits: ["flat reporting tree", "tireless presence"],
        note: "Maintains dozens of direct reports rather than executive layers—receiving raw short-list 'Top 5' updates straight from engineers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      worldview: {
        traits: ["parallel compute", "unbounded scale"],
        note: "Saw early that general-purpose CPU Moore's Law was flattening while accelerated parallel AI factories could scale ten-thousand-fold.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      habits: {
        traits: ["whiteboard clarity", "top-5 status emails"],
        note: "Reads raw engineering Top-5 bullet emails weekly to spot hidden architectural shifts before middle management polishes them away.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      risks: {
        traits: ["early compute bet", "contrarian bet"],
        note: "Sacrificed gaming margins in 2006 to put CUDA onto every consumer GeForce GPU long before deep learning existed as a revenue stream.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/CUDA" }],
      },
      quirks: {
        traits: ["signature leather jacket", "denny's origin loyalty"],
        note: "Still celebrates Denny's—where he washed dishes and sketched NVIDIA with Chris Malachowsky and Curtis Priem—wearing his trademark black leather jacket.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      collaboration: {
        traits: ["shared breakthroughs", "flat leadership"],
        note: "Hand-delivered the first DGX-1 supercomputer box personally to OpenAI in 2016 because he believed small research teams needed frontier iron.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      knowledge: {
        traits: ["VLSI chip architecture", "parallel compiler ecosystems"],
        note: "Understood early why specialized tensor + ray-tracing silicon needs CUDA developer adoption before sales materialize.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      principles: {
        traits: ["first principles stack", "extinction-level urgency"],
        note: "Keeps flat engineering communication and bets on markets years before customers ask.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      mentors: {
        traits: ["bill dally & graphics peers", "worked up from LSI logic"],
        note: "Cut his teeth designing chips at AMD and LSI Logic before partnering closely with chief scientist Bill Dally.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      curiosity: {
        traits: ["digital biology", "physical robotics twins"],
        note: "Builds Omniverse virtual physics worlds so factory robots train in simulated gravity.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
      legacy: {
        traits: ["civilizational shift", "deep learning revolution"],
        note: "Built the physical foundry computing layer underneath AlexNet, ChatGPT, AlphaFold, and modern scientific simulation.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Jensen_Huang" }],
      },
    },
  },
  {
    id: "elon-musk",
    name: "Elon Musk",
    dates: "1971–present",
    role: "Engineer · SpaceX, Tesla & xAI",
    category: "tech-builder",
    portrait: "/images/minds/elon-musk.jpg",
    sprite: "/images/shape-nodes/n09.png",
    wingTone: "#a24b34",
    sizeScale: 1.16,
    restAngle: 12,
    dimensions: {
      thinking: {
        traits: ["first principles", "velocity as weapon", "contrarian persistence"],
        note: "Boils costly engineering problems down to raw physics bills of materials—computing what carbon fiber, stainless steel, and rocket fuel actually cost as commodities rather than trusting aerospace price quotes.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      obsessions: {
        traits: ["multiplanetary survival", "sustainable energy & AI"],
        note: "Framed around civilizational bottlenecks: making life multiplanetary (SpaceX), accelerating clean electric transport (Tesla), and racing xAI compute clusters.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      quotes: {
        traits: ["extreme agency", "bias to action"],
        note: "\"If you aren't occasionally adding parts back in, you aren't deleting enough.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      craft: {
        traits: ["hardware + software stack", "the machine that builds the machine"],
        note: "Treats the factory line—not just the prototype—as the harder product, deleting steps and automating relentlessly.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/SpaceX" }],
      },
      origins: {
        traits: ["voracious childhood reading", "immigrant grit"],
        note: "Read through local Pretoria library encyclopedias by age ten and taught himself coding on a VIC-20 before emigrating solo to Canada at seventeen.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      routines: {
        traits: ["high tempo execution", "factory floor sprints"],
        note: "Historically slept beside assembly lines during Model 3 bottlenecks and built xAI's 100k-GPU Memphis Colossus cluster in 122 days.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      worldview: {
        traits: ["abundant future", "unbounded scale"],
        note: "Treats curiosity and cosmic preservation of human consciousness as the ultimate long-horizon duty.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      habits: {
        traits: ["5-step engineering algorithm", "questioning every requirement"],
        note: "Makes every requirement trace back to a real named human rather than 'a department' so silly legacy rules get deleted fast.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      risks: {
        traits: ["burned boats", "contrarian bet"],
        note: "Put virtually his entire PayPal windfall into SpaceX and Tesla in 2008—surviving bankruptcy by hours on Falcon 1 Flight 4.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/SpaceX" }],
      },
      quirks: {
        traits: ["sleeps on factory floors", "memes + physics"],
        note: "Pushes reusable stainless-steel orbital catch towers one hour and tweets esoteric engineering trivia or puns the next.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      collaboration: {
        traits: ["intense frontline teams", "built inner circle"],
        note: "Attracts elite rocket and factory engineers around audacious physics deadlines, though turnover around his tempo is famously intense.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      knowledge: {
        traits: ["orbital physics & metallurgy", "battery chemistry & compute"],
        note: "Mastered rocket propulsion tables, stainless-steel welding metallurgy, and mega-scale GPU cluster networking.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      principles: {
        traits: ["first principles truth", "delete useless parts"],
        note: "Measures every cost against raw material physics rather than contractor habits.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/SpaceX" }],
      },
      mentors: {
        traits: ["tom mueller & jim cantrell", "von braun & edison reading"],
        note: "Studied Russian rocket manuals and Soviet textbooks directly alongside propulsion legend Tom Mueller.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      curiosity: {
        traits: ["tunneling physics", "neural brain interfaces"],
        note: "Launches side ventures like The Boring Company and Neuralink directly whenever traffic or bandwidth frustrates him.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Elon_Musk" }],
      },
      legacy: {
        traits: ["civilizational shift", "unbounded scale"],
        note: "Proved reusable orbital rockets work, forced global auto manufacturers onto EVs, and scaled Starlink satellite internet worldwide.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/SpaceX" }],
      },
    },
  },
  {
    id: "marie-curie",
    name: "Marie Curie",
    dates: "1867–1934",
    role: "Physicist & Chemist · Twice Nobel Laureate",
    category: "ai-pioneer",
    portrait: "/images/minds/marie-curie.jpg",
    sprite: "/images/shape-nodes/n13.png",
    wingTone: "#6d5876",
    sizeScale: 1.24,
    restAngle: -12,
    dimensions: {
      thinking: {
        traits: ["systematic experiment", "first principles", "contrarian persistence"],
        note: "Curie noticed uranium emissions depended strictly on atomic quantity rather than chemical bonds—deducing radioactivity was an intrinsic property of the atom itself long before subatomic physics existed.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" },
          { label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/1903/marie-curie/facts/" },
        ],
      },
      obsessions: {
        traits: ["isolating unseen elements", "pure empirical proof"],
        note: "Boiled and crystallized tons of pitchblende ore by hand inside an unheated Paris shed over four years solely to isolate grams of pure polonium and radium.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/1911/marie-curie/facts/" }],
      },
      quotes: {
        traits: ["epistemic humility", "clarity over comfort"],
        note: "\"Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      craft: {
        traits: ["systematic experiment", "clean measurement"],
        note: "Used Pierre and Jacques Curie's piezoelectric electrometer to measure faint ionization currents—turning invisible atomic radiation into precise repeatable numbers.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      origins: {
        traits: ["immigrant grit", "underground academy"],
        note: "Banned from Warsaw University as a woman under Russian rule, she attended Poland's secret 'Flying University' and worked as a governess to fund Paris studies.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      routines: {
        traits: ["monastic lab endurance", "solitary focus"],
        note: "Measured glowing salts inside cold leaky sheds through winter nights, sleeping barely between Sorbonne lectures and parenting Irène and Ève.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      worldview: {
        traits: ["scientific internationalism", "open-commons ethos"],
        note: "Refused to patent radium extraction processes so doctors and scientists worldwide could freely study medical radiation without paying royalties.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/chemistry/1911/marie-curie/facts/" }],
      },
      habits: {
        traits: ["notebooks", "exhaustive measurement"],
        note: "Kept meticulously cross-checked laboratory notebooks documenting every fractionated crystal batch—still radioactive today in Paris archives.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      knowledge: {
        traits: ["atomic physics & chemistry", "exact instrumentation"],
        note: "Remains the only person in history awarded Nobel Prizes across two distinct sciences: Physics (1903) and Chemistry (1911).",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/1903/marie-curie/facts/" }],
      },
      principles: {
        traits: ["never patent public science", "rigorous empirical proof"],
        note: "Chose human curiosity and open medicine over personal fortune even when her lab couldn't afford warm coal.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      risks: {
        traits: ["defied orthodoxy", "frontline service"],
        note: "Equipped twenty mobile X-ray vans ('Little Curies') and drove straight toward WWI front lines to train field surgeons personally.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      quirks: {
        traits: ["black wool simplicity", "cycling honeymoon"],
        note: "Wore a dark practical laboratory dress for her wedding so it could double as lab clothes the next morning, then toured rural France by bicycle with Pierre.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      collaboration: {
        traits: ["peer co-authorship", "mentored pioneers"],
        note: "Shared discovery cleanly with Pierre Curie, founded the Radium Institute, and raised daughter Irène Joliot-Curie to win her own Chemistry Nobel.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      mentors: {
        traits: ["flying university grit", "pierre curie partnership"],
        note: "Drawn into physics by her teacher father Władysław Skłodowski and sharpened inside Pierre Curie's disciplined instrumentation lab.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      curiosity: {
        traits: ["medical radiography", "subatomic mystery"],
        note: "Saw immediately how invisible physics radiation could map shrapnel inside wounded bodies and shrink tumors.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Marie_Curie" }],
      },
      legacy: {
        traits: ["nobel + turing", "civilizational shift"],
        note: "Coined 'radioactivity', proved atoms aren't indivisible marbles, isolated two elements, and transformed physics, medicine, and women in science.",
        sources: [{ label: "nobelprize.org", url: "https://www.nobelprize.org/prizes/physics/1903/marie-curie/facts/" }],
      },
    },
  },
  {
    id: "margaret-hamilton",
    name: "Margaret Hamilton",
    dates: "1936–present",
    role: "Software Engineer · Apollo Flight Director",
    category: "tech-builder",
    portrait: "/images/minds/margaret-hamilton.jpg",
    sprite: "/images/shape-nodes/n11.png",
    wingTone: "#8a7a30",
    sizeScale: 1.12,
    restAngle: 14,
    dimensions: {
      thinking: {
        traits: ["first principles", "systematic experiment", "defensive engineering"],
        note: "Hamilton designed asynchronous priority-scheduled software anticipating that humans or hardware might break in unforeseen ways. When an overloaded rendezvous radar flooded Apollo 11's computer minutes before landing, her architecture dropped low-priority tasks cleanly and saved the Moon landing.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" },
          { label: "nasa.gov", url: "https://www.nasa.gov/people/margaret-hamilton/" },
        ],
      },
      obsessions: {
        traits: ["zero-defect systems", "fault recovery"],
        note: "Became obsessed with preventing failure before launch—studying error patterns until she founded Universal Systems Language (USL) to eliminate interface bugs up front.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      quotes: {
        traits: ["clarity over comfort", "contrarian realism"],
        note: "\"There was no second chance. We knew it. We took our work seriously, many of us beginning this journey while still in our 20s.\"",
        sources: [{ label: "nasa.gov", url: "https://www.nasa.gov/people/margaret-hamilton/" }],
      },
      craft: {
        traits: ["priority scheduling", "real-world deployment"],
        note: "Stacked physical Apollo guidance printouts nearly as tall as herself—auditing assembly rope-core memory routines that had zero room for sloppy recovery.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      origins: {
        traits: ["working mother grit", "early responsibility"],
        note: "Brought her young daughter Lauren into MIT Instrumentation Lab on weekends while writing SAGE weather and defense software before Apollo took off.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      routines: {
        traits: ["weekend lab sprints", "careful post-mortems"],
        note: "Turned every human simulation slip—including her daughter pressing a simulator key mid-flight—into permanent test checks.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      worldview: {
        traits: ["human-centered tech", "engineering discipline"],
        note: "Fought to have software respected on equal engineering footing alongside rocket structures and propulsion systems.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      habits: {
        traits: ["test every failure mode", "exhaustive rigor"],
        note: "Asked repeatedly 'what if an astronaut triggers prelaunch program P01 mid-flight?' long before managers believed astronauts could make mistakes.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      knowledge: {
        traits: ["real-time systems", "mathematics & compilers"],
        note: "Combined Earlham College mathematics with Ed Lorenz chaos-weather computing and MIT Instrumentation Lab real-time flight control.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      principles: {
        traits: ["never trust happy paths", "formal exactness"],
        note: "Insisted critical software verify priorities dynamically under load rather than failing quietly or freezing.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      risks: {
        traits: ["defied orthodoxy", "pioneered discipline"],
        note: "Coined 'software engineering' when senior aerospace leaders teased hardware as serious engineering and code as simple typing.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Software_engineering" }],
      },
      quirks: {
        traits: ["tested with child in lab", "unflinching grace"],
        note: "When daughter Lauren accidentally selected a prelaunch sequence during a weekend simulator run and crashed it, Hamilton pushed NASA for guardrails—later credited after Apollo 8 repeated the exact mistake in space.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      collaboration: {
        traits: ["built research lab", "mentored pioneers"],
        note: "Led the MIT Apollo flight software engineering division alongside Hal Laning's priority executive team.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      mentors: {
        traits: ["edward lorenz lab", "hal laning priority exec"],
        note: "Started writing weather chaos simulations in Edward Lorenz's MIT meteorology lab before Apollo called.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      curiosity: {
        traits: ["chaos weather modeling", "fault-tolerant formal methods"],
        note: "Bridged meteorology chaos computing, orbital guidance flight code, and formal correctness languages over fifty years.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Margaret_Hamilton_(software_engineer)" }],
      },
      legacy: {
        traits: ["invented field", "civilizational shift"],
        note: "Helped coin and establish 'software engineering', saved Apollo 11's lunar landing alarms, and received the Presidential Medal of Freedom (2016).",
        sources: [{ label: "nasa.gov", url: "https://www.nasa.gov/people/margaret-hamilton/" }],
      },
    },
  },
  {
    id: "andrew-ng",
    name: "Andrew Ng",
    dates: "1976–present",
    role: "AI Educator · Stanford, Coursera & DeepLearning.AI",
    category: "ai-pioneer",
    portrait: "/images/minds/andrew-ng.jpg",
    sprite: "/images/shape-nodes/n14.png",
    wingTone: "#3f6f6a",
    sizeScale: 1.14,
    restAngle: -10,
    dimensions: {
      thinking: {
        traits: ["first principles", "systematic experiment", "clean math + code"],
        note: "Ng treats machine learning like iterative engineering diagnosis: measure bias versus variance quickly, trace errors by hand, fix messy data pipelines before tweaking exotic layers, and strip intimidating notation down to plain intuition.",
        sources: [
          { label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" },
          { label: "deeplearning.ai", url: "https://www.deeplearning.ai/" },
        ],
      },
      obsessions: {
        traits: ["democratizing AI", "data-centric AI"],
        note: "Co-founded Google Brain in 2011 and Coursera in 2012 after realizing one online Stanford ML class reached more learners in a semester than he could teach on campus in multiple lifetimes.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      quotes: {
        traits: ["clarity over comfort", "long-horizon vision"],
        note: "\"AI is the new electricity—just as electricity transformed almost every industry a century ago, machine learning will reshape every corner of human work.\"",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      craft: {
        traits: ["data-centric iteration", "real-world deployment"],
        note: "Pioneered both GPU-scaled unsupervised nets (Google Brain's famous YouTube cat detector) and practical agentic workflows through DeepLearning.AI and LandingAI.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Google_Brain" }],
      },
      origins: {
        traits: ["tinkering childhood", "immigrant grit"],
        note: "Born in London and raised between Hong Kong and Singapore, writing simple adaptive neural code at six on his father's computer before studying at CMU, MIT, and Berkeley.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      routines: {
        traits: ["discipline in teaching", "weekend reading bursts"],
        note: "Personally sketches clear chalkboard derivations late at night so beginners across Bangalore, Bhubaneswar, Lagos, and São Paulo never hit opaque academic walls.",
        sources: [{ label: "deeplearning.ai", url: "https://www.deeplearning.ai/" }],
      },
      worldview: {
        traits: ["human-centered AI", "open-education ethos"],
        note: "Views technical education as the strongest lever against AI inequality—calling software builders of every background into shaping real agentic tools.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      habits: {
        traits: ["error analysis", "clear short tutorials"],
        note: "Always starts debugging by reading a hundred mislabeled samples with his own eyes rather than guessing blind hyperparameter sweeps.",
        sources: [{ label: "deeplearning.ai", url: "https://www.deeplearning.ai/" }],
      },
      knowledge: {
        traits: ["reinforcement learning", "statistical learning"],
        note: "Co-developed inverse reinforcement learning with Stuart Russell—teaching robotic helicopters to fly upside-down aerobatics by observing human pilots.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      principles: {
        traits: ["teach clearly", "ship simple baselines"],
        note: "Never hide conceptual gaps behind jargon: build an end-to-end working baseline in two days, then let quantitative metrics guide every refinement.",
        sources: [{ label: "deeplearning.ai", url: "https://www.deeplearning.ai/" }],
      },
      risks: {
        traits: ["institutional pioneer", "early compute bet"],
        note: "Convinced Google executives in 2011 to let him build a distributed deep learning team (Google Brain) and stepped out of tenured teaching lanes to launch Coursera.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Coursera" }],
      },
      quirks: {
        traits: ["blue button-down calm", "eternal classroom enthusiasm"],
        note: "Delivers billion-parameter architectural breakdowns in his unmistakable calm blue button-down voice ending with 'Wait—don't worry if the calculus looks scary, let me show you.'",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      collaboration: {
        traits: ["mentored pioneers", "co-founded institutes"],
        note: "Co-founded Coursera with Daphne Koller, Google Brain with Jeff Dean, and mentored Ian Goodfellow, Pieter Abbeel, and Adam Coates.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      mentors: {
        traits: ["michael jordan & stuart russell", "mentored generations"],
        note: "Studied under Michael I. Jordan at UC Berkeley and Stuart Russell, passing that lucid rigor onward to eight million Coursera ML alumni.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
      curiosity: {
        traits: ["agentic reflection loops", "autonomous helicopters"],
        note: "Moved seamlessly from aerobatic stunt helicopters in 2006 to proving agentic reflection prompts let smaller open models beat giant zero-shot baselines.",
        sources: [{ label: "deeplearning.ai", url: "https://www.deeplearning.ai/the-batch/" }],
      },
      legacy: {
        traits: ["deep learning revolution", "built institutions"],
        note: "Co-founded Google Brain, Coursera, DeepLearning.AI, and AI Fund—teaching modern machine learning directly to millions worldwide.",
        sources: [{ label: "en.wikipedia.org", url: "https://en.wikipedia.org/wiki/Andrew_Ng" }],
      },
    },
  },
];
