export interface PhilosopherEntry {
  name: string;
  years: string;
  bio: string;
  image: string;
  portraitLabel: string;
}

export type StudyBlock =
  | { kind: "lead"; text: string }
  | { kind: "prose"; text: string }
  | { kind: "quote"; text: string }
  | {
      kind: "split";
      left: { label: string; body: string };
      right: { label: string; body: string };
    }
  | {
      kind: "rows";
      items: ReadonlyArray<{ label: string; text: string }>;
    }
  | {
      kind: "sequence";
      steps: ReadonlyArray<string>;
      caption?: string;
    }
  | {
      kind: "metric";
      value: string;
      caption: string;
    }
  | { kind: "footnote"; text: string }
  | {
      kind: "figure";
      image: string;
      alt: string;
      caption?: string;
    }
  | {
      kind: "philosophers";
      entries: ReadonlyArray<PhilosopherEntry>;
    };

export interface StudyArticleReport {
  topic: string;
  heading?: string;
  shelf: string;
  number: string;
  createdAgo?: string;
  showHeroPlate?: boolean;
  tagline?: string;
  image: string;
  imageStyleLabel: string;
  imageCaption: string;
  blocks: ReadonlyArray<StudyBlock>;
}

export const MIND_HEART_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "The Architecture of Attention",
    shelf: "The Mind & the Heart",
    number: "01",
    tagline:
      "The measure of a good system isn't how smart it looks, but how rarely you have to think about it.",
    image: "/images/study/architecture-of-attention.jpg",
    imageStyleLabel: "Plate 01 · Isometric Architectural Blueprint",
    imageCaption:
      "Subtraction over clutter: stripping away maze-like friction leaves one calm sunlit path straight to deep work.",
    blocks: [
      {
        kind: "lead",
        text: "Attention is our scarcest resource, yet we constantly break it with notifications, meetings, and switching between tasks. Most of the time, the problem isn't willpower—it's architecture.",
      },
      {
        kind: "prose",
        text: "Every messy folder setup, extra tag, or complicated tool forces tiny decisions that quietly drain your brain before the real work even starts. The best systems aren't clever; they are simple, obvious, and built by taking things away rather than adding more.",
      },
      {
        kind: "prose",
        text: "When you use helpful limits instead of endless options, your tools fade into the background and leave your mind free for deep work. In the end, the measure of a good system isn't how smart it looks, but how rarely you have to think about it.",
      },
    ],
  },
  {
    topic: "The Mind & Media",
    shelf: "The Mind & the Heart",
    number: "02",
    tagline:
      "Set clear boundaries and choose what genuinely deserves your attention.",
    image: "/images/study/mind-and-media.jpg",
    imageStyleLabel: "Plate 02 · Risograph & Woodcut Editorial Print",
    imageCaption:
      "Closing the endless algorithmic floodgate leaves room for quiet, lasting thought.",
    blocks: [
      {
        kind: "prose",
        text: "Media does not just inform us; it shapes how we think. Many feeds are designed to hold our attention, favouring what is new, emotional or socially rewarding.",
      },
      {
        kind: "prose",
        text: "With no natural end, we keep scrolling, stimulated but rarely satisfied. Over time, we skim more, reflect less and slowly start seeing the exact same ideas repeated back to us.",
      },
      {
        kind: "quote",
        text: "The answer is not to abandon the digital world, but to set deliberate walls around your mental diet.",
      },
    ],
  },
  {
    topic: "The Illusion of Understanding",
    shelf: "The Mind & the Heart",
    number: "03",
    tagline:
      "If I cannot explain an idea simply, in my own words, I have only met its surface.",
    image: "/images/study/illusion-of-understanding.jpg",
    imageStyleLabel: "Plate 03 · Renaissance Sepia Cutaway Plate",
    imageCaption:
      "Familiarity polishes the outer glass; true understanding traces every hidden gear when something breaks.",
    blocks: [
      {
        kind: "prose",
        text: "We often mistake familiarity for comprehension. We unlock a phone, nod along to a fluent explanation, or watch a tool spit out an answer—and quietly assume we know how the machine actually thinks.",
      },
      {
        kind: "prose",
        text: "Psychologists call this the illusion of explanatory depth: our certainty holds together nicely right up until someone asks how a single piece connects underneath. Instant answers make it dangerously easy to skip the question \"why?\"",
      },
      {
        kind: "footnote",
        text: "Real understanding reveals itself the afternoon something breaks and you have to trace the cause yourself.",
      },
    ],
  },
  {
    topic: "The Ego Trap",
    shelf: "The Mind & the Heart",
    number: "04",
    tagline:
      "Defending an image consumes the exact energy you need for genuine growth.",
    image: "/images/study/ego-trap.jpg",
    imageStyleLabel: "Plate 04 · Surrealist Gouache & Oil Painting",
    imageCaption:
      "Heavy armor and a gilded mirror block feedback while the unarmored beginner walks straight up the open path.",
    blocks: [
      {
        kind: "prose",
        text: "Ego rarely arrives as loud arrogance. More often it shows up quietly—as the urge to look smart in a room, the discomfort of admitting ignorance, or the reflex to defend an idea merely because you spoke it first.",
      },
      {
        kind: "prose",
        text: "When identity fuses with being right, feedback feels like assault and beginner mistakes feel like humiliation. You end up staring into a mirror, guarding a fragile portrait, with your back turned to the open world waiting to teach you.",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Being right vs. getting it right",
            text: "Ego wants to win the argument; curiosity wants to find what actually holds.",
          },
          {
            label: "Fear of the beginner",
            text: "Refusing to ask elementary questions keeps you stranded at the edge of mastery.",
          },
          {
            label: "No armor required",
            text: "The less energy you spend guarding status, the faster you learn.",
          },
        ],
      },
    ],
  },
  {
    topic: "The Let Them Theory",
    shelf: "The Mind & the Heart",
    number: "05",
    tagline:
      "Letting go is not apathy or tolerating disrespect—it is directing energy solely toward where you have a voice.",
    image: "/images/study/let-them-theory.jpg",
    imageStyleLabel: "Plate 05 · Japanese Sumi-e Ink & Washi Wash",
    imageCaption:
      "Open hands release tangled control strings while quiet river stones anchor your own peace.",
    blocks: [
      {
        kind: "prose",
        text: "So much quiet exhaustion comes from trying to choreograph what other people think or do—replaying conversations at night, fishing for closure, hoping someone changes their mind.",
      },
      {
        kind: "split",
        left: {
          label: "I · Let Them",
          body: "If someone misunderstands you, leaves you out, or chooses a different road, release the urge to script their behavior.",
        },
        right: {
          label: "II · Let Me",
          body: "Claim full stewardship over your response, your boundaries, your standards, and the calm you refuse to trade.",
        },
      },
    ],
  },
  {
    topic: "Pride, Prejudice & False Impressions",
    shelf: "The Mind & the Heart",
    number: "06",
    tagline:
      "Treat first impressions as rough pencil drafts rather than final stone.",
    image: "/images/study/pride-and-prejudice.jpg",
    imageStyleLabel: "Plate 06 · Tracing-Vellum & Watercolor Collage",
    imageCaption:
      "Peeling back a stiff monochrome first sketch reveals the living warmth of the person underneath.",
    blocks: [
      {
        kind: "lead",
        text: "We sentence strangers in three seconds flat. One guarded look, one awkward hesitation, one stray remark hardens into a complete biography.",
      },
      {
        kind: "prose",
        text: "Jane Austen saw how swiftly those twin impulses trap us: prejudice sprints to a verdict before evidence arrives, and pride refuses to revise it once spoken. Before long, we are conversing with our own caricature instead of the person standing right in front of us.",
      },
      {
        kind: "footnote",
        text: "Hold every first impression lightly—leave room to be surprised.",
      },
    ],
  },
  {
    topic: "The 5 Love Languages",
    shelf: "The Mind & the Heart",
    number: "07",
    tagline:
      "Affection misfires when generosity arrives in a dialect the other heart cannot read.",
    image: "/images/study/five-love-languages.jpg",
    imageStyleLabel: "Plate 07 · Mid-Century Bauhaus Signal Poster",
    imageCaption:
      "Five distinct emotional frequencies tuning two separate dials into one readable broadcast.",
    blocks: [
      {
        kind: "prose",
        text: "Two people can care deeply for one another while both feel strangely unseen—one waiting quietly for spoken affirmation while the other fixes broken things around the house. Gary Chapman mapped care into five distinct dialects so affection stops getting lost in translation:",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Words of Affirmation",
            text: "Spoken gratitude, encouragement, and honest appreciation.",
          },
          {
            label: "Quality Time",
            text: "Undivided presence with phones turned face-down.",
          },
          {
            label: "Receiving Gifts",
            text: "Small tangible reminders that say I noticed and thought of you.",
          },
          {
            label: "Acts of Service",
            text: "Quiet practical help that lightens another person's load.",
          },
          {
            label: "Physical Touch",
            text: "Warmth, comfort, and grounded closeness.",
          },
        ],
      },
    ],
  },
  {
    topic: "Soulmates",
    shelf: "The Mind & the Heart",
    number: "08",
    tagline:
      "A lasting bond isn't effortless magic stumbled upon by luck—it is patient joinery.",
    image: "/images/study/soulmates.jpg",
    imageStyleLabel: "Plate 08 · Limestone, Walnut Joinery & Kintsugi Diorama",
    imageCaption:
      "Two distinct rough stones repaired in gold and bridged together with patient craft.",
    blocks: [
      {
        kind: "prose",
        text: "Romantic myth insists a pre-made puzzle piece is waiting somewhere out there—someone requiring zero friction, zero translation, and zero daily maintenance. We scan crowded rooms hoping for instant lightning instead of noticing what real devotion looks like.",
      },
      {
        kind: "quote",
        text: "Soulmates are not discovered finished. They are crafted.",
      },
      {
        kind: "prose",
        text: "Two flawed, distinct lives learn each other's silences, repair honest disagreements without keeping score, and keep choosing one another on ordinary Tuesdays long after fireworks fade. Friction is not proof of mismatch; it is simply where shared architecture gets built.",
      },
    ],
  },
];

