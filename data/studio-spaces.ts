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
  externalUrl?: string;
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
      "The Architecture of Attention",
      "The Mind & Media",
      "The Illusion of Understanding",
      "The Ego Trap",
      "The Let Them Theory",
      "Pride, Prejudice & False Impressions",
      "The 5 Love Languages",
      "Soulmates",
    ],
  },
  {
    id: "theories-live-by",
    title: "Theories I Live By",
    topics: [
      "Inat",
      "Yin and Yang",
      "Behaviorism (Watson, Skinner, Pavlov)",
      "Plato (The Tripartite Soul)",
      "Evolution by Natural Selection (Darwin, 1859)",
      "Ikigai (生き甲斐)",
      "Kaizen (改善)",
      "Shifting Baseline Syndrome",
    ],
  },
  {
    id: "companies-empires",
    title: "Companies & Empires",
    topics: [
      "Apple",
      "SpaceX",
      "Zerodha",
      "Lamborghini",
      "The Walton Family",
      "The Y Combinator",
    ],
  },
  {
    id: "history-civilization",
    title: "History & Civilization",
    topics: [
      "Alexander the Great",
      "Julius Caesar",
      "Sumerian Civilization of Mesopotamia (c. 4500–4000 BCE)",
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
      "JEPA (Joint-Embedding Predictive Architecture)",
      "Modern Day Agents (with Examples)",
      "How AI Reshapes Civilization",
    ],
  },
  {
    id: "curiosities",
    title: "Curiosities",
    topics: [
      "The Pills (red, blue, black, white)",
      "Young's Double-Slit Experiment",
    ],
  },
  {
    id: "attention",
    title: "Attention",
    topics: [],
  },
];

export type WritingBlock =
  | { type: "prose"; text: string }
  | { type: "lead"; text: string }
  | { type: "quote"; text: string; attribution?: string }
  | {
      type: "contrast";
      leftLabel: string;
      leftText: string;
      rightLabel: string;
      rightText: string;
    }
  | {
      type: "metric";
      items: ReadonlyArray<{ value: string; label: string }>;
    }
  | {
      type: "steps";
      items: ReadonlyArray<{ step: string; detail: string }>;
    }
  | {
      type: "aphorisms";
      items: ReadonlyArray<{ numeral: string; text: string }>;
    }
  | {
      type: "pairs";
      rows: ReadonlyArray<{ label: string; before: string; after: string }>;
    };

export interface WritingReference {
  title: string;
  author: string;
  venue: string;
  url: string;
  note: string;
}

export interface WritingEssayEntry {
  id: string;
  title: string;
  eta: string;
  styleTag: string;
  bgLight: string;
  bgDark: string;
  curveLight: string;
  curveDark: string;
  blocks: ReadonlyArray<WritingBlock>;
  reference: WritingReference;
}

