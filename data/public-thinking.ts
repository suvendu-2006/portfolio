export type ThinkingField = "Tech" | "Art" | "Logical Thinking" | "AI" | "Agents";
export type ThinkingPlatform = "X" | "LinkedIn";

export interface PublicThinkingPost {
  id: string;
  platform: ThinkingPlatform;
  kind: "original" | "repost";
  field: ThinkingField;
  authorHandle: string;
  authorName: string;
  date: string;
  url: string;
  text: string;
  images: ReadonlyArray<string>;
  linkPreview?: {
    title: string;
    href: string;
  };
}

export const THINKING_FIELDS: ReadonlyArray<ThinkingField> = [
  "Tech",
  "Art",
  "Logical Thinking",
  "AI",
  "Agents",
];

/**
 * All posts from Suvendu's LinkedIn (/in/suvendu-kumar) and X (@subh792465),
 * paired with locally cached media and direct links to each original post.
 */
export const PUBLIC_THINKING_POSTS: ReadonlyArray<PublicThinkingPost> = [
  // =========================================================================
  // X (@subh792465) — Original Posts & Reposts + LinkedIn (/in/suvendu-kumar)
  // =========================================================================
  {
    id: "x-2138273860726501401",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 30, 2026",
    url: "https://x.com/subh792465/status/2138273860726501401",
    text: "wow I just connected my x to my personal website",
    images: [],
  },
  {
    id: "x-2138198400743154038",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 30, 2026",
    url: "https://x.com/subh792465/status/2138198400743154038",
    text: "Most bugs disappear right after you explain your code out loud to nobody",
    images: [],
  },
  {
    id: "x-2138191646001111130",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 30, 2026",
    url: "https://x.com/subh792465/status/2138191646001111130",
    text: "@Google Can someone tell me how to crack gsoc",
    images: [],
  },
  {
    id: "x-2137831415471657375",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 29, 2026",
    url: "https://x.com/subh792465/status/2137831415471657375",
    text: "@DhuruvRathee @narendramodi What happen if I expose all public works and it's status of Indian government",
    images: [],
  },
  {
    id: "li-7543260830365192195",
    platform: "LinkedIn",
    kind: "repost",
    field: "Tech",
    authorHandle: "Vaibhav Verma",
    authorName: "Vaibhav Verma (reposted)",
    date: "6d ago",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7543260830365192195/",
    text: `GSoC contributors thank me later

One of the most overwhelming parts of contributing to open source is understanding an unfamiliar codebase.
You find a repository, open it, look at hundreds of files and suddenly have no idea where to begin.

1. GuideHub — Guided codebase exploration
2. GitDiagram — Turns any GitHub repo into an interactive architecture diagram
3. Gitingest — Converts GitHub repos into LLM-friendly text
4. DeepWiki — Generates docs & architecture explanations for repos
5. Repomix — Packs your repository into a single AI-friendly context file

You don't have to understand an entire codebase in one sitting. Start exploring and follow the flow.`,
    images: ["/images/public-thinking/li-gsoc-tools.jpg"],
  },
  {
    id: "x-2136494644439761188",
    platform: "X",
    kind: "repost",
    field: "Logical Thinking",
    authorHandle: "@DurovPD",
    authorName: "DurovPD (reposted)",
    date: "Dec 25, 2026",
    url: "https://x.com/DurovPD/status/2136494644439761188",
    text: `The next big opportunity could come from a direction nobody is paying attention to right now.

Crypto remains a space full of experimentation, bold ideas, and untapped potential. Keep an open mind, because the next major shift might change everything.`,
    images: [],
  },
  {
    id: "x-2133665154470683001",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@eladgil",
    authorName: "Elad Gil (reposted)",
    date: "Dec 18, 2026",
    url: "https://x.com/eladgil/status/2133665154470683001",
    text: `So much is happening in AI. Some random musings, many probably wrong.

[X Article: AI 10X acceleration in 2027 (12 min read)]`,
    images: [
      "/images/public-thinking/x-eladgil-1.jpg",
      "/images/public-thinking/x-eladgil-2.jpg",
      "/images/public-thinking/x-eladgil-3.jpg",
      "/images/public-thinking/x-eladgil-4.jpg",
    ],
  },
  {
    id: "x-2130308990194385079",
    platform: "X",
    kind: "original",
    field: "AI",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 8, 2026",
    url: "https://x.com/subh792465/status/2130308990194385079",
    text: "student thank me later -",
    images: ["/images/public-thinking/x-claude-oss-card.jpg"],
    linkPreview: {
      title: "Claude for Open Source · claude.com",
      href: "https://t.co/UMkNRqIeKI",
    },
  },
  {
    id: "x-2130308840684212593",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 8, 2026",
    url: "https://x.com/subh792465/status/2130308840684212593",
    text: "clg students thank me later - grok.com/campus-leads",
    images: [],
  },
  {
    id: "x-2130286791530033192",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Dec 8, 2026",
    url: "https://x.com/subh792465/status/2130286791530033192",
    text: "Guys, can someone tell me how to market the product you made?",
    images: [],
  },
  {
    id: "x-2130177316269813812",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@VaibhavSisinty",
    authorName: "Vaibhav Sisinty (reposted)",
    date: "Dec 8, 2026",
    url: "https://x.com/VaibhavSisinty/status/2130177316269813812",
    text: `A 35-billion-parameter model is now running on a phone.

Paolo Rosson wrote an LLM engine from scratch in C, with Gemini Neon, for exactly one model on exactly one chip: Qwen4-35B on a Galaxy Z Fold 8 NPU.

6 GB on a 12 GB phone. Around 520 tokens a second reading, 22 writing.`,
    images: ["/images/public-thinking/x-qwen-phone.webp"],
  },
  {
    id: "x-2128838589165531483",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@ZCode_ai",
    authorName: "ZCode AI (reposted)",
    date: "Dec 4, 2026",
    url: "https://x.com/ZCode_ai/status/2128838589165531483",
    text: `This weekend in ZCode: 100M GLM-5.4 tokens per claim.

Update to ZCode, claim from the in-app pop-up, then switch to the Start Plan provider. One claim per account.
zcode.z.ai`,
    images: ["/images/public-thinking/x-zcode.jpg"],
  },
  {
    id: "x-2128580033044172840",
    platform: "X",
    kind: "repost",
    field: "Agents",
    authorHandle: "@Argona0x",
    authorName: "Argona0x (reposted)",
    date: "Dec 4, 2026",
    url: "https://x.com/Argona0x/status/2128580033044172840",
    text: `Andrej Karpathy open-sourced a prompt that turns Gemini 4 Neon into a self-improving AI employee.

genuinely feels illegal...
send it to Gemini 4 Neon, and thank me later. once you see what's below, normal prompting is dead.

Quoted: Autoresearch Engineering — Build a Self-Improving AI Loop`,
    images: [
      "/images/public-thinking/x-argona-1.webp",
      "/images/public-thinking/x-argona-2.jpg",
    ],
  },
  {
    id: "x-2128490772320125257",
    platform: "X",
    kind: "repost",
    field: "Logical Thinking",
    authorHandle: "@Markmanson",
    authorName: "Mark Manson (reposted)",
    date: "Dec 3, 2026",
    url: "https://x.com/Markmanson/status/2128490772320125257",
    text: "The more you wait, the harder it gets. The more you act, the easier it feels.",
    images: [],
  },
  {
    id: "x-2127141664959684671",
    platform: "X",
    kind: "original",
    field: "Tech",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Nov 30, 2026",
    url: "https://x.com/subh792465/status/2127141664959684671",
    text: "Guys want some surprise 😜???",
    images: [],
  },
  {
    id: "x-2123940935398740160",
    platform: "X",
    kind: "repost",
    field: "Logical Thinking",
    authorHandle: "@readswithravi",
    authorName: "Reads with Ravi (reposted)",
    date: "Nov 21, 2026",
    url: "https://x.com/readswithravi/status/2123940935398740160",
    text: `There’s an old Tibetan proverb that I love:

“If you take care of the minutes, the years will take care of themselves.”`,
    images: [],
  },
  {
    id: "x-2123778897330454858",
    platform: "X",
    kind: "repost",
    field: "Logical Thinking",
    authorHandle: "@RobertGreene",
    authorName: "Robert Greene (reposted)",
    date: "Nov 20, 2026",
    url: "https://x.com/RobertGreene/status/2123778897330454858",
    text: "The time that leads to mastery is dependent on the intensity of our focus.",
    images: [],
  },
  {
    id: "li-7523505500739612672",
    platform: "LinkedIn",
    kind: "original",
    field: "AI",
    authorHandle: "Suvendu Kumar",
    authorName: "Suvendu Kumar",
    date: "1mo ago",
    url: "https://www.linkedin.com/posts/suvendu-kumar_rag-machinelearning-artificialintelligence-ugcPost-7523505500739612672-whmb/",
    text: `Most RAG systems in production are quietly lying to you.

A user asks a question, the retriever misses the paragraph on page 23, and the model fills the gap with an answer so confident you almost believe it.

I spent the last few months building Allcited to fix this exact failure mode end-to-end.

The core rule: The model answers ONLY from your uploaded documents, and every single sentence is backed by an interactive citation to the exact page, table, or section. If the answer isn't there, it says so.

• Multi-format ingestion: PDF, DOCX, PPTX, XLSX, Markdown, URLs, and scanned paper via local OCR.
• Grounded answers: Streams responses in real-time with clickable [S1], [S2] badges.
• Calibrated refusals: Explicitly refuses out-of-scope questions instead of guessing.

My first test run scored 100% across every metric. That didn't mean my RAG pipeline was brilliant—it meant my test was broken. So I wrote 46 adversarial test questions targeting known RAG blind spots:
→ 82.9% accuracy with BM25 alone
→ 88.2% with naive vector search
→ 95.1% with the full pipeline (HyDE + 3-Way RRF + Cross-Encoder reranking)`,
    images: [
      "/images/public-thinking/li-allcited-1.jpg",
      "/images/public-thinking/li-allcited-2.jpg",
      "/images/public-thinking/li-allcited-3.jpg",
      "/images/public-thinking/li-allcited-4.jpg",
    ],
  },
  {
    id: "x-2121882179156517105",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@UPing123zzz",
    authorName: "UPing (reposted)",
    date: "Nov 15, 2026",
    url: "https://x.com/UPing123zzz/status/2121882179156517105",
    text: `When building RAG systems today, there’s one issue that’s especially easy to overlook.

A lot of people wire together PDF uploads, chunking, embeddings, a vector database, and an LLM, see that the model can answer questions, and think they’ve mastered RAG.

In reality, getting a retrieval pipeline to run and building a solid enterprise knowledge base are two very different things—every layer from data cleaning and version tracking to contract-aware chunking shapes downstream retrieval.`,
    images: ["/images/public-thinking/x-rag-arch.webp"],
  },
  {
    id: "x-2121310626308059190",
    platform: "X",
    kind: "repost",
    field: "Tech",
    authorHandle: "@moshhamedani",
    authorName: "Mosh Hamedani (reposted)",
    date: "Nov 14, 2026",
    url: "https://x.com/moshhamedani/status/2121310626308059190",
    text: "My prediction for 2027: Universities will start offering PhDs in figuring out how to use vibe-coded apps.",
    images: [],
  },
  {
    id: "x-2120041076535005507",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@RahulTechX",
    authorName: "RahulTechX (reposted)",
    date: "Nov 10, 2026",
    url: "https://x.com/RahulTechX/status/2120041076535005507",
    text: `Instead of spending 2 hours watching Netflix tonight, invest that time in this Stanford lecture.

It covers everything from tokenization and BPE to transformer architecture, the training pipeline, and next-token prediction—one of the clearest end-to-end breakdowns of how ChatGPT and Claude are built.`,
    images: ["/images/public-thinking/x-stanford-llm.webp"],
  },
  {
    id: "x-2118330413123055634",
    platform: "X",
    kind: "original",
    field: "AI",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Nov 5, 2026",
    url: "https://x.com/subh792465/status/2118330413123055634",
    text: `Most RAG systems lie when retrieval misses.
- I built Allcited: zero-hallucination document QA with clickable [S1] page citations & calibrated refusals.
- 46-trap benchmark: 82.9% (BM25) → 95.1% (Hybrid + Rerank)
Demo: allcited.vercel.app · Code: github.com/suvendu-2006/allcited
#RAG #AI`,
    images: [
      "/images/public-thinking/x-allcited-1.jpg",
      "/images/public-thinking/x-allcited-2.jpg",
      "/images/public-thinking/x-allcited-3.jpg",
      "/images/public-thinking/x-allcited-4.jpg",
    ],
  },
  {
    id: "x-2115559442376716294",
    platform: "X",
    kind: "repost",
    field: "Agents",
    authorHandle: "@hayatomaruu",
    authorName: "hayatomaruu (reposted)",
    date: "Oct 29, 2026",
    url: "https://x.com/hayatomaruu/status/2115559442376716294",
    text: `"The biggest mistake in AI right now — people are forcing agents to work instead of mastering the harness engineering for the model first."

Opus 5.5 → Prompts → Agents → Graphs → Harness
Demos are easy — products take a decade. Build the foundation first, and reliable agents emerge on their own.`,
    images: [
      "/images/public-thinking/x-karpathy-harness-1.webp",
      "/images/public-thinking/x-karpathy-harness-2.jpg",
    ],
  },
  {
    id: "x-2114014120064217157",
    platform: "X",
    kind: "repost",
    field: "Agents",
    authorHandle: "@0xCodila",
    authorName: "0xCodila (reposted)",
    date: "Oct 24, 2026",
    url: "https://x.com/0xCodila/status/2114014120064217157",
    text: `Google just released a free 2-hour course on full Harness engineering from 0% to 100%:
0% → Harness engineering from scratch
15% → Build your first agent the right way
30% → Eval engineering: Chief of Staff agent
65% → Loop engineering
100% → Self-improving graphs system that works 24/7

Most people keep trusting an agent that "looks right"—the real upgrade is a Harness that tests, judges, and rewrites your agent until it works.`,
    images: [
      "/images/public-thinking/x-google-harness-1.webp",
      "/images/public-thinking/x-google-harness-2.jpg",
    ],
  },
  {
    id: "x-2113918512699965727",
    platform: "X",
    kind: "repost",
    field: "Tech",
    authorHandle: "@piyushgarg_dev",
    authorName: "Piyush Garg (reposted)",
    date: "Oct 24, 2026",
    url: "https://x.com/piyushgarg_dev/status/2113918512699965727",
    text: `5 things every dev should do this week:

• Add .env to .gitignore (check your history too)
• Pin your dependency versions
• Turn on 2FA for GitHub and npm
• Rotate keys you've shared in Slack or Discord
• Run npm audit / pip-audit

Takes 30 minutes. Can save your whole company.`,
    images: [],
  },
  {
    id: "x-2108604227643719745",
    platform: "X",
    kind: "repost",
    field: "Tech",
    authorHandle: "@elonmusk",
    authorName: "Elon Musk (reposted)",
    date: "Oct 9, 2026",
    url: "https://x.com/elonmusk/status/2108604227643719745",
    text: `Dear Prime Minister Ambani,

Please accept my humble apologies for not realizing that you are the real boss of India.

Naturally, you would prefer to maintain your monopolistic exploitation of the great people of India, but would you nonetheless consider allowing Starlink to compete?

There are many areas of India with no Internet access, which denies children education and small businesses access to a global market. Starlink would change their lives for the better.`,
    images: [],
  },
  {
    id: "li-7517269014973370368",
    platform: "LinkedIn",
    kind: "original",
    field: "Tech",
    authorHandle: "Suvendu Kumar",
    authorName: "Suvendu Kumar",
    date: "2mo ago",
    url: "https://www.linkedin.com/posts/suvendu-kumar_sih2026-hackin26-tridentacademyoftechnology-share-7517269014973370368-IXio/",
    text: `I took part in HACKIN26, the internal round for Smart India Hackathon 2026, at Trident Academy of Technology in Bhubaneswar.

Our problem statement was to build an AI-powered system that detects anomalies, fraud and inefficiencies in how the MPLADS scheme is implemented.

So we built SATARK-MPLADS. Every MP gets ₹5 Cr a year for local development work, and the portal checks whether the work records in e-SAKSHI actually match the payments in PFMS. When they don’t, it flags them—running 15 automated checks including ghost works, tender splitting, duplicate payments and vendor cartels.

We tested it on 53,197 real public works and 29,000 official MoSPI expenditure records, which was the part that made it feel real to us.`,
    images: ["/images/public-thinking/li-satark-hackin26.jpg"],
  },
  {
    id: "li-7515073380933619712",
    platform: "LinkedIn",
    kind: "original",
    field: "Tech",
    authorHandle: "Suvendu Kumar",
    authorName: "Suvendu Kumar",
    date: "2mo ago",
    url: "https://www.linkedin.com/posts/suvendu-kumar_publicaccountability-machinelearning-fastapi-share-7515073380933619712-wdkZ/",
    text: `India allocates thousands of crores every year under MPLADS for local development. Tracking where that money goes is still surprisingly hard.

So I built SATARK, a forensic audit platform for public development funds:
1. Flags contract splitting, inflated estimates, and duplicate works across 540+ constituencies
2. Scores project risk using audit rules plus ML (Benford's Law, anomaly detection, NLP text similarity)
3. Runs on a React + TypeScript frontend and a FastAPI backend with sub-second responses
4. Lets any citizen look up their MP, district, or constituency in seconds`,
    images: [],
    linkPreview: {
      title: "SATARK-MPLADS | National Intelligence & Forensic Command Center",
      href: "https://mplads-intelligence-portal.vercel.app",
    },
  },
  {
    id: "x-2101948696774750591",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@Vinay_bharambe",
    authorName: "Vinay Bharambe (reposted)",
    date: "Sep 21, 2026",
    url: "https://x.com/Vinay_bharambe/status/2101948696774750591",
    text: `Goldmine for AI Engineers! 📌

10 open-source repositories worth keeping bookmarked—from Python-100-Days and ML-For-Beginners to LLMs-from-scratch, Generative AI for Beginners, OpenAI Cookbook, Stable Diffusion, AI Agents for Beginners, Pathway LLM App, and Segment Anything.

Pick one based on where you are. Build something. Then move to the next.`,
    images: ["/images/public-thinking/x-10-repos.jpg"],
  },
  {
    id: "x-2056842018954059853",
    platform: "X",
    kind: "repost",
    field: "AI",
    authorHandle: "@shiri_shh",
    authorName: "shiri_shh (reposted)",
    date: "May 20, 2026",
    url: "https://x.com/shiri_shh/status/2056842018954059853",
    text: `GOOGLE JUST SHIPPED ITS ENTIRE 2026 ROADMAP IN ONE KEYNOTE:

Gemini 3.5 Flash & Pro · Gemini Omni (editable video) · Gemini Spark personal agent · Daily Brief · Universal Cart · Information Agents · Android XR Glasses · Android Halo · Antigravity 2.0 · Flow + Flow Music`,
    images: ["/images/public-thinking/x-google-2026.webp"],
  },
  {
    id: "x-2056795168326754759",
    platform: "X",
    kind: "repost",
    field: "Agents",
    authorHandle: "@antigravity",
    authorName: "Antigravity (reposted)",
    date: "May 19, 2026",
    url: "https://x.com/antigravity/status/2056795168326754759",
    text: `Introducing Antigravity 2.0, a new standalone desktop application that delivers fully on that original glimpse of a truly agent-optimized experience.

Rebuilt from the ground up with multi-agent teams, scheduled tasks, native voice and one-click integration with other Google products.`,
    images: ["/images/public-thinking/x-antigravity-2.webp"],
  },
  {
    id: "x-2035946461251469395",
    platform: "X",
    kind: "original",
    field: "Art",
    authorHandle: "@subh792465",
    authorName: "subh",
    date: "Mar 23, 2026",
    url: "https://x.com/subh792465/status/2035946461251469395",
    text: "Even though I'm posting this to get a 20% off coupon, I cant avoid saying it's freaking cool: lo.cafe/notchnook",
    images: [],
  },
];