export const THEORIES_I_LIVE_BY_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "Inat",
    shelf: "Theories I Live By",
    number: "01",
    tagline:
      "Quiet, stubborn poise that refuses to fold simply because the room wrote you off.",
    image: "/images/study/inat.jpg",
    imageStyleLabel: "Plate 01 · Carved Crimson & Obsidian Balkan Woodblock Print",
    imageCaption:
      "Volleys of doubt strike an unyielding anvil only to kindle an incandescent torch of resolve.",
    blocks: [
      {
        kind: "lead",
        text: "Pronounced EE-nat, this old Balkan idea has no clean English twin: it is proud defiance laced with dry resolve—what stiffens your spine the instant someone smiles and doubts you.",
      },
      {
        kind: "prose",
        text: "Spite left unchecked burns only the person holding it. Refined into steady craft, however, Inat performs quiet alchemy: it borrows condescension and turns it into unhurried, unmistakable proof.",
      },
      {
        kind: "quote",
        text: "Never debate a doubter when finished work can make the room silent.",
      },
    ],
  },
  {
    topic: "Yin and Yang",
    shelf: "Theories I Live By",
    number: "02",
    tagline:
      "Apparent opposites do not battle for dominance—they take turns keeping everything alive.",
    image: "/images/study/yin-and-yang.jpg",
    imageStyleLabel: "Plate 02 · Song-Dynasty Celadon Porcelain & Basalt Relief",
    imageCaption:
      "Interlocking celadon glaze and volcanic stone, each cradling an opposing pearl at its core.",
    blocks: [
      {
        kind: "prose",
        text: "Most burnout traces back to pushing one virtue until it forgets its counterweight. Speed without stillness dissolves into frantic busyness; caution without audacity turns stagnant.",
      },
      {
        kind: "split",
        left: {
          label: "Yang · Motion",
          body: "Focus, bold execution, analytical rigor, and visible ambition—always carrying a quiet pocket of rest inside.",
        },
        right: {
          label: "Yin · Stillness",
          body: "Solitude, patience, listening, and recovery—gathering clarity so your next move lands clean.",
        },
      },
      {
        kind: "footnote",
        text: "Equilibrium is never frozen balance; it is knowing which season this hour belongs to.",
      },
    ],
  },
  {
    topic: "Behaviorism (Watson, Skinner, Pavlov)",
    shelf: "Theories I Live By",
    number: "03",
    tagline:
      "We obey our environment and immediate rewards far more faithfully than our midnight vows.",
    image: "/images/study/behaviorism.jpg",
    imageStyleLabel: "Plate 03 · Mid-Century Millimeter Graph Laboratory Schematic",
    imageCaption:
      "Bell trigger, lever action, reward pulse, and self-reinforcing brass circuit loop.",
    blocks: [
      {
        kind: "prose",
        text: "Watson, Pavlov, and Skinner looked past lofty speeches about willpower to watch what actually steers behavior. Anything sitting effortlessly within arm's reach, followed by an instant dopamine payoff, quietly wires itself into tomorrow's default.",
      },
      {
        kind: "sequence",
        steps: ["Cue in Sight", "Frictionless Action", "Immediate Reward"],
        caption: "Design the physical circuit once; willpower stops carrying the whole weight.",
      },
    ],
  },
  {
    topic: "Plato (The Tripartite Soul)",
    shelf: "Theories I Live By",
    number: "04",
    tagline:
      "Human impulse pulls like an unruly chariot; composure begins when clarity holds the reins.",
    image: "/images/study/plato-tripartite-soul.jpg",
    imageStyleLabel: "Plate 04 · Classical Terracotta Architectural Pediment Plate",
    imageCaption:
      "Reason sits high as Charioteer, guiding proud Spirit and hungry Appetite with measured reins.",
    blocks: [
      {
        kind: "prose",
        text: "Plato pictured the psyche not as one calm narrator, but three competing citizens arguing inside one house:",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Appetite",
            text: "Reaches blindly for immediate comfort, shortcuts, distraction, and pleasure.",
          },
          {
            label: "Spirit",
            text: "Fierce pride, courage, status, and loyalty—noble fuel when steered well, reckless when offended.",
          },
          {
            label: "Reason",
            text: "The sober charioteer asking not what flatters this second, but what endures.",
          },
        ],
      },
      {
        kind: "footnote",
        text: "Harmony never starves desire or pride; it gently keeps judgment at the reins.",
      },
    ],
  },
  {
    topic: "Evolution by Natural Selection (Darwin, 1859)",
    shelf: "Theories I Live By",
    number: "05",
    tagline:
      "Small variations tested against stubborn reality assemble brilliance without needing a crystal ball.",
    image: "/images/study/evolution-natural-selection.jpg",
    imageStyleLabel: "Plate 05 · 19th-Century Naturalist Herbarium Field Plate",
    imageCaption:
      "Random trait variations pass through reality's scarcity filter; adapted forms branch onward.",
    blocks: [
      {
        kind: "lead",
        text: "Before 1859, design implied an omniscient blueprint drawn beforehand. Darwin noticed something humbler and vastly more resilient: slight random traits thrown into scarce reality, letting survival vote silently across generations.",
      },
      {
        kind: "prose",
        text: "That mechanism solves how to build anything ambitious too. Quit waiting on immaculate foresight in your notebook—release small variations into honest real-world friction, prune whatever breaks, and propagate whatever survives.",
      },
    ],
  },
  {
    topic: "Ikigai (生き甲斐)",
    shelf: "Theories I Live By",
    number: "06",
    tagline:
      "A reason to wake up early—where delight, craft, usefulness, and independence quietly meet.",
    image: "/images/study/ikigai.jpg",
    imageStyleLabel: "Plate 06 · Illuminated Stained-Glass Cathedral Venn Mandala",
    imageCaption:
      "Four luminous circles—love, skill, need, and livelihood—converging into one radiant center.",
    blocks: [
      {
        kind: "prose",
        text: "Drop any single quadrant from life and the imbalance announces itself fast:",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Passion",
            text: "Love + skill, yet detached from what others truly need.",
          },
          {
            label: "Mission",
            text: "Love + world utility, often starved of sustainable livelihood.",
          },
          {
            label: "Profession",
            text: "Competence + paycheck, slowly draining warmth when delight is missing.",
          },
          {
            label: "Vocation",
            text: "Usefulness + income—rewarding, yet richer once personal mastery deepens.",
          },
        ],
      },
      {
        kind: "prose",
        text: "Ikigai (生き甲斐) isn't found pre-assembled under a rock; you cultivate each ring gradually until everyday work carries natural gravity.",
      },
    ],
  },
  {
    topic: "Kaizen (改善)",
    shelf: "Theories I Live By",
    number: "07",
    tagline:
      "Abrupt overhauls flatter ego on Monday and collapse by Friday; tiny steady steps bend time itself.",
    image: "/images/study/kaizen.jpg",
    imageStyleLabel: "Plate 07 · Swiss Geometric Micro-Step Elevation Study",
    imageCaption:
      "Abrupt overhauls stall against friction; modest 1% daily steps compound silently to 37.78x.",
    blocks: [
      {
        kind: "prose",
        text: "Kaizen (改善)—simply changing for better—distrusts heroic midnight reinventions. Giant leaps wake inner resistance and invite swift relapse; an adjustment modest enough to look ordinary slips straight past procrastination.",
      },
      {
        kind: "metric",
        value: "1.01³⁶⁵ = 37.78×",
        caption: "Invisible on any single Tuesday afternoon—astonishing across a full revolution around the sun.",
      },
    ],
  },
  {
    topic: "Shifting Baseline Syndrome",
    shelf: "Theories I Live By",
    number: "08",
    tagline:
      "Every generation inherits a quieter world and calls the silence normal—loss only shocks us when we remember what came before.",
    image: "/images/study/shifting-baseline-syndrome.jpg",
    imageStyleLabel: "Plate 08 · Hand-Tinted Oceanographic Cyanotype Triptych",
    imageCaption:
      "The same reef measured across three lifetimes: each generation resets its sense of 'normal' to whatever survived long enough to be remembered.",
    blocks: [
      {
        kind: "lead",
        text: "Coined by marine biologist Daniel Pauly in 1995, Shifting Baseline Syndrome describes a quiet optical trick of human memory: each generation treats the world it first encountered as the natural standard, never realizing how much abundance quietly vanished before it arrived.",
      },
      {
        kind: "prose",
        text: "Pauly first saw it in fisheries. Young scientists compared today's shrinking catch against the modest haul of their mentors' early careers—never against the teeming oceans of a century earlier. Because every observer resets zero to their own youth, steep generational decline disguises itself as mild fluctuation.",
      },
      {
        kind: "split",
        left: {
          label: "Outside the skull",
          body: "Forests thin, night skies wash pale under LED glare, rivers narrow, and cities grow louder—yet because the drift moves at walking speed, no single Tuesday feels like a crisis.",
        },
        right: {
          label: "Inside your own life",
          body: "Standards decay the exact same way. Slipping sleep, shallower attention, louder tools, or lower craft quietly become your new baseline simply because you stopped noticing the drop.",
        },
      },
      {
        kind: "quote",
        text: "You cannot miss a forest you only ever saw as a clearing—and you cannot protect a standard you never wrote down.",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Historical amnesia",
            text: "Each generation confuses what is left with what is supposed to be there.",
          },
          {
            label: "Gradual creep",
            text: "Slow 2% losses evade alarm bells that a sudden 50% crash would immediately trigger.",
          },
          {
            label: "The antidote",
            text: "Keep old records, study older craft, and measure today against history's best—not yesterday's average.",
          },
        ],
      },
    ],
  },
];