export const WRITING_ESSAYS: ReadonlyArray<WritingEssayEntry> = [
  {
    id: "art-of-noticing",
    title: "The Art of Noticing",
    eta: "Essay",
    styleTag: "Field Whisper",
    bgLight: "#F6FAF7",
    bgDark: "#0E1612",
    curveLight: "#3F7D5E",
    curveDark: "#69BA92",
    blocks: [
      {
        type: "prose",
        text: "i have this forming hypothesis that design is, at its core, just about noticing things.",
      },
      {
        type: "prose",
        text: "building on this thought, i think everyone is born a designer. anyone can notice. noticing is something anyone can learn and develop.",
      },
      {
        type: "prose",
        text: "the best designers i know just notice things more acutely than the average human. maybe some are naturally predisposed to it, but i believe it's something anyone can become excellent at with practice.",
      },
      {
        type: "prose",
        text: "the more deeply you learn to notice, the more acute your understanding of the world becomes, and the more empathy you develop for both your environment and the humans in said environment.",
      },
      {
        type: "quote",
        text: "attention is the quietest form of care — if more people paid it generously, we'd live in a gentler world.",
      },
    ],
    reference: {
      title: "The Art of Noticing",
      author: "Rob Walker",
      venue: "Knopf / Official Field Guide",
      url: "https://robwalker.net/",
      note: "A practical field guide to training everyday observation and rescuing perception from autopilot.",
    },
  },
  {
    id: "manifestation-vs-overthinking",
    title: "Manifestation vs. Overthinking",
    eta: "Essay",
    styleTag: "Diagnostic Contrast",
    bgLight: "#F9FAFD",
    bgDark: "#10141D",
    curveLight: "#5B74A6",
    curveDark: "#7FA1E3",
    blocks: [
      {
        type: "prose",
        text: "From across a room, the two look identical: someone sitting still, staring past a warm mug, rehearsing a future that has not arrived yet. Inside the skull, though, they pull in opposite directions.",
      },
      {
        type: "contrast",
        leftLabel: "Wishful Manifestation",
        leftText:
          "Pictures the trophy, skips the steep staircase, and tricks the brain into spending celebration energy before a single line of work ships.",
        rightLabel: "Circular Overthinking",
        rightText:
          "Simulates every possible embarrassment in high definition until caution masquerades as wisdom and you never open the editor.",
      },
      {
        type: "prose",
        text: "Psychologist Gabriele Oettingen found something counterintuitive: purely rosy daydreams often lower blood pressure and sap real effort, because the mind mistakes imagination for attainment.",
      },
      {
        type: "lead",
        text: "Conviction isn't optimism without friction. It is seeing the desirable future clearly, naming the exact obstacle standing in front of it, and quietly laying the first brick anyway.",
      },
    ],
    reference: {
      title: "Future thought and behaviour change",
      author: "Gabriele Oettingen",
      venue: "European Review of Social Psychology (2012)",
      url: "https://doi.org/10.1080/10463283.2011.643698",
      note: "Shows why indulging in positive fantasies predicts lower achievement unless paired with concrete mental contrasting.",
    },
  },
  {
    id: "myth-of-learning-code",
    title: "The Myth of Learning to Code Nowadays",
    eta: "Essay",
    styleTag: "Systems Polemic",
    bgLight: "#F5FAFE",
    bgDark: "#0D151C",
    curveLight: "#367BA8",
    curveDark: "#66B2E3",
    blocks: [
      {
        type: "lead",
        text: "Every six months someone announces that learning to code is dead. What actually died was the monopoly of syntax trivia.",
      },
      {
        type: "prose",
        text: "Models can summon working React forms, SQL migrations, and regex spells faster than any human typist. If your definition of programming was remembering parameter orders without documentation, that craft is indeed obsolete.",
      },
      {
        type: "steps",
        items: [
          {
            step: "01. Problem Framing",
            detail:
              "Before a model writes one line, someone must decide what ought to exist and which complexity is accidental.",
          },
          {
            step: "02. Verification Instinct",
            detail:
              "Reading generated code fluently matters even more than writing it from blank pages, because subtle failure modes hide behind confident formatting.",
          },
          {
            step: "03. System Ownership",
            detail:
              "Latency budgets, state boundaries, edge-case race conditions—those stay stubbornly yours at 2 a.m.",
          },
        ],
      },
      {
        type: "prose",
        text: "Skipping fundamentals in the AI era doesn't make you an architect; it turns you into a passenger hoping the autopilot likes the weather.",
      },
    ],
    reference: {
      title: "Software 2.0",
      author: "Andrej Karpathy",
      venue: "Medium / Engineering Essay (2017)",
      url: "https://karpathy.medium.com/software-2-0-a64152b37c35",
      note: "Explains how programming evolves from writing explicit instructions to curating specifications, data, and evaluation loops.",
    },
  },
  {
    id: "getting-one-percent-better",
    title: "Getting 1% Better Every Day",
    eta: "Essay",
    styleTag: "Compounding Math",
    bgLight: "#F8FAF4",
    bgDark: "#12160F",
    curveLight: "#65803D",
    curveDark: "#96B865",
    blocks: [
      {
        type: "prose",
        text: "Grand reinventions almost always collapse by Thursday. You don't lose to laziness; you lose to setting an opening bet that requires heroics every morning.",
      },
      {
        type: "metric",
        items: [
          { value: "37.78×", label: "1.01^365 · daily micro-refinement" },
          { value: "0.03×", label: "0.99^365 · silent daily drift" },
          { value: "~66 days", label: "Median streak to automaticity" },
        ],
      },
      {
        type: "prose",
        text: "The secret hidden inside compounding isn't dramatic intensity—it is boredom tolerance. During week two, the curve looks completely flat. Most people audit their reflection in the mirror after five workouts, see zero change, and renegotiate the standard back down to comfort.",
      },
      {
        type: "prose",
        text: "Make the daily minimum small enough that even on your worst, sleep-deprived Tuesday you still honor the chain. Results arrive late, all at once, disguised as luck.",
      },
    ],
    reference: {
      title: "How are habits formed: Modelling habit formation in the real world",
      author: "Phillippa Lally, Cornelia H. M. van Jaarsveld, Henry W. W. Potts & Jane Wardle",
      venue: "European Journal of Social Psychology, 40(6), 998–1009 (2010)",
      url: "https://doi.org/10.1002/ejsp.674",
      note: "Empirically tracked daily consistency to map how repeated small actions level off into automatic habits (~66 days median).",
    },
  },
  {
    id: "meaning-of-life",
    title: "Meaning of Life",
    eta: "Essay",
    styleTag: "Quiet Meditations",
    bgLight: "#FDFBF5",
    bgDark: "#16130D",
    curveLight: "#B38038",
    curveDark: "#E2AC5E",
    blocks: [
      {
        type: "prose",
        text: "Most answers to the grand question sound suspiciously like greeting cards because people search for a singular hidden password instead of a pattern of living.",
      },
      {
        type: "aphorisms",
        items: [
          {
            numeral: "I.",
            text: "Meaning is rarely found staring at yourself; it shows up quietly in the middle of tending to something larger than your ego—a craft, a friend, an unanswered question.",
          },
          {
            numeral: "II.",
            text: "External scorecards rent out your urgency to strangers. Choose at least two things you would still build cleanly if nobody applauded for ten years.",
          },
          {
            numeral: "III.",
            text: "You do not get to pick whether life includes friction, only which struggles feel worthy of your finite attention.",
          },
        ],
      },
      {
        type: "prose",
        text: "Perhaps a meaningful life isn't a cosmic riddle you solve once—it is noticing what makes an ordinary afternoon feel undeniably alive, and building more of your weeks around that.",
      },
    ],
    reference: {
      title: "The Meaning of Life",
      author: "Thaddeus Metz",
      venue: "Stanford Encyclopedia of Philosophy",
      url: "https://plato.stanford.edu/entries/life-meaning/",
      note: "Maps contemporary philosophical accounts of meaning across purpose, coherence, moral worth, and self-transcendence.",
    },
  },
  {
    id: "on-self-criticism",
    title: "On Self-Criticism",
    eta: "Essay",
    styleTag: "Telemetry Audit",
    bgLight: "#FAF8F6",
    bgDark: "#161412",
    curveLight: "#78675B",
    curveDark: "#B29D8F",
    blocks: [
      {
        type: "prose",
        text: "Ambitious people often defend their harshest inner voice as quality control, terrified that softening it would invite mediocrity. Yet cruelty makes a terrible debugger.",
      },
      {
        type: "pairs",
        rows: [
          {
            label: "Broken Build",
            before: "“I'm careless and not cut out for systems work.”",
            after: "“The state transition had an unguarded race condition; add an invariant check.”",
          },
          {
            label: "Wasted Afternoon",
            before: "“I have zero discipline and always sabotage myself.”",
            after: "“Too many open contexts drained focus early; start tomorrow with one target.”",
          },
        ],
      },
      {
        type: "prose",
        text: "Shame collapses the entire engineering report into an indictment of your character. High standards don't require self-contempt—they need clear telemetry, honest diagnosis, and the willingness to ship the patch tomorrow morning.",
      },
    ],
    reference: {
      title: "Self-Compassion: An Alternative Conceptualization of a Healthy Attitude Toward Oneself",
      author: "Kristin D. Neff",
      venue: "Self and Identity, 2(2), 85–101 (2003)",
      url: "https://doi.org/10.1080/15298860309032",
      note: "Establishes why non-judgmental self-kindness supports accountability and persistence better than harsh self-criticism.",
    },
  },
  {
    id: "commute",
    title: "Commute",
    eta: "Essay",
    styleTag: "Walking Vignette",
    bgLight: "#FCF9F2",
    bgDark: "#17140E",
    curveLight: "#A67C37",
    curveDark: "#DDB062",
    blocks: [
      {
        type: "prose",
        text: "We treat the twenty minutes between two desks as dead transit—dead time to fill immediately with podcasts at 1.5x speed, messages, or checking who replied.",
      },
      {
        type: "quote",
        text: "The stubborn bug you stared at for two hours often untangles itself quietly around the third crosswalk.",
      },
      {
        type: "prose",
        text: "When you move physically without demanding new inputs, the brain switches from narrowed tactical grip to wide associative drift. Loose fragments you didn't realize were related finally bump into each other in mid-air.",
      },
      {
        type: "prose",
        text: "My best ideas rarely arrive while aggressively squinting at a monitor. They show up on unhurried walks home, right when I give the mind enough empty pavement to breathe.",
      },
    ],
    reference: {
      title: "Give your ideas some legs: The positive effect of walking on creative thinking",
      author: "Marily Oppezzo & Daniel L. Schwartz",
      venue: "Journal of Experimental Psychology: Learning, Memory, and Cognition, 40(4), 1142–1152 (2014)",
      url: "https://doi.org/10.1037/a0036577",
      note: "Controlled studies demonstrating that ordinary walking elevates divergent creative idea generation.",
    },
  },
  {
    id: "sharing-feedback",
    title: "Sharing Feedback",
    eta: "Essay",
    styleTag: "Critique Protocol",
    bgLight: "#FDF8F6",
    bgDark: "#18110F",
    curveLight: "#BD5E43",
    curveDark: "#E8896D",
    blocks: [
      {
        type: "lead",
        text: "Withholding honest feedback isn't kindness; it is just sparing yourself thirty seconds of awkwardness at the expense of someone else's months of work.",
      },
      {
        type: "steps",
        items: [
          {
            step: "Aim at the artifact, never the person",
            detail:
              "Critique what sits on the table—clarity, pacing, edge cases—not imagined motives or intelligence.",
          },
          {
            step: "Trade vague discomfort for coordinates",
            detail:
              "“The third transition breaks flow because the eye jumps twice” beats “something feels off.”",
          },
          {
            step: "Preserve agency at the exit",
            detail:
              "Good feedback sharpens the creator's own standard; it shouldn't turn their work into yours.",
          },
        ],
      },
      {
        type: "prose",
        text: "The sharpest collaborators make you feel simultaneously seen and gently challenged—like they care too much about what you're capable of to settle for polite applause.",
      },
    ],
    reference: {
      title: "The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory",
      author: "Avraham N. Kluger & Angelo DeNisi",
      venue: "Psychological Bulletin, 119(2), 254–284 (1996)",
      url: "https://doi.org/10.1037/0033-2909.119.2.254",
      note: "Meta-analysis showing feedback boosts outcomes when directed at the task itself and hurts when it shifts attention onto the ego.",
    },
  },
  {
    id: "giving-compliments",
    title: "Giving Compliments",
    eta: "Essay",
    styleTag: "Human Dispatch",
    bgLight: "#F9F7FD",
    bgDark: "#14111B",
    curveLight: "#7653A8",
    curveDark: "#AC87E3",
    blocks: [
      {
        type: "prose",
        text: "Humans carry an absurdly tight-fisted habit: we silently admire someone's craft, calm energy, or unexpected kindness—and then leave the entire thought locked inside our heads.",
      },
      {
        type: "quote",
        text: "We hesitate to speak sincere praise because we assume it will feel cheesy, while the recipient remembers it for weeks.",
      },
      {
        type: "prose",
        text: "The best compliments aren't generic flattery like “great job.” They carry fingerprints: naming the subtle detail someone spent an extra evening getting right, or telling a friend the exact moment their presence made a hard week lighter.",
      },
      {
        type: "prose",
        text: "Saying good things while people are around to hear them costs zero money, takes twelve seconds, and quietly improves the ambient warmth of every room you walk through.",
      },
    ],
    reference: {
      title: "Insufficiently Complimentary?: Underestimating the Positive Impact of Compliments Creates a Barrier to Expressing Them",
      author: "Xuan Zhao & Nicholas Epley",
      venue: "Journal of Personality and Social Psychology, 121(2), 239–256 (2021)",
      url: "https://doi.org/10.1037/pspa0000278",
      note: "Experiments proving people consistently undervalue how much genuine joy a sincere, specific compliment creates.",
    },
  },
  {
    id: "art-of-staying-calm",
    title: "The Art of Staying Calm",
    eta: "Essay",
    styleTag: "Under Critique",
    bgLight: "#FCF7FA",
    bgDark: "#181016",
    curveLight: "#9D537B",
    curveDark: "#D682B0",
    blocks: [
      {
        type: "prose",
        text: "Anyone looks composed when the room agrees with them. Real composure gets tested in one sharp second: when someone criticizes you in front of others—especially unfairly—and every reflex begs you to fire back.",
      },
      {
        type: "steps",
        items: [
          {
            step: "Absorb the sting without flinching",
            detail:
              "Let the initial defensive spike rise and pass without borrowing your mouth.",
          },
          {
            step: "Separate volume from signal",
            detail:
              "Ask quietly: even if the tone is clumsy or rude, is ten percent of this point actually useful?",
          },
          {
            step: "Answer at your own tempo",
            detail:
              "Lower your cadence rather than matching the heat. Slow clarity wins rooms that shouting loses.",
          },
        ],
      },
      {
        type: "quote",
        text: "Remaining calm under unfair criticism steals fire from hostility without surrendering an inch of dignity.",
      },
      {
        type: "prose",
        text: "Mastering that three-second gap between provocation and reply is one of the highest-leverage skills in both work and life.",
      },
    ],
    reference: {
      title: "Antecedent- and response-focused emotion regulation: Divergent consequences for experience, expression, and physiology",
      author: "James J. Gross",
      venue: "Journal of Personality and Social Psychology, 74(1), 224–237 (1998)",
      url: "https://doi.org/10.1037/0022-3514.74.1.224",
      note: "Demonstrates how reframing a stressor early preserves calm cognition and lowers sympathetic strain compared to reactive suppression.",
    },
  },
  {
    id: "accepting-who-you-are",
    title: "Accepting Who You Are",
    eta: "Essay",
    styleTag: "Quiet Honesty",
    bgLight: "#F5FAF9",
    bgDark: "#0E1716",
    curveLight: "#2D7A78",
    curveDark: "#5ABCB9",
    blocks: [
      {
        type: "prose",
        text: "A surprising share of daily exhaustion doesn't come from hard work—it comes from quietly editing yourself for an invisible room. Trimming away odd curiosities, mimicking calmer temperaments, or chasing goals borrowed cleanly from someone else's timeline.",
      },
      {
        type: "contrast",
        leftLabel: "Borrowed Mask",
        leftText:
          "Spending real energy policing every flaw and pretending to want what looks impressive from the outside.",
        rightLabel: "Unfiltered Ownership",
        rightText:
          "Looking squarely at your actual wiring—sharp obsessions, uneven patience, quiet quirks—without turning them into an apology.",
      },
      {
        type: "prose",
        text: "Accepting yourself isn't a truce with laziness, nor a refusal to outgrow old habits. It is simply ending the civil war before the real work starts. Psychologists note a sharp line between fragile self-esteem—which keeps score off applause—and unconditional self-acceptance.",
      },
      {
        type: "lead",
        text: "Once you stop auditioning for someone else's personality, the energy you used to spend hiding fits cleanly back into building.",
      },
    ],
    reference: {
      title: "Unconditional Self-Acceptance and Psychological Health",
      author: "John M. Chamberlain & David A. F. Haaga",
      venue: "Journal of Rational-Emotive & Cognitive-Behavior Therapy, 19(3), 163–176 (2001)",
      url: "https://doi.org/10.1023/A:1011189416600",
      note: "Demonstrates why stable, non-contingent self-acceptance predicts lower anxiety and steadier resilience than approval-driven self-esteem.",
    },
  },
];