export const COMPANIES_EMPIRES_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "Apple",
    shelf: "Companies & Empires",
    number: "01",
    tagline:
      "Most hardware makers sell a bucket of third-party parts; Cupertino sells the rare luxury of seams vanishing completely.",
    image: "/images/study/apple.jpg",
    imageStyleLabel: "Plate 01 · Brushed Titanium & Glass Hardware Study",
    imageCaption:
      "Every curve, chip, and glass edge built in-house so hardware, OS, and retail move as one instrument.",
    blocks: [
      {
        kind: "lead",
        text: "Walk into any electronics aisle and companies yell clock speeds, megapixel counts, and gigabytes. Apple refuses that arena altogether—because spec sheets optimize parts, whereas human devotion pays for coherence.",
      },
      {
        kind: "prose",
        text: "By absorbing chip architecture, operating systems, industrial metallurgy, and glass-walled retail under one sovereign roof, Cupertino turns engineering trade-offs into unfair advantages. When the team designing M-series silicon sits down the corridor from the team writing Metal shaders, battery life doubles without anyone begging a supplier for permission.",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Silicon Sovereignty",
            text: "Unified memory eliminates slow copying across CPU, GPU, and Neural Engine.",
          },
          {
            label: "Industrial Restraint",
            text: "Refusing ports, buttons, and gimmicks until what remains feels inevitable.",
          },
          {
            label: "Ecosystem Gravity",
            text: "AirDrop, Handoff, and iCloud turn individual gadgets into one quiet orchestra.",
          },
        ],
      },
    ],
  },
  {
    topic: "SpaceX",
    shelf: "Companies & Empires",
    number: "02",
    tagline:
      "Before rockets landed upright on ocean barges, orbital flight was priced as if humanity scrapped a 747 after every Atlantic crossing.",
    image: "/images/study/spacex.jpg",
    imageStyleLabel: "Plate 02 · Falcon Heavy Twin-Booster Landing (Cape Canaveral)",
    imageCaption:
      "Two orbital first stages returning synchronously on columns of thrust—turning aerospace hardware into a reusable fleet.",
    blocks: [
      {
        kind: "prose",
        text: "For fifty years, spaceflight obeyed legacy aerospace dogma: gold-plated custom suppliers, cost-plus government contracts, and expendable boosters dropped straight into the Atlantic eight minutes after liftoff. Elon Musk looked at raw aerospace aluminum, carbon fiber, and cryogenic fuel and saw a breathtaking idiot index—the ratio between finished rocket cost and raw metal physics.",
      },
      {
        kind: "prose",
        text: "Instead of squeezing marginal savings out of disposable staging, SpaceX inverted orbital economics around rapid hardware reusability and fearless test cadence. Every explosive Starship prototype on a Texas coastline purchases compressed engineering knowledge that timid committees take decades to simulate.",
      },
      {
        kind: "sequence",
        steps: [
          "Propulsive Landing",
          "Amortized Fleet Cadence",
          "Starlink Cash Engine",
        ],
        caption: "Launch dominance subsidizes global satellite broadband—which in turn bankrolls Mars-scale rockets.",
      },
    ],
  },
  {
    topic: "Zerodha",
    shelf: "Companies & Empires",
    number: "03",
    tagline:
      "While funded fintech rivals lit billions on stadium banners and cashbacks, Nithin and Nikhil Kamath quietly compounded India's cleanest brokerage.",
    image: "/images/study/zerodha.jpg",
    imageStyleLabel: "Plate 03 · Kite Desktop & Mobile Product Showcase",
    imageCaption:
      "Zero ad blitzes, ₹0 equity delivery, and sub-second software built silently for 10M+ Indian investors.",
    blocks: [
      {
        kind: "prose",
        text: "Indian fintech spent the last decade behaving like a carnival—celebrity endorsements, scratch-card confetti, and venture dollars bribed onto user growth spreadsheets. Zerodha simply deleted the marketing budget, removed delivery brokerage altogether, and poured obsession into sub-second charts (Kite), plain-English financial literacy (Varsity), and zero spam.",
      },
      {
        kind: "split",
        left: {
          label: "VC Treadmill",
          body: "Raise capital to rent mercenary clicks, push high-churn notifications, dilute founders, pray margins materialize later.",
        },
        right: {
          label: "Zerodha Quietude",
          body: "Keep equity 100% intact, warn users off speculative losses via Nudge & Kill Switch, and let product velocity earn referral gravity.",
        },
      },
      {
        kind: "quote",
        text: "Great software paired with radical honesty turns trust into an insurmountable moat.",
      },
    ],
  },
  {
    topic: "Lamborghini",
    shelf: "Companies & Empires",
    number: "04",
    tagline:
      "Born not from a committee study on horsepower, but from a wealthy tractor maker's bruised pride outside Maranello.",
    image: "/images/study/lamborghini.jpg",
    imageStyleLabel: "Plate 04 · Sant'Agata Heritage Atelier Plate (Countach LP500S)",
    imageCaption:
      "1963: Ferruccio Lamborghini converts Enzo Ferrari's clutch dismissal into the theatrical V12 supercar lineage.",
    blocks: [
      {
        kind: "lead",
        text: "In 1963, Ferruccio Lamborghini—already wealthy building tractors in northern Italy—noticed his Ferrari 250 GT carried the exact same noisy clutch as his agricultural machinery. When he suggested improvements to Enzo Ferrari, the Old Man snapped that a tractor builder ought to stick to tractors.",
      },
      {
        kind: "prose",
        text: "Within four months, Sant'Agata Bolognese forged a razor-sharp rebuttal crowned by the charging bull. Ferrari chased aristocratic track pedigree; Lamborghini claimed sheer untamed drama—inventing the mid-engine supercar blueprint with the sensual Miura and carving aviation wedge mythology into bedroom posters worldwide with the Countach.",
      },
      {
        kind: "footnote",
        text: "Never tell a proud obsessive craftsman what machine he is unqualified to reinvent.",
      },
    ],
  },
  {
    topic: "The Walton Family",
    shelf: "Companies & Empires",
    number: "05",
    tagline:
      "Most vast fortunes dissolve by the third generation; Sam Walton hardened pennies saved on Arkansas logistics into a four-generation fortress.",
    image: "/images/study/walton-family.jpg",
    imageStyleLabel: "Plate 05 · Bentonville Archival Storefront Print (Walton's 5 & 10)",
    imageCaption:
      "From one red-striped Bentonville five-and-dime in 1950 to logistics-driven global scale across four generations.",
    blocks: [
      {
        kind: "prose",
        text: "Competitors dismissed Sam Walton's single 1950 Bentonville five-and-dime as small-town thrift while he quietly built one of the deadliest operational engines in commerce history. Where urban department stores chased seasonal markups, Walton attacked forgotten rural towns—wiring cross-docking warehouses and a private 1987 satellite network so every barcode scan instantly rebalanced freight pallets.",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Logistics as Weapon",
            text: "Trucks unload onto outbound store trailers within hours, shrinking warehouse capital overhead.",
          },
          {
            label: "Everyday Low Prices",
            text: "Stepping off weekly coupon theater trained shoppers to trust shelf prices year-round.",
          },
          {
            label: "Walton Enterprises",
            text: "Early family-trust structuring kept nearly half of Walmart voting power unified across generations.",
          },
        ],
      },
      {
        kind: "quote",
        text: "Obsess over shaving half a penny off distribution, and scale eventually crowns you larger than kingdoms.",
      },
    ],
  },
  {
    topic: "The Y Combinator",
    shelf: "Companies & Empires",
    number: "06",
    tagline:
      "Instead of evaluating startups from sleek slide decks, Paul Graham built a quarterly assembly line that converts raw programmers into relentless founders.",
    image: "/images/study/y-combinator.jpg",
    imageStyleLabel: "Plate 06 · Orange Concrete Emblem & Hacker News Batch Artifact",
    imageCaption:
      "Standardized seed terms, weekly batch accountability, and alumni network gravity compounding across 5,000+ startups.",
    blocks: [
      {
        kind: "lead",
        text: "Before 2005, raising seed capital meant six months of polite coffee chats, fragmented legal paperwork, and waiting on prestigious MBAs to bless an unproven slide deck. Y Combinator industrialized early-stage investing with one standardized handshake, a transparent SAFE contract, and twelve hyper-focused weeks centered around two commandments: write code and talk to users.",
      },
      {
        kind: "prose",
        text: "The deeper genius wasn't just Demo Day reversing fundraising leverage—it was the compounding alumni flywheel. Stripe, Airbnb, Coinbase, and Dropbox sit inside Bookface giving the newest two-person garage batch immediate software customers, tactical candor, and cultural inoculation against building imaginary products nobody wants.",
      },
      {
        kind: "footnote",
        text: "Make something people want—launch fast enough to be slightly embarrassed by version one.",
      },
    ],
  },
];

export const HISTORY_CIVILIZATION_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "Alexander the Great",
    shelf: "History & Civilization",
    number: "01",
    tagline:
      "Never defeated in a decade of campaigns from Macedonia to the Indus—proof that sheer momentum can outrun architecture.",
    image: "/images/study/alexander-the-great.jpg",
    imageStyleLabel: "Plate 01 · The Alexander Mosaic (Pompeii, c. 100 BCE)",
    imageCaption:
      "Alexander riding Bucephalus against Darius III at Issus — four million limestone tesserae in Naples.",
    blocks: [
      {
        kind: "lead",
        text: "Tutored by Aristotle at thirteen and crowned at twenty, Alexander crossed the Hellespont and dissolved the Persian Empire inside eleven relentless years—without losing a single pitched battle.",
      },
      {
        kind: "prose",
        text: "Where older generals weighed logistics, Alexander answered with velocity: slicing the Gordian Knot in half, blending Greek phalanx geometry with Persian satrapies, and founding twenty cities bearing his name. Yet conquest moves faster than institutional design—when fever ended his life at thirty-two without an heir, the empire fractured almost overnight.",
      },
      {
        kind: "quote",
        text: "Winning every battle is useless if nothing you built knows how to outlive your horse.",
      },
    ],
  },
  {
    topic: "Julius Caesar",
    shelf: "History & Civilization",
    number: "02",
    tagline:
      "The Roman aristocrat who wept before Alexander's statue—then forged prose, calendar, and empire into one irreversible crossing.",
    image: "/images/study/julius-caesar.jpg",
    imageStyleLabel: "Plate 02 · The Tusculum Marble Portrait (Museo di Antichità, Turin)",
    imageCaption:
      "Carved during Caesar's final year: sharp patrician restraint meeting total institutional audacity.",
    blocks: [
      {
        kind: "prose",
        text: "Debt-ridden and late to glory in his thirties, Caesar supposedly broke into tears looking at Alexander's statue in Hispania. Within fifteen years he conquered Gaul, standardized Western timekeeping with the Julian calendar, and crossed the Rubicon knowing retreat meant execution.",
      },
      {
        kind: "split",
        left: {
          label: "The Engine · Celeritas",
          body: "Speed shocked enemies before alliances could harden; clemency won former rivals without lingering resentment.",
        },
        right: {
          label: "The Fatal Blind Spot",
          body: "Reforming corrupt Senate orthodoxy directly in public made proud oligarchs choose daggers on the Ides of March.",
        },
      },
    ],
  },
  {
    topic: "Sumerian Civilization of Mesopotamia (c. 4500–4000 BCE)",
    shelf: "History & Civilization",
    number: "03",
    tagline:
      "Between flood-prone rivers with neither stone nor timber, Sumerians spun wet mud into humanity's first operating system.",
    image: "/images/study/sumerian-mesopotamia.jpg",
    imageStyleLabel: "Plate 03 · Standard of Ur — Lapis Lazuli & Shell Mosaic (British Museum)",
    imageCaption:
      "Earliest surviving snapshot of urban hierarchy, stringed music, and caravan taxation in ancient Sumer.",
    blocks: [
      {
        kind: "prose",
        text: "Modern cities still run on software shipped six millennia ago across the alluvial plains of southern Iraq (Uruk, Ur, Eridu). Faced with unpredictable river floods, Sumerians engineered surplus governance:",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Cuneiform",
            text: "Grain tallies pressed with reeds into damp clay evolved into humanity's oldest written memory.",
          },
          {
            label: "Base-60 Geometry",
            text: "Every 60-minute hour, 60-second pulse, and 360-degree circle still obeys Sumerian arithmetic.",
          },
          {
            label: "Wheel & Urban Law",
            text: "Potter wheels turned into axles; temple ledgers turned villages into administered city-states.",
          },
        ],
      },
      {
        kind: "footnote",
        text: "Every spreadsheet, watch face, and municipal tax code we inhabit still speaks quietly in Sumerian clay.",
      },
    ],
  },
];