export interface PgEssayItem {
  title: string;
  year?: string;
  url: string;
}

export const PG_ESSAYS: ReadonlyArray<PgEssayItem> = [
  { title: "How Universities Should Prepare Founders", year: "2026", url: "https://paulgraham.com/prepare.html" },
  { title: "How to Earn a Billion Dollars", year: "2026", url: "https://paulgraham.com/earn.html" },
  { title: "How to Convert Between Wealth and Income Tax", year: "2026", url: "https://paulgraham.com/winc.html" },
  { title: "The Brand Age", year: "2026", url: "https://paulgraham.com/brandage.html" },
  { title: "The Shape of the Essay Field", year: "2025", url: "https://paulgraham.com/field.html" },
  { title: "Good Writing", year: "2025", url: "https://paulgraham.com/goodwriting.html" },
  { title: "What to Do", year: "2025", url: "https://paulgraham.com/do.html" },
  { title: "The Origins of Wokeness", year: "2025", url: "https://paulgraham.com/woke.html" },
  { title: "Writes and Write-Nots", year: "2024", url: "https://paulgraham.com/writes.html" },
  { title: "When To Do What You Love", year: "2024", url: "https://paulgraham.com/when.html" },
  { title: "Founder Mode", year: "2024", url: "https://paulgraham.com/foundermode.html" },
  { title: "The Right Kind of Stubborn", year: "2024", url: "https://paulgraham.com/persistence.html" },
  { title: "The Reddits", year: "2024", url: "https://paulgraham.com/reddits.html" },
  { title: "How to Start Google", year: "2024", url: "https://paulgraham.com/google.html" },
  { title: "The Best Essay", year: "2024", url: "https://paulgraham.com/best.html" },
  { title: "Superlinear Returns", year: "2023", url: "https://paulgraham.com/superlinear.html" },
  { title: "How to Do Great Work", year: "2023", url: "https://paulgraham.com/greatwork.html" },
  { title: "How to Get New Ideas", year: "2023", url: "https://paulgraham.com/getideas.html" },
  { title: "The Need to Read", year: "2022", url: "https://paulgraham.com/read.html" },
  { title: "What You (Want to)* Want", year: "2022", url: "https://paulgraham.com/want.html" },
  { title: "Alien Truth", year: "2022", url: "https://paulgraham.com/alien.html" },
  { title: "What I've Learned from Users", year: "2022", url: "https://paulgraham.com/users.html" },
  { title: "Heresy", year: "2022", url: "https://paulgraham.com/heresy.html" },
  { title: "Putting Ideas into Words", year: "2022", url: "https://paulgraham.com/words.html" },
  { title: "Is There Such a Thing as Good Taste?", year: "2021", url: "https://paulgraham.com/goodtaste.html" },
  { title: "Beyond Smart", year: "2021", url: "https://paulgraham.com/smart.html" },
  { title: "Weird Languages", year: "2021", url: "https://paulgraham.com/weird.html" },
  { title: "How to Work Hard", year: "2021", url: "https://paulgraham.com/hwh.html" },
  { title: "A Project of One's Own", year: "2021", url: "https://paulgraham.com/own.html" },
  { title: "Fierce Nerds", year: "2021", url: "https://paulgraham.com/fn.html" },
  { title: "Crazy New Ideas", year: "2021", url: "https://paulgraham.com/newideas.html" },
  { title: "An NFT That Saves Lives", year: "2021", url: "https://paulgraham.com/nft.html" },
  { title: "The Real Reason to End the Death Penalty", year: "2021", url: "https://paulgraham.com/real.html" },
  { title: "How People Get Rich Now", year: "2021", url: "https://paulgraham.com/richnow.html" },
  { title: "Write Simply", year: "2021", url: "https://paulgraham.com/simply.html" },
  { title: "Donate Unrestricted", year: "2021", url: "https://paulgraham.com/donate.html" },
  { title: "What I Worked On", year: "2021", url: "https://paulgraham.com/worked.html" },
  { title: "Earnestness", year: "2020", url: "https://paulgraham.com/earnest.html" },
  { title: "Billionaires Build", year: "2020", url: "https://paulgraham.com/ace.html" },
  { title: "The Airbnbs", year: "2020", url: "https://paulgraham.com/airbnbs.html" },
  { title: "How to Think for Yourself", year: "2020", url: "https://paulgraham.com/think.html" },
  { title: "Early Work", year: "2020", url: "https://paulgraham.com/early.html" },
  { title: "Modeling a Wealth Tax", year: "2020", url: "https://paulgraham.com/wtax.html" },
  { title: "The Four Quadrants of Conformism", year: "2020", url: "https://paulgraham.com/conformism.html" },
  { title: "Orthodox Privilege", year: "2020", url: "https://paulgraham.com/orth.html" },
  { title: "Coronavirus and Credibility", year: "2020", url: "https://paulgraham.com/cred.html" },
  { title: "How to Write Usefully", year: "2020", url: "https://paulgraham.com/useful.html" },
  { title: "Being a Noob", year: "2020", url: "https://paulgraham.com/noob.html" },
  { title: "Haters", year: "2020", url: "https://paulgraham.com/fh.html" },
  { title: "The Two Kinds of Moderate", year: "2019", url: "https://paulgraham.com/mod.html" },
  { title: "Fashionable Problems", year: "2019", url: "https://paulgraham.com/fp.html" },
  { title: "Having Kids", year: "2019", url: "https://paulgraham.com/kids.html" },
  { title: "The Lesson to Unlearn", year: "2019", url: "https://paulgraham.com/lesson.html" },
  { title: "Novelty and Heresy", year: "2019", url: "https://paulgraham.com/nov.html" },
  { title: "The Bus Ticket Theory of Genius", year: "2019", url: "https://paulgraham.com/genius.html" },
  { title: "General and Surprising", year: "2017", url: "https://paulgraham.com/sun.html" },
  { title: "Charisma / Power", year: "2017", url: "https://paulgraham.com/pow.html" },
  { title: "The Risk of Discovery", year: "2017", url: "https://paulgraham.com/disc.html" },
  { title: "How to Make Pittsburgh a Startup Hub", year: "2016", url: "https://paulgraham.com/pgh.html" },
  { title: "Life is Short", year: "2016", url: "https://paulgraham.com/vb.html" },
  { title: "Economic Inequality", year: "2016", url: "https://paulgraham.com/ineq.html" },
  { title: "The Refragmentation", year: "2016", url: "https://paulgraham.com/re.html" },
  { title: "Jessica Livingston", year: "2015", url: "https://paulgraham.com/jessica.html" },
  { title: "A Way to Detect Bias", year: "2015", url: "https://paulgraham.com/bias.html" },
  { title: "Write Like You Talk", year: "2015", url: "https://paulgraham.com/talk.html" },
  { title: "Default Alive or Default Dead?", year: "2015", url: "https://paulgraham.com/aord.html" },
  { title: "Why It's Safe for Founders to Be Nice", year: "2015", url: "https://paulgraham.com/safe.html" },
  { title: "Change Your Name", year: "2015", url: "https://paulgraham.com/name.html" },
  { title: "What Microsoft Is this the Altair Basic of?", year: "2015", url: "https://paulgraham.com/altair.html" },
  { title: "The Ronco Principle", year: "2015", url: "https://paulgraham.com/ronco.html" },
  { title: "What Doesn't Seem Like Work?", year: "2015", url: "https://paulgraham.com/work.html" },
  { title: "Don't Talk to Corp Dev", year: "2015", url: "https://paulgraham.com/corpdev.html" },
  { title: "Let the Other 95% of Great Programmers In", year: "2014", url: "https://paulgraham.com/95.html" },
  { title: "How to Be an Expert in a Changing World", year: "2014", url: "https://paulgraham.com/ecw.html" },
  { title: "How You Know", year: "2014", url: "https://paulgraham.com/know.html" },
  { title: "The Fatal Pinch", year: "2014", url: "https://paulgraham.com/pinch.html" },
  { title: "Mean People Fail", year: "2014", url: "https://paulgraham.com/mean.html" },
  { title: "Before the Startup", year: "2014", url: "https://paulgraham.com/before.html" },
  { title: "How to Raise Money", year: "2013", url: "https://paulgraham.com/fr.html" },
  { title: "Investor Herd Dynamics", year: "2013", url: "https://paulgraham.com/herd.html" },
  { title: "How to Convince Investors", year: "2013", url: "https://paulgraham.com/convince.html" },
  { title: "Do Things that Don't Scale", year: "2013", url: "https://paulgraham.com/ds.html" },
  { title: "Startup Investing Trends", year: "2013", url: "https://paulgraham.com/invtrend.html" },
  { title: "How to Get Startup Ideas", year: "2012", url: "https://paulgraham.com/startupideas.html" },
  { title: "The Hardware Renaissance", year: "2012", url: "https://paulgraham.com/hw.html" },
  { title: "Startup = Growth", year: "2012", url: "https://paulgraham.com/growth.html" },
  { title: "Black Swan Farming", year: "2012", url: "https://paulgraham.com/swan.html" },
  { title: "The Top of My Todo List", year: "2012", url: "https://paulgraham.com/todo.html" },
  { title: "Writing and Speaking", year: "2012", url: "https://paulgraham.com/speak.html" },
  { title: "How Y Combinator Started", year: "2012", url: "https://paulgraham.com/ycstart.html" },
  { title: "Defining Property", year: "2012", url: "https://paulgraham.com/property.html" },
  { title: "Frighteningly Ambitious Startup Ideas", year: "2012", url: "https://paulgraham.com/ambitious.html" },
  { title: "A Word to the Resourceful", year: "2012", url: "https://paulgraham.com/word.html" },
  { title: "Schlep Blindness", year: "2012", url: "https://paulgraham.com/schlep.html" },
  { title: "Snapshot: Viaweb, June 1998", year: "2012", url: "https://paulgraham.com/vw.html" },
  { title: "Why Startup Hubs Work", year: "2011", url: "https://paulgraham.com/hubs.html" },
  { title: "The Patent Pledge", year: "2011", url: "https://paulgraham.com/patentpledge.html" },
  { title: "Subject: Airbnb", year: "2011", url: "https://paulgraham.com/airbnb.html" },
  { title: "Founder Control", year: "2010", url: "https://paulgraham.com/control.html" },
  { title: "Tablets", year: "2010", url: "https://paulgraham.com/tablets.html" },
  { title: "What We Look for in Founders", year: "2010", url: "https://paulgraham.com/founders.html" },
  { title: "The New Funding Landscape", year: "2010", url: "https://paulgraham.com/superangels.html" },
  { title: "Where to See Silicon Valley", year: "2010", url: "https://paulgraham.com/seesv.html" },
  { title: "High Resolution Fundraising", year: "2010", url: "https://paulgraham.com/hiresfund.html" },
  { title: "What Happened to Yahoo", year: "2010", url: "https://paulgraham.com/yahoo.html" },
  { title: "The Future of Startup Funding", year: "2010", url: "https://paulgraham.com/future.html" },
  { title: "The Acceleration of Addictiveness", year: "2010", url: "https://paulgraham.com/addiction.html" },
  { title: "The Top Idea in Your Mind", year: "2010", url: "https://paulgraham.com/top.html" },
  { title: "How to Lose Time and Money", year: "2010", url: "https://paulgraham.com/selfindulgence.html" },
  { title: "Organic Startup Ideas", year: "2010", url: "https://paulgraham.com/organic.html" },
  { title: "Apple's Mistake", year: "2009", url: "https://paulgraham.com/apple.html" },
  { title: "What Startups Are Really Like", year: "2009", url: "https://paulgraham.com/really.html" },
  { title: "Persuade xor Discover", year: "2009", url: "https://paulgraham.com/discover.html" },
  { title: "Post-Medium Publishing", year: "2009", url: "https://paulgraham.com/publishing.html" },
  { title: "The List of N Things", year: "2009", url: "https://paulgraham.com/nthings.html" },
  { title: "The Anatomy of Determination", year: "2009", url: "https://paulgraham.com/determination.html" },
  { title: "What Kate Saw in Silicon Valley", year: "2009", url: "https://paulgraham.com/kate.html" },
  { title: "The Trouble with the Segway", year: "2009", url: "https://paulgraham.com/segway.html" },
  { title: "Ramen Profitable", year: "2009", url: "https://paulgraham.com/ramenprofitable.html" },
  { title: "Maker's Schedule, Manager's Schedule", year: "2009", url: "https://paulgraham.com/makersschedule.html" },
  { title: "A Local Revolution?", year: "2009", url: "https://paulgraham.com/revolution.html" },
  { title: "Why Twitter is a Big Deal", year: "2009", url: "https://paulgraham.com/twitter.html" },
  { title: "The Founder Visa", year: "2009", url: "https://paulgraham.com/foundervisa.html" },
  { title: "Five Founders", year: "2009", url: "https://paulgraham.com/5founders.html" },
  { title: "Relentlessly Resourceful", year: "2009", url: "https://paulgraham.com/relres.html" },
  { title: "How to Be an Angel Investor", year: "2009", url: "https://paulgraham.com/angelinvesting.html" },
  { title: "Why TV Lost", year: "2009", url: "https://paulgraham.com/convergence.html" },
  { title: "Can You Buy a Silicon Valley? Maybe.", year: "2009", url: "https://paulgraham.com/maybe.html" },
  { title: "What I've Learned from Hacker News", year: "2009", url: "https://paulgraham.com/hackernews.html" },
  { title: "Startups in 13 Sentences", year: "2009", url: "https://paulgraham.com/13sentences.html" },
  { title: "Keep Your Identity Small", year: "2009", url: "https://paulgraham.com/identity.html" },
  { title: "After Credentials", year: "2008", url: "https://paulgraham.com/credentials.html" },
  { title: "Could VC be a Casualty of the Recession?", year: "2008", url: "https://paulgraham.com/divergence.html" },
  { title: "The High-Res Society", year: "2008", url: "https://paulgraham.com/highres.html" },
  { title: "The Other Half of \"Artists Ship\"", year: "2008", url: "https://paulgraham.com/artistsship.html" },
  { title: "Why to Start a Startup in a Bad Economy", year: "2008", url: "https://paulgraham.com/badeconomy.html" },
  { title: "A Fundraising Survival Guide", year: "2008", url: "https://paulgraham.com/fundraising.html" },
  { title: "The Pooled-Risk Company Management Company", year: "2008", url: "https://paulgraham.com/prcmc.html" },
  { title: "Cities and Ambition", year: "2008", url: "https://paulgraham.com/cities.html" },
  { title: "Disconnecting Distraction", year: "2008", url: "https://paulgraham.com/distraction.html" },
  { title: "Lies We Tell Kids", year: "2008", url: "https://paulgraham.com/lies.html" },
  { title: "Be Good", year: "2008", url: "https://paulgraham.com/good.html" },
  { title: "Why There Aren't More Googles", year: "2008", url: "https://paulgraham.com/googles.html" },
  { title: "Some Heroes", year: "2008", url: "https://paulgraham.com/heroes.html" },
  { title: "How to Disagree", year: "2008", url: "https://paulgraham.com/disagree.html" },
  { title: "You Weren't Meant to Have a Boss", year: "2008", url: "https://paulgraham.com/boss.html" },
  { title: "A New Venture Animal", year: "2008", url: "https://paulgraham.com/ycombinator.html" },
  { title: "Trolls", year: "2008", url: "https://paulgraham.com/trolls.html" },
  { title: "Six Principles for Making New Things", year: "2008", url: "https://paulgraham.com/newthings.html" },
  { title: "Why to Move to a Startup Hub", year: "2007", url: "https://paulgraham.com/startuphubs.html" },
  { title: "The Future of Web Startups", year: "2007", url: "https://paulgraham.com/webstartups.html" },
  { title: "How to Do Philosophy", year: "2007", url: "https://paulgraham.com/philosophy.html" },
  { title: "News from the Front", year: "2007", url: "https://paulgraham.com/colleges.html" },
  { title: "How Not to Die", year: "2007", url: "https://paulgraham.com/die.html" },
  { title: "Holding a Program in One's Head", year: "2007", url: "https://paulgraham.com/head.html" },
  { title: "Stuff", year: "2007", url: "https://paulgraham.com/stuff.html" },
  { title: "The Equity Equation", year: "2007", url: "https://paulgraham.com/equity.html" },
  { title: "An Alternative Theory of Unions", year: "2007", url: "https://paulgraham.com/unions.html" },
  { title: "The Hacker's Guide to Investors", year: "2007", url: "https://paulgraham.com/guidetoinvestors.html" },
  { title: "Two Kinds of Judgement", year: "2007", url: "https://paulgraham.com/judgement.html" },
  { title: "Microsoft is Dead", year: "2007", url: "https://paulgraham.com/microsoft.html" },
  { title: "Why to Not Not Start a Startup", year: "2007", url: "https://paulgraham.com/notnot.html" },
  { title: "Is It Worth Being Wise?", year: "2007", url: "https://paulgraham.com/wisdom.html" },
  { title: "Learning from Founders", year: "2007", url: "https://paulgraham.com/foundersatwork.html" },
  { title: "How Art Can Be Good", year: "2006", url: "https://paulgraham.com/goodart.html" },
  { title: "The 18 Mistakes That Kill Startups", year: "2006", url: "https://paulgraham.com/startupmistakes.html" },
  { title: "A Student's Guide to Startups", year: "2006", url: "https://paulgraham.com/mit.html" },
  { title: "How to Present to Investors", year: "2006", url: "https://paulgraham.com/investors.html" },
  { title: "Copy What You Like", year: "2006", url: "https://paulgraham.com/copy.html" },
  { title: "The Island Test", year: "2006", url: "https://paulgraham.com/island.html" },
  { title: "The Power of the Marginal", year: "2006", url: "https://paulgraham.com/marginal.html" },
  { title: "Why Startups Condense in America", year: "2006", url: "https://paulgraham.com/america.html" },
  { title: "How to Be Silicon Valley", year: "2006", url: "https://paulgraham.com/siliconvalley.html" },
  { title: "The Hardest Lessons for Startups to Learn", year: "2006", url: "https://paulgraham.com/startuplessons.html" },
  { title: "See Randomness", year: "2006", url: "https://paulgraham.com/randomness.html" },
  { title: "Are Software Patents Evil?", year: "2006", url: "https://paulgraham.com/softwarepatents.html" },
  { title: "6,631,372", year: "2006", url: "https://paulgraham.com/6631327.html" },
  { title: "Why YC", year: "2006", url: "https://paulgraham.com/whyyc.html" },
  { title: "How to Do What You Love", year: "2006", url: "https://paulgraham.com/love.html" },
  { title: "Good and Bad Procrastination", year: "2005", url: "https://paulgraham.com/procrastination.html" },
  { title: "Web 2.0", year: "2005", url: "https://paulgraham.com/web20.html" },
  { title: "How to Fund a Startup", year: "2005", url: "https://paulgraham.com/startupfunding.html" },
  { title: "The Venture Capital Squeeze", year: "2005", url: "https://paulgraham.com/vcsqueeze.html" },
  { title: "Ideas for Startups", year: "2005", url: "https://paulgraham.com/ideas.html" },
  { title: "What I Did this Summer", year: "2005", url: "https://paulgraham.com/sfp.html" },
  { title: "Inequality and Risk", year: "2005", url: "https://paulgraham.com/inequality.html" },
  { title: "After the Ladder", year: "2005", url: "https://paulgraham.com/ladder.html" },
  { title: "What Business Can Learn from Open Source", year: "2005", url: "https://paulgraham.com/opensource.html" },
  { title: "Hiring is Obsolete", year: "2005", url: "https://paulgraham.com/hiring.html" },
  { title: "The Submarine", year: "2005", url: "https://paulgraham.com/submarine.html" },
  { title: "Why Smart People Have Bad Ideas", year: "2005", url: "https://paulgraham.com/bronze.html" },
  { title: "Return of the Mac", year: "2005", url: "https://paulgraham.com/mac.html" },
  { title: "Writing, Briefly", year: "2005", url: "https://paulgraham.com/writing44.html" },
  { title: "Undergraduation", year: "2005", url: "https://paulgraham.com/college.html" },
  { title: "A Unified Theory of VC Suckage", year: "2005", url: "https://paulgraham.com/venturecapital.html" },
  { title: "How to Start a Startup", year: "2005", url: "https://paulgraham.com/start.html" },
  { title: "What You'll Wish You'd Known", year: "2005", url: "https://paulgraham.com/hs.html" },
  { title: "Made in USA", year: "2004", url: "https://paulgraham.com/usa.html" },
  { title: "It's Charisma, Stupid", year: "2004", url: "https://paulgraham.com/charisma.html" },
  { title: "Bradley's Ghost", year: "2004", url: "https://paulgraham.com/polls.html" },
  { title: "A Version 1.0", year: "2004", url: "https://paulgraham.com/laundry.html" },
  { title: "What the Bubble Got Right", year: "2004", url: "https://paulgraham.com/bubble.html" },
  { title: "The Age of the Essay", year: "2004", url: "https://paulgraham.com/essay.html" },
  { title: "The Python Paradox", year: "2004", url: "https://paulgraham.com/pypar.html" },
  { title: "Great Hackers", year: "2004", url: "https://paulgraham.com/gh.html" },
  { title: "Mind the Gap", year: "2004", url: "https://paulgraham.com/gap.html" },
  { title: "How to Make Wealth", year: "2004", url: "https://paulgraham.com/wealth.html" },
  { title: "The Word \"Hacker\"", year: "2004", url: "https://paulgraham.com/gba.html" },
  { title: "What You Can't Say", year: "2004", url: "https://paulgraham.com/say.html" },
  { title: "Filters that Fight Back", year: "2003", url: "https://paulgraham.com/ffb.html" },
  { title: "Hackers and Painters", year: "2003", url: "https://paulgraham.com/hp.html" },
  { title: "If Lisp is So Great", year: "2003", url: "https://paulgraham.com/iflisp.html" },
  { title: "The Hundred-Year Language", year: "2003", url: "https://paulgraham.com/hundred.html" },
  { title: "Why Nerds are Unpopular", year: "2003", url: "https://paulgraham.com/nerds.html" },
  { title: "Better Bayesian Filtering", year: "2003", url: "https://paulgraham.com/better.html" },
  { title: "Design and Research", year: "2003", url: "https://paulgraham.com/desres.html" },
  { title: "A Plan for Spam", year: "2002", url: "https://paulgraham.com/spam.html" },
  { title: "Revenge of the Nerds", year: "2002", url: "https://paulgraham.com/icad.html" },
  { title: "Succinctness is Power", year: "2002", url: "https://paulgraham.com/power.html" },
  { title: "What Languages Fix", url: "https://paulgraham.com/fix.html" },
  { title: "Taste for Makers", year: "2002", url: "https://paulgraham.com/taste.html" },
  { title: "Why Arc Isn't Especially Object-Oriented", url: "https://paulgraham.com/noop.html" },
  { title: "What Made Lisp Different", year: "2001", url: "https://paulgraham.com/diff.html" },
  { title: "The Other Road Ahead", year: "2001", url: "https://paulgraham.com/road.html" },
  { title: "The Roots of Lisp", year: "2001", url: "https://paulgraham.com/rootsoflisp.html" },
  { title: "Five Questions about Language Design", year: "2001", url: "https://paulgraham.com/langdes.html" },
  { title: "Being Popular", year: "2001", url: "https://paulgraham.com/popular.html" },
  { title: "Java's Cover", year: "2001", url: "https://paulgraham.com/javacover.html" },
  { title: "Beating the Averages", year: "2001", url: "https://paulgraham.com/avg.html" },
  { title: "Lisp for Web-Based Applications", url: "https://paulgraham.com/lwba.html" },
  { title: "Programming Bottom-Up", year: "1993", url: "https://paulgraham.com/progbot.html" },
  { title: "This Year We Can End the Death Penalty in California", year: "2016", url: "https://paulgraham.com/prop62.html" },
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
    summary: "Two-pane Notion-style knowledge wiki organized across 8 shelves and 34 flash topics.",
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
    label: "Shape of Minds",
    kind: "flyout",
    summary: "Interactive naturalist butterfly swarm, design specification, per-person .md dossiers, and highlights.",
    subItems: [
      { id: "playground:shape-of-minds", label: "Shape of Minds", subtitle: "Interactive 3D butterfly swarm mapping AI pioneers, tech builders & ancient thinkers." },
      { id: "playground:highlights", label: "Shape of Minds Highlights", subtitle: "Curated quotes, specimens & direct butterfly links across all 30 minds." },
      { id: "playground:design-md", label: "shape-of-minds-design.md", subtitle: "Visual grammar, WebGL paper shader & pigment rules." },
      { id: "playground:data-md", label: "shape-of-minds-data.md", subtitle: "Complete researched dataset, individual <person>.md files & inline editor." },
      { id: "playground:imagination", label: "Imagination Engineering", subtitle: "Why frontier computing belongs alongside art and philosophy." },
    ],
  },
  {
    id: "explorations",
    label: "Explorations",
    kind: "flyout",
    summary: "Interactive experiments, optical shaders, AI agent skills, wallpapers, typography, and quotes.",
    subItems: [
      { id: "explorations:ms-paint", label: "Microsoft Paint", subtitle: "Classic Windows 98 pixel canvas, 16 tools, flood fill, curves & PNG export." },
      { id: "explorations:shader-lab", label: "Shader & Paper Lab", subtitle: "Interactive optical texture, fluted glass, halftone, and grading lab over live paintings." },
      { id: "explorations:agent-builders", label: "Agent Builders", subtitle: "Skills, plugins, and MCP tools I actually use — Poteto, Superpowers, Ponytail, and more." },
      { id: "explorations:wallpapers", label: "Desktop Wallpapers", subtitle: "Curated high-res paintings with desktop & phone crop previews." },
      { id: "explorations:quotes", label: "Quotes", subtitle: "A quiet editorial wall of collected lines and margin notes." },
      { id: "explorations:typeface", label: "Typeface", subtitle: "Live specimen board for editorial typography." },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    kind: "flyout",
    summary: "Fast, focused interactive utilities for AI builders, writers, and designers.",
    subItems: [
      { id: "tools:attention-visualizer", label: "Attention Visualizer", subtitle: "Interactive Transformer self-attention heads & math explorer." },
      { id: "tools:x-preview", label: "X Card Preview", subtitle: "Live X avatar sync, Light/Dim/Dark themes, fold checker & OG card tester." },
      { id: "tools:token-cost-lab", label: "LLM Token & Cost Lab", subtitle: "Live token chunks, context-window meter & API cost comparison." },
      { id: "tools:color-contrast", label: "Color & Contrast Studio", subtitle: "Extract image palettes, verify WCAG AA/AAA ratios & export tokens." },
      { id: "tools:markdown-thread", label: "Markdown & Thread Formatter", subtitle: "Clean up drafts, export Markdown & auto-split into 280-char X threads." },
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
    summary: "Games, shows, emoji & GIF museums, movie nights, and photography.",
    subItems: [
      { id: "more:portal-2", group: "Games", label: "Portal 2", subtitle: "Spatial puzzles, dry comedy & aperture physics.", externalUrl: "https://www.thinkwithportals.com/" },
      { id: "more:factorio", group: "Games", label: "Factorio", subtitle: "Logistics, throughput bottlenecks & automation systems.", externalUrl: "https://www.factorio.com/" },
      { id: "more:hollow-knight", group: "Games", label: "Hollow Knight", subtitle: "Hand-drawn ruins, tight combat & Hallownest lore.", externalUrl: "https://www.hollowknight.com/" },
      { id: "more:dark", group: "Shows", label: "Dark", subtitle: "Deterministic time loops in Winden & family trees." },
      { id: "more:sex-education", group: "Shows", label: "Sex Education", subtitle: "Candid coming-of-age empathy, wit & Moordale chaos." },
      { id: "more:slack-emojis", group: "Visual & Emoji Museums", label: "Slack emojis", subtitle: "Custom workspace emoji shelf & reaction pairings." },
      { id: "more:emoticons", group: "Visual & Emoji Museums", label: "Emoticons", subtitle: "Favorite text kaomoji & classic emoticons." },
      { id: "more:ios-emojis", group: "Visual & Emoji Museums", label: "iOS emojis", subtitle: "Emoji reference organized by mood & expression." },
      { id: "more:favorite-gifs", group: "Visual & Emoji Museums", label: "Favorite GIFs", subtitle: "Reaction library & hypnotic kinetic loops." },
      { id: "more:movie-nights", group: "Writing & Meta", label: "Movie nights", subtitle: "Four films from my shelf worth rewatching together." },
      { id: "more:photography", group: "Writing & Meta", label: "Photography", subtitle: "" },
      { id: "more:sitemap", group: "Writing & Meta", label: "Sitemap", subtitle: "Full structure of the portfolio codebase. Clickable routes navigate in-app." },
      { id: "more:reading-stack", group: "Shelves & Toys", label: "Reading Stack", subtitle: "Anti-Goodreads bookshelf with blunt one-liners and quotes." },
      { id: "more:scent-catalog", group: "Shelves & Toys", label: "Scent Catalog", subtitle: "Minimalist museum archive for my fragrance rotation." },
      { id: "more:rcb-copium", group: "Shelves & Toys", label: "RCB Copium Meter", subtitle: "Deadpan laboratory gauge for seasonal qualification optimism." },
    ],
  },
];

export interface PodcastEpisodeEntry {
  id: string;
  title: string;
  show: string;
  thumb: string;
  url: string;
}

export const PODCAST_EPISODES: ReadonlyArray<PodcastEpisodeEntry> = [
  {
    id: "nk-altman",
    title: "Sam Altman x Nikhil Kamath: How to Win When AI Changes Everything | People by WTF",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-altman.jpg",
    url: "https://www.youtube.com/watch?v=SfOaZIGJ_gs",
  },
  {
    id: "lex-karpathy",
    title: "Andrej Karpathy: Tesla AI, Self-Driving, Optimus, Aliens, and AGI | Lex Fridman Podcast #333",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-karpathy.jpg",
    url: "https://www.youtube.com/watch?v=cdiD-9MMpb0",
  },
  {
    id: "rs-mallya",
    title: "Vijay Mallya Podcast: Rise & Downfall Of Kingfisher Airlines, Loans & RCB | FO364",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-mallya.jpg",
    url: "https://www.youtube.com/watch?v=MdeQMVBuGgY",
  },
  {
    id: "hl-habits",
    title: "The Science of Making & Breaking Habits",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-habits.jpg",
    url: "https://www.youtube.com/watch?v=Wcs2PFz5q6g",
  },
  {
    id: "doac-klopp",
    title: "Jürgen Klopp: Would You Go Back To Manage LFC...? The Real Reason I Fell In Love With Liverpool!",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-klopp.jpg",
    url: "https://www.youtube.com/watch?v=UMy6GESNkDc",
  },
  {
    id: "ah-99",
    title: "How to Get Ahead of 99% of People",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-99.jpg",
    url: "https://www.youtube.com/watch?v=Nh8Oc7ERdIU",
  },
  {
    id: "lex-dhh",
    title: "DHH: Future of Programming, AI, Agentic Engineering, Vibe Coding & Linux | Lex Fridman Podcast #501",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-dhh.jpg",
    url: "https://www.youtube.com/watch?v=NYFGCESmikA",
  },
  {
    id: "rs-nuclear",
    title: "Inside America's Most Secret Base | Aircraft, Testing, Secrecy | Annie Jacobsen | FO581",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-nuclear.jpg",
    url: "https://www.youtube.com/watch?v=qa31tANX0tU",
  },
  {
    id: "nk-modi",
    title: "People with The Prime Minister Shri Narendra Modi x Nikhil Kamath | Episode 6",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-modi.jpg",
    url: "https://www.youtube.com/watch?v=yTMYtcQLLaw",
  },
  {
    id: "doac-2027",
    title: "Passive Income Experts: Nobody Sees This 2027 Opportunity Yet! | Daniel Priestley & Chris Koerner",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-2027.jpg",
    url: "https://www.youtube.com/watch?v=xxu6uc6Xxdc",
  },
  {
    id: "hl-dopamine",
    title: "Controlling Your Dopamine for Motivation, Focus & Satisfaction",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-dopamine.jpg",
    url: "https://www.youtube.com/watch?v=XeN6eGO6FVQ",
  },
  {
    id: "ah-offer",
    title: "How To Craft A $100M Offer In 6 Minutes",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-offer.jpg",
    url: "https://www.youtube.com/watch?v=9htyfIZ9iPk",
  },
  {
    id: "nk-upi",
    title: "If UPI Is Free, Who Pays for It? | PhonePe, Razorpay & NPCI | WTF is Payments?",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-upi.jpg",
    url: "https://www.youtube.com/watch?v=hBvInWQWpZ0",
  },
  {
    id: "lex-hassabis",
    title: "Demis Hassabis: DeepMind - AI, Superintelligence & the Future of Humanity | Lex Fridman Podcast #299",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-hassabis.jpg",
    url: "https://www.youtube.com/watch?v=Gfr50f6ZBvo",
  },
  {
    id: "rs-altman",
    title: "Sam Altman On AI Revolution, Superintelligence & Future Of Humanity | FO583",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-altman.jpg",
    url: "https://www.youtube.com/watch?v=TjPPIf-M6KE",
  },
  {
    id: "doac-phone",
    title: "Neuroscientist Dr Sahar Yousef: How to Break Phone Addiction and Focus",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-phone.jpg",
    url: "https://www.youtube.com/watch?v=yePLuwL3FbM",
  },
  {
    id: "hl-sleep",
    title: "Master Your Sleep & Be More Alert When Awake",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-sleep.jpg",
    url: "https://www.youtube.com/watch?v=nm1TxQj9IsQ",
  },
  {
    id: "ah-service",
    title: "How to Get Rich for Service-Based Businesses (Thank Me Later)",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-service.jpg",
    url: "https://www.youtube.com/watch?v=mRlSb0O5QNU",
  },
  {
    id: "nk-nilekani",
    title: "Nikhil Kamath x Nandan Nilekani | People by WTF | Ep #3",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-nilekani.jpg",
    url: "https://www.youtube.com/watch?v=YqdJSu1DX48",
  },
  {
    id: "lex-neuralink",
    title: "Elon Musk: Neuralink and the Future of Humanity | Lex Fridman Podcast #438",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-neuralink.jpg",
    url: "https://www.youtube.com/watch?v=Kbk9BiPhm7o",
  },
  {
    id: "rs-sinek",
    title: "Simon Sinek on India's Future, Trust Crisis, Gen Z Burnout, Anxiety & AI Friends | FO476",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-sinek.jpg",
    url: "https://www.youtube.com/watch?v=etgQjtdNEtc",
  },
  {
    id: "doac-2037",
    title: "Ex-Google Exec: What Happens Between Now And 2037 Will Shock You | Mo Gawdat",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-2037.jpg",
    url: "https://www.youtube.com/watch?v=S9a1nLw70p0",
  },
  {
    id: "hl-caffeine",
    title: "Using Caffeine to Optimize Mental & Physical Performance",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-caffeine.jpg",
    url: "https://www.youtube.com/watch?v=iw97uvIge7c",
  },
  {
    id: "ah-money",
    title: "42 Recession Proof Money Hacks",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-money.jpg",
    url: "https://www.youtube.com/watch?v=rp1PzCxj3eU",
  },
  {
    id: "lex-bezos",
    title: "Jeff Bezos: Amazon and Blue Origin | Lex Fridman Podcast #405",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-bezos.jpg",
    url: "https://www.youtube.com/watch?v=DcWqzZ3I2cY",
  },
  {
    id: "nk-aiboom",
    title: "Who's Paying for the AI Boom—and Can It Last? | WTF is AI?",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-aiboom.jpg",
    url: "https://www.youtube.com/watch?v=YU-RrDdyx34",
  },
  {
    id: "rs-jaishankar",
    title: "India, Geopolitics, International Relations, US Visa & PM Modi | Dr S Jaishankar | FO176",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-jaishankar.jpg",
    url: "https://www.youtube.com/watch?v=Q3mlNjnRO8w",
  },
  {
    id: "doac-10k",
    title: "Passive Income Expert: How To Make $10k Per Month In 90 Days! | Chris Koerner",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-10k.jpg",
    url: "https://www.youtube.com/watch?v=4QLWlcneJig",
  },
  {
    id: "hl-memory",
    title: "Understand & Improve Memory Using Science-Based Tools",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-memory.jpg",
    url: "https://www.youtube.com/watch?v=U6dnOVth7-I",
  },
  {
    id: "ah-outlearn",
    title: "You're Not Behind: My System for Outlearning Everyone",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-outlearn.jpg",
    url: "https://www.youtube.com/watch?v=3Ju1I37jWUM",
  },
  {
    id: "lex-modi",
    title: "Narendra Modi: Prime Minister of India - Power, Democracy, War & Peace | Lex Fridman Podcast #460",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-modi.jpg",
    url: "https://www.youtube.com/watch?v=ZPUtA3W-7_I",
  },
  {
    id: "rs-grant",
    title: "How to Read People, Build Trust & Choose Better Friends | Adam Grant | FO576",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-grant.jpg",
    url: "https://www.youtube.com/watch?v=khp7AnOJn8g",
  },
  {
    id: "doac-carr",
    title: "Jimmy Carr: \"There's A Crisis Going On With Men!\"",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-carr.jpg",
    url: "https://www.youtube.com/watch?v=uHLAazKUU68",
  },
  {
    id: "nk-ranbir",
    title: "Nikhil Kamath x Ranbir Kapoor | People by WTF Ep #2",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-ranbir.jpg",
    url: "https://www.youtube.com/watch?v=fEnwMyHejtQ",
  },
  {
    id: "hl-sleeptoolkit",
    title: "Sleep Toolkit: Tools for Optimizing Sleep & Sleep-Wake Timing",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-sleeptoolkit.jpg",
    url: "https://www.youtube.com/watch?v=h2aWYjSA1Jc",
  },
  {
    id: "ah-value",
    title: "Alex Hormozi's Value Equation & How to Generating 100M Offers | Part 2",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-value.jpg",
    url: "https://www.youtube.com/watch?v=A53JTxlm7pM",
  },
  {
    id: "nk-gates",
    title: "Nikhil Kamath x Bill Gates | People by WTF | Ep. #1",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-gates.jpg",
    url: "https://www.youtube.com/watch?v=ckNEdxQ0Tc0",
  },
  {
    id: "doac-mo",
    title: "Ex-Google Officer: You Only Have 3 Years Left Before It Hits! | Mo Gawdat",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-mo.jpg",
    url: "https://www.youtube.com/watch?v=RwlgFC6S-OE",
  },
  {
    id: "rs-imf",
    title: "Ex-IMF Chief: The Truth About US Debt, Pakistan Loans & Inflation | Gita Gopinath | FO585",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-imf.jpg",
    url: "https://www.youtube.com/watch?v=dNIef2fGLQY",
  },
  {
    id: "lex-altman",
    title: "Sam Altman: OpenAI CEO on GPT-4, ChatGPT, and the Future of AI | Lex Fridman Podcast #367",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-altman.jpg",
    url: "https://www.youtube.com/watch?v=L_Guz73e6fw",
  },
  {
    id: "hl-goals",
    title: "The Science of Setting & Achieving Goals",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-goals.jpg",
    url: "https://www.youtube.com/watch?v=t1F7EEGPQwo",
  },
  {
    id: "ah-cringe",
    title: "Your First Attempts Will Be Cringe (And That's the Point)",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-cringe.jpg",
    url: "https://www.youtube.com/watch?v=w8EDIVLqQU8",
  },
  {
    id: "nk-longevity",
    title: "Ep #21 | WTF is Longevity? | Nikhil ft. Nithin Kamath, Bryan Johnson, Prashanth & Jitendra",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-longevity.jpg",
    url: "https://www.youtube.com/watch?v=fEUoJSTYtyc",
  },
  {
    id: "doac-lie",
    title: "Psychopath Expert: Why Their Happy Smile Is A Massive Warning Sign! | Leanne ten Brinke",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-lie.jpg",
    url: "https://www.youtube.com/watch?v=AcK_zgJjnoo",
  },
  {
    id: "rs-obl",
    title: "How Osama Bin Laden Built a Terror Network & 9/11 | Aimen Dean | FO550",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-obl.jpg",
    url: "https://www.youtube.com/watch?v=zN_lhtJFsgg",
  },
  {
    id: "lex-rome",
    title: "Gregory Aldrete: The Roman Empire - Rise and Fall of Ancient Rome | Lex Fridman Podcast #443",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-rome.jpg",
    url: "https://www.youtube.com/watch?v=DyoVVSggPjY",
  },
  {
    id: "hl-alcohol",
    title: "What Alcohol Does to Your Body, Brain & Health",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-alcohol.jpg",
    url: "https://www.youtube.com/watch?v=DkS1pkKpILY",
  },
  {
    id: "ah-hard",
    title: "How to Force Yourself to Be Consistent and Do Hard Things",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-hard.jpg",
    url: "https://www.youtube.com/watch?v=WOZGZK7K-Jo",
  },
  {
    id: "nk-vc",
    title: "Ep #9 | WTF is Venture Capital? Ft. Nikhil, Nithin, Rajan A., Prashanth P. & Karthik R.",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-vc.jpg",
    url: "https://www.youtube.com/watch?v=zCTm1wHcfkI",
  },
  {
    id: "doac-vitd",
    title: "Vitamin D Expert: The Supplement World Is Giving The WRONG Advice! | Dr Stasha Gominak",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-vitd.jpg",
    url: "https://www.youtube.com/watch?v=BbGv7GTbRN8",
  },
  {
    id: "rs-greene",
    title: "The Psychology Of Seduction: How To Become Impossible To Ignore | Robert Greene | FO565",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-greene.jpg",
    url: "https://www.youtube.com/watch?v=p4qPp_3_f2Y",
  },
  {
    id: "lex-mrbeast",
    title: "MrBeast: Future of YouTube, Twitter, TikTok, and Instagram | Lex Fridman Podcast #351",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-mrbeast.jpg",
    url: "https://www.youtube.com/watch?v=Z3_PwvvfxIU",
  },
  {
    id: "hl-creativity",
    title: "Optimize Your Learning & Creativity With Science-Based Tools",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-creativity.jpg",
    url: "https://www.youtube.com/watch?v=uuP-1ioh4LY",
  },
  {
    id: "ah-suffering",
    title: "Suffering Is a Fixed Cost of Life",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-suffering.jpg",
    url: "https://www.youtube.com/watch?v=h5B8X_ul9go",
  },
  {
    id: "nk-pharma",
    title: "Two Pharma Giants Who'd Never Met | Mankind & Dr. Reddy's | WTF is Pharma?",
    show: "Nikhil Kamath",
    thumb: "/images/podcasts/episodes/nk-pharma.jpg",
    url: "https://www.youtube.com/watch?v=WMRO9dvD5T0",
  },
  {
    id: "doac-house",
    title: "Passive Income Expert: Buying A House Makes You Poorer Than Renting!",
    show: "The Diary Of A CEO",
    thumb: "/images/podcasts/episodes/doac-house.jpg",
    url: "https://www.youtube.com/watch?v=FoeQUNASmTU",
  },
  {
    id: "rs-billionaires",
    title: "Psychology Of Billionaires, Extreme Ambition & Secrets Of Success | Joe Hudson | FO586",
    show: "Figuring Out · Raj Shamani",
    thumb: "/images/podcasts/episodes/rs-billionaires.jpg",
    url: "https://www.youtube.com/watch?v=g9zGQdrAlMw",
  },
  {
    id: "lex-zuck",
    title: "Mark Zuckerberg: First Interview in the Metaverse | Lex Fridman Podcast #398",
    show: "Lex Fridman Podcast",
    thumb: "/images/podcasts/episodes/lex-zuck.jpg",
    url: "https://www.youtube.com/watch?v=MVYrJJNdrEg",
  },
  {
    id: "hl-timing",
    title: "Timing Light, Food, & Exercise for Better Sleep, Energy & Mood | Dr. Samer Hattar",
    show: "Huberman Lab",
    thumb: "/images/podcasts/episodes/hl-timing.jpg",
    url: "https://www.youtube.com/watch?v=oUu3f0ETMJQ",
  },
  {
    id: "ah-effort",
    title: "It Took Me 36 Years to Realize What I'll Tell You in 26 Minutes…",
    show: "The Game · Alex Hormozi",
    thumb: "/images/podcasts/episodes/ah-effort.jpg",
    url: "https://www.youtube.com/watch?v=_KlZoPxbStk",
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