export const PHILOSOPHY_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "The Philosophers",
    shelf: "Philosophy",
    number: "01",
    createdAgo: "Created 3 mos ago",
    showHeroPlate: false,
    image: "/images/philosophers/socrates.jpg",
    imageStyleLabel: "Gallery · Western & Modern Thinkers",
    imageCaption:
      "Twelve thinkers whose ideas bent the course of Western and human thought.",
    blocks: [
      {
        kind: "prose",
        text: "The thinkers who bent the course of Western thought — and in some cases all of human thought — each on one or two sentences.",
      },
      {
        kind: "philosophers",
        entries: [
          {
            name: "Socrates",
            years: "c. 470–399 BC",
            image: "/images/philosophers/socrates.jpg",
            portraitLabel: "Marble portrait bust, Louvre Museum, Paris",
            bio: "Insisted that the unexamined life is not worth living, and turned philosophical inquiry inward — onto virtue, knowledge, and the self — rather than outward onto nature. He wrote nothing; we know him through Plato, which makes him simultaneously the most influential and most elusive figure in Western philosophy.",
          },
          {
            name: "Plato",
            years: "c. 428–348 BC",
            image: "/images/philosophers/plato.jpg",
            portraitLabel: "After Silanion, Musei Capitolini, Rome",
            bio: "Argued that the physical world is a shadow of a higher realm of perfect, eternal Forms — that a chair is only a chair because it participates in the Form of Chair. He founded the Academy, the first institution of higher learning in the Western world, and shaped every subsequent debate about reality, knowledge, and justice.",
          },
          {
            name: "Aristotle",
            years: "384–322 BC",
            image: "/images/philosophers/aristotle.jpg",
            portraitLabel: "Marble portrait after Lysippos, Palazzo Altemps, Rome",
            bio: "Plato’s student who turned decisively toward the observable world: he invented formal logic, classified the natural sciences, and gave us the first systematic ethics (happiness as the exercise of one’s highest capacities). His work defined the intellectual framework of the medieval Islamic and Christian worlds for over a thousand years.",
          },
          {
            name: "Epicurus",
            years: "341–270 BC",
            image: "/images/philosophers/epicurus.jpg",
            portraitLabel: "Pentelic marble head, British Museum, London",
            bio: "Taught that the goal of life is ataraxia — tranquil freedom from anxiety — achievable through simple pleasures, friendship, and philosophical reflection rather than wealth or fame. His \"garden school\" was radical for admitting women and slaves as equals, and his atomist physics left no room for divine interference in human affairs.",
          },
          {
            name: "Marcus Aurelius",
            years: "AD 121–180",
            image: "/images/philosophers/marcus-aurelius.jpg",
            portraitLabel: "Roman imperial bust, Musée Saint-Raymond, Toulouse",
            bio: "A Roman emperor who practiced Stoicism in private journals never meant for publication, reminding himself daily that external events are beyond our control and only our judgments about them are our own. The Meditations remain one of the most intimate records of a person trying, imperfectly, to live up to a philosophy.",
          },
          {
            name: "René Descartes",
            years: "1596–1650",
            image: "/images/philosophers/rene-descartes.jpg",
            portraitLabel: "Portrait after Frans Hals, Musée du Louvre, Paris",
            bio: "Wiped the slate clean by doubting everything that could possibly be doubted, arriving at the one certainty he could not shake: \"I think, therefore I am.\" From that single foundation he attempted to rebuild all knowledge — and in doing so he drew the modern divide between mind and body that philosophy has been arguing about ever since.",
          },
          {
            name: "John Locke",
            years: "1632–1704",
            image: "/images/philosophers/john-locke.jpg",
            portraitLabel: "Sir Godfrey Kneller portrait, State Hermitage Museum",
            bio: "Argued that the mind begins as a blank slate and that all knowledge comes from sensory experience — a direct challenge to the idea of innate ideas. His political philosophy — that governments derive just power from the consent of the governed and exist to protect natural rights to life, liberty, and property — became the intellectual backbone of the American and French revolutions.",
          },
          {
            name: "David Hume",
            years: "1711–1776",
            image: "/images/philosophers/david-hume.jpg",
            portraitLabel: "Allan Ramsay oil portrait, Scottish National Portrait Gallery",
            bio: "Pushed empiricism to its uncomfortable conclusion: if all knowledge comes from experience, then causation, the self, and even God are not things we observe but habits of mind we project onto the world. He woke Kant from his \"dogmatic slumber\" and remains the most formidable skeptic in the Western tradition.",
          },
          {
            name: "Immanuel Kant",
            years: "1724–1804",
            image: "/images/philosophers/immanuel-kant.jpg",
            portraitLabel: "Johann Gottlieb Becker painting, c. 1768",
            bio: "Attempted a \"Copernican revolution\" in philosophy: instead of asking how the mind conforms to reality, he asked how reality conforms to the mind — and concluded that space, time, and causality are structures we impose on experience, not features of things in themselves. His categorical imperative — act only according to rules you could will to be universal laws — is the most influential attempt in modern ethics to ground morality in reason alone.",
          },
          {
            name: "Friedrich Nietzsche",
            years: "1844–1900",
            image: "/images/philosophers/friedrich-nietzsche.jpg",
            portraitLabel: "Archival photograph, Basel portrait c. 1875",
            bio: "Declared that \"God is dead\" — not as a taunt but as a diagnosis: the secular modern world had killed the source of its own values and not yet noticed. He called for a revaluation of all values, championing life-affirming creativity over what he saw as Christian morality’s resentment of strength, and the figure of the Übermensch as an ideal of self-overcoming.",
          },
          {
            name: "Simone de Beauvoir",
            years: "1908–1986",
            image: "/images/philosophers/simone-de-beauvoir.jpg",
            portraitLabel: "Archival photograph, c. 1950",
            bio: "Opened The Second Sex with the observation that \"one is not born, but rather becomes, a woman\" — arguing that femininity is a social construction imposed on women by a culture that treats man as the default human. Her existentialist ethics of authentic freedom and her analysis of the \"Other\" made her the founding theorist of second-wave feminism.",
          },
          {
            name: "Ludwig Wittgenstein",
            years: "1889–1951",
            image: "/images/philosophers/ludwig-wittgenstein.jpg",
            portraitLabel: "Benno Kraus photograph, Trinity College Cambridge, 1929",
            bio: "In his early work he argued that language is a picture of reality and the limits of language are the limits of the world; in his later work he reversed course, arguing that meaning lives in use and that most philosophical problems are confusions caused by language gone on holiday. He is the rare philosopher who produced two distinct revolutions, each repudiating the other.",
          },
        ],
      },
    ],
  },
];

export const AI_FUNDAMENTALS_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "How Models Learn",
    shelf: "AI Fundamentals",
    number: "01",
    createdAgo: "Created 2 mos ago",
    tagline:
      "Nobody hand-codes rules inside a neural network—we carve a mathematical valley and let calculus roll error downhill billions of times.",
    image: "/images/study/how-models-learn.jpg",
    imageStyleLabel: "Plate 01 · Chiaroscuro Oil & Molten Copper Landscape",
    imageCaption:
      "Golden streams follow gravity downhill across dark ridges into a quiet basin—visualizing parameters descending a loss surface.",
    blocks: [
      {
        kind: "lead",
        text: "Classical software obeys brittle if-else recipes authored line by line. Machine learning inverts that craft: define a target measure of wrongness called a loss function, initialize billions of floating-point weights randomly, and let optimization discover patterns humans never knew how to articulate.",
      },
      {
        kind: "prose",
        text: "Each training batch runs a forward guess, scores error against reality, propagates partial derivatives backward via the chain rule (backpropagation) to assign blame to every synapse, and nudges weights slightly opposite the gradient. Repeat trillions of times with AdamW momentum, and smooth geometry turns raw noise into fluency.",
      },
      {
        kind: "sequence",
        steps: ["Forward Guess", "Measure Loss", "Chain-Rule Gradient", "Downhill Weight Step"],
        caption: "Too large a learning rate overshoots the canyon; calibrated decay lands calmly in a wide flat minimum.",
      },
    ],
  },
  {
    topic: "How LLMs Work",
    shelf: "AI Fundamentals",
    number: "02",
    createdAgo: "Created 2 mos ago",
    tagline:
      "Beneath all the apparent conversation sits one humble engine: predict the next subword token, append it, and run the whole machine over.",
    image: "/images/study/how-llms-work.jpg",
    imageStyleLabel: "Plate 02 · Movable Lead Type Composing Stick",
    imageCaption:
      "Language assembled one discrete token block at a time—selecting each piece sequentially from surrounding context.",
    blocks: [
      {
        kind: "prose",
        text: "Large language models never read whole paragraphs visually—tokenizers first slice words into common chunks (\"compute\", \"ing\") mapped to integer IDs. A stack of Transformer layers maps those IDs into a high-dimensional vector for the final position, outputting logits converted via softmax into a probability distribution over the entire vocabulary.",
      },
      {
        kind: "split",
        left: {
          label: "Pre-Training",
          body: "Self-supervised compression across trillions of public web, book, and repository tokens—learning syntax, world trivia, coding idiom, and reasoning structure purely by predicting missing continuations.",
        },
        right: {
          label: "Post-Training (SFT + RL)",
          body: "Curated human demonstrations teach helpful dialogue etiquette, while verifiable reward RL trains step-by-step math, code debugging, and calibrated refusal.",
        },
      },
      {
        kind: "footnote",
        text: "KV caching keeps earlier keys and values pinned in VRAM so generating token 500 does not recompute tokens 1 through 499.",
      },
    ],
  },
  {
    topic: "Architecture",
    shelf: "AI Fundamentals",
    number: "03",
    createdAgo: "Created 2 mos ago",
    tagline:
      "The Transformer won modern AI because self-attention swaps slow word-by-word relay chains for instant parallel communication.",
    image: "/images/study/architecture.jpg",
    imageStyleLabel: "Plate 03 · Charles Babbage Difference Engine No. 2 Brass Columns",
    imageCaption:
      "Precision vertical computing columns computing in unison—a physical ancestor to parallel Transformer layer blocks.",
    blocks: [
      {
        kind: "prose",
        text: "Older RNNs dragged memory sequentially through a narrow hidden state bottleneck—forgetting an entity introduced three sentences earlier. Vaswani et al. (2017) kept every token live in view simultaneously: inside each block, Query (Q) seeks matches against every preceding Key (K) to mix Value (V) vectors proportionally.",
      },
      {
        kind: "rows",
        items: [
          {
            label: "RoPE (Rotary Position)",
            text: "Rotates Q/K vectors smoothly so attention understands exact relative distances without rigid positional tables.",
          },
          {
            label: "Residual Highway",
            text: "Skip connections pass uncorrupted signal straight past deep blocks, preventing gradients from vanishing across 100+ layers.",
          },
          {
            label: "Mixture of Experts (MoE)",
            text: "Replaces one dense MLP with dozens of specialist sub-networks where a lightweight router wakes only two per token.",
          },
        ],
      },
    ],
  },
  {
    topic: "Training at Scale",
    shelf: "AI Fundamentals",
    number: "04",
    createdAgo: "Created 1 mo ago",
    tagline:
      "Capabilities emerge along surprisingly smooth power laws—turns out coordinating 100,000 accelerators cleanly is harder than designing the layers.",
    image: "/images/study/training-at-scale.jpg",
    imageStyleLabel: "Plate 04 · Summit Supercomputer Cluster (Oak Ridge National Lab)",
    imageCaption:
      "Rows of synchronized liquid-cooled racks scaling power-law training runs across thousands of linked accelerators.",
    blocks: [
      {
        kind: "prose",
        text: "Empirical scaling laws revealed a quiet scandal: test loss falls monotonically over seven orders of magnitude of FLOPs whenever parameter counts and clean training tokens scale in roughly 1:20 Chinchilla proportion. Since no single GPU holds frontier weights or absorbs exaflops alone, engineers shard training across three synchronized dimensions (Data, Tensor, and Pipeline parallelism) wired over InfiniBand.",
      },
      {
        kind: "metric",
        value: "~20× Tokens per Parameter",
        caption: "Chinchilla sweet spot for pre-training—before test-time compute shifted extra budget into inference thinking tokens.",
      },
    ],
  },
  {
    topic: "JEPA (Joint-Embedding Predictive Architecture)",
    shelf: "AI Fundamentals",
    number: "05",
    createdAgo: "Created 2 wks ago",
    tagline:
      "Proposed by Yann LeCun to move beyond chatbots: stop predicting every leaf swaying in the wind and predict abstract semantic reality.",
    image: "/images/study/jepa.jpg",
    imageStyleLabel: "Plate 05 · APEX Observatory Refracted Through Crystal Sphere (Atacama)",
    imageCaption:
      "Blurring out noisy desert scatter while isolating crisp geometric reality inside one coherent lens—LeCun's representation space.",
    blocks: [
      {
        kind: "lead",
        text: "Generative video and pixel-reconstruction models waste colossal capacity guessing unpredictable details—exact water ripples, blade-of-grass texture, noisy background static. Human intuition never renders 4K future frames mentally; when a mug tips off a table, you simulate gravity, mass, and trajectory strictly in concept space.",
      },
      {
        kind: "prose",
        text: "JEPA eliminates the generative pixel decoder altogether. An X-encoder compresses current state X into abstract embedding S(x), a slow EMA target encoder produces S(y) for future or masked state Y, and a Predictor estimates S(y) from S(x) plus a latent uncertainty variable z. Because trivial unpredictable pixels contribute zero predictive signal in representation space, representations lock onto physics, affordances, and cause-and-effect—offering a clean substrate for hierarchical reasoning and physical robotics.",
      },
      {
        kind: "quote",
        text: "Predict only what actually matters for acting on the world—ignore the pixel noise.",
      },
    ],
  },
  {
    topic: "Modern Day Agents (with Examples)",
    shelf: "AI Fundamentals",
    number: "06",
    createdAgo: "Created 1 wk ago",
    tagline:
      "A chatbot answers once and crosses its fingers; a real agent lives inside a persistent ReAct harness until reality confirms the work succeeded.",
    image: "/images/study/modern-agents.jpg",
    imageStyleLabel: "Plate 06 · Boston Dynamics Spot Navigating Unstructured Terrain",
    imageCaption:
      "Autonomous perception, planning, and closed-loop physical action out in unpredictable terrain rather than trapped behind chat text.",
    blocks: [
      {
        kind: "prose",
        text: "Modern agents look deceptively simple under the hood: wrap a reasoning model inside an execution loop armed with grounded tools (shell commands, file editors, SQL, Playwright DOM inspectors, search APIs), memory state, and explicit verification gates. What elevates toy demos into dependable co-workers is disciplined environment feedback—every compiler trace or HTTP 500 immediately corrects the next step:",
      },
      {
        kind: "rows",
        items: [
          {
            label: "Autonomous Coding Agents",
            text: "Claude Code, Cursor, Devin, or Antigravity inspect repo structure with ripgrep, edit multiple TypeScript modules, run test suites and production builds, catch failing assertions, and patch cleanly before reporting done.",
          },
          {
            label: "Browser & Computer Operators",
            text: "Open live localhost or SaaS workflows, read DOM trees and screenshots, test desktop vs. 390px mobile overflow, fill multi-step forms, and verify visual states humans actually see.",
          },
          {
            label: "Deep Research & Swarms",
            text: "Split broad briefs across parallel subagents—scraping official docs, auditing conflicting empirical benchmarks, discarding dead links, and returning one verified report.",
          },
        ],
      },
      {
        kind: "footnote",
        text: "The secret bottleneck of agent engineering isn't smarter prompts alone—it is cleaner feedback loops and reversible sandboxes.",
      },
    ],
  },
  {
    topic: "How AI Reshapes Civilization",
    shelf: "AI Fundamentals",
    number: "07",
    createdAgo: "Created today",
    tagline:
      "Writing multiplied human memory; printing multiplied distribution; electricity multiplied muscle—synthetic intelligence multiplies reasoning itself.",
    image: "/images/study/ai-civilization.jpg",
    imageStyleLabel: "Plate 07 · NASA Suomi NPP Black Marble Earth at Night",
    imageCaption:
      "Seven millennia of urban infrastructure illuminated across continents—standing on the edge of planetary cognitive abundance.",
    blocks: [
      {
        kind: "prose",
        text: "Every prior general-purpose technology automated a sliver of physical force or mechanical repetition, leaving complex judgment strictly human. Dropping the marginal cost of coherent analysis, software engineering, and scientific hypothesis generation toward electricity costs rewires every institution simultaneously:",
      },
      {
        kind: "split",
        left: {
          label: "Abundance & Science",
          body: "Personalized biology, new room-temperature materials, rapid drug candidates, and a patient world-class tutor inside every student's pocket regardless of geography.",
        },
        right: {
          label: "Strain & Epistemics",
          body: "Entry-level knowledge ladders hollow out, cheap synthetic media strains shared democratic truth, and power quietly consolidates around megawatt compute clusters.",
        },
      },
      {
        kind: "prose",
        text: "Inside that shift, scarce human premium concentrates ruthlessly onto taste, original curiosity, deep verification, and real accountability—knowing what worth building remains human work even when execution turns effortless.",
      },
    ],
  },
];

export const CURIOSITIES_REPORTS: ReadonlyArray<StudyArticleReport> = [
  {
    topic: "The Pills (red, blue, black, white)",
    shelf: "Curiosities",
    number: "01",
    createdAgo: "Created 4 mos ago",
    showHeroPlate: false,
    image: "/images/study/the-pills.jpg",
    imageStyleLabel: "Plate 01 · The Matrix Pill Metaphor",
    imageCaption:
      "Red pill: embrace the sometimes painful truth of reality. Blue pill: remain in the blissful ignorance of illusion.",
    blocks: [
      {
        kind: "prose",
        text: "In The Matrix, the choice is comfort versus knowledge: the blue pill buys peace inside illusion, while the red pill trades comfort for painful truth. The internet later added black (nothing can be changed) and white (face the truth and build anyway)—shifting the question from \"will you look?\" to \"can anything be done?\"",
      },
      {
        kind: "figure",
        image: "/images/study/the-pills.jpg",
        alt: "Real red and blue translucent gelatin pills side by side",
        caption:
          "Red: embrace the sometimes painful truth of reality · Blue: remain in the blissful ignorance of illusion.",
      },
      {
        kind: "footnote",
        text: "Only the red and blue are in the film. Black and white were added by the internet as answers to the red pill, not alternatives to it.",
      },
    ],
  },
  {
    topic: "Young's Double-Slit Experiment",
    heading: "Why Nature Changes While Observing It",
    shelf: "Curiosities",
    number: "02",
    createdAgo: "Created today",
    tagline:
      "Thomas Young's 1801 double-slit experiment—later repeated with single electrons—showed that quantum systems evolve like open waves of possibility until a measurement forces one concrete path.",
    image: "/images/study/double-slit-experiment.jpg",
    imageStyleLabel: "Plate 02 · Quantum Interference vs. Measurement Collapse",
    imageCaption:
      "Left: unobserved electrons pass as a superposition wave through both slits, creating interference fringes. Right: a which-path detector scatters photons off the electron, destroying coherence and leaving two particle bands.",
    blocks: [
      {
        kind: "lead",
        text: "Fire single electrons one by one at a barrier with two narrow slits, and something astonishing appears on the screen behind: even completely alone, each electron interferes with itself as if it passed through both openings at once, building up bright and dark interference stripes.",
      },
      {
        kind: "prose",
        text: "Naturally, physicists placed a tiny detector right beside the slits to catch which opening the electron actually took. The moment the detector was switched on, the striped wave pattern vanished—replaced by two plain clumps directly behind each slit, as if the electron had suddenly turned into a solid marble.",
      },
      {
        kind: "split",
        left: {
          label: "Unobserved · Wave Superposition",
          body: "When nothing records which slit was used, both paths remain indistinguishable in nature. The electron travels as a phase-coherent wave through both slits simultaneously, and overlapping wavelets amplify or cancel into interference bands.",
        },
        right: {
          label: "Observed · Interaction & Decoherence",
          body: "Seeing an electron isn't passive—a probe photon or field must physically bounce off it, entangling the detector with the electron's path. Once which-path information exists anywhere in the universe, the two paths can no longer interfere.",
        },
      },
      {
        kind: "prose",
        text: "Nature is not shy, nor does it care about human minds watching. At the quantum scale, every act of observation is a physical collision that trades energy and writes a record into the environment—turning overlapping possibilities into a single definite fact.",
      },
      {
        kind: "footnote",
        text: "At the smallest scales of reality, asking a question is never free: the probe itself becomes part of the system you tried to measure.",
      },
    ],
  },
];

export const ALL_STUDY_REPORTS: ReadonlyArray<StudyArticleReport> = [
  ...MIND_HEART_REPORTS,
  ...THEORIES_I_LIVE_BY_REPORTS,
  ...COMPANIES_EMPIRES_REPORTS,
  ...HISTORY_CIVILIZATION_REPORTS,
  ...PHILOSOPHY_REPORTS,
  ...AI_FUNDAMENTALS_REPORTS,
  ...CURIOSITIES_REPORTS,
];

export function findStudyReportByTopic(topic: string | null): StudyArticleReport | undefined {
  if (!topic) return undefined;
  return ALL_STUDY_REPORTS.find((r) => r.topic === topic);
}
