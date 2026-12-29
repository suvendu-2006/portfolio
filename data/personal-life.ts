import type { StudioLangId } from "@/lib/scene-studio";

/**
 * Personal Life & Playground Reading Column content for Mode 2 (`studio`).
 * - `PERSONAL_HEADINGS`: Complete ordered outline rendered on the Left Tick Ruler.
 * - `personalLifeByLang`: Populated sections in English, Spanish, French, Italian, and Japanese.
 */

export interface PersonalHeading {
  id: string;
  label: string;
}

export const PERSONAL_HEADINGS: ReadonlyArray<PersonalHeading> = [
  { id: "hi-friend", label: "Hi friend!" },
  { id: "fun-projects", label: "Fun Projects" },
  { id: "documenting-my-learnings", label: "Documenting my learnings" },
  { id: "tech-i-am-a-dau-of", label: "Tech I am a DAU of" },
  { id: "books-that-made-me-see-life-differently", label: "Books that made me see life differently" },
  { id: "train-of-thought", label: "Train of thought (choo choo)" },
  { id: "books-i-want-to-read", label: "Books I want to read" },
  { id: "food-to-feed-the-mind", label: "Food to feed the mind" },
  { id: "institutions-i-find-fascinating", label: "Institutions I find fascinating" },
  { id: "movies-that-shaped-my-understanding", label: "Movies that shaped my understanding of the world" },
  { id: "movies-i-need-to-watch", label: "Movies I need to watch" },
  { id: "tv-shows-that-stuck-with-me", label: "TV shows that stuck with me" },
  { id: "podcasts-i-routinely-listen-to", label: "Podcasts I routinely listen to" },
  { id: "if-i-could-live-multiple-lives", label: "If I could live multiple lives" },
  { id: "inspiration-lineage", label: "Inspiration lineage" },
  { id: "rcbs-history", label: "RCB\u2019s history" },
  { id: "mom-tribute", label: "Mom tribute" },
  { id: "my-favorite-classes-in-school", label: "My favourite classes in school" },
  { id: "interests", label: "Interests" },
  { id: "weird-childhood-obsessions", label: "Weird childhood obsessions" },
  { id: "artists-i-obsessively-love", label: "Artists I Obsessively Love" },
  { id: "sounds-of-my-life", label: "Sounds of My Life" },
  { id: "my-favourite-places-in-the-world", label: "My favourite places in the world" },
  { id: "my-favourite-places-in-norway", label: "My favourite places in Norway" },
  { id: "new-nostalgia", label: "New Nostalgia" },
  { id: "fun-websites-i-love", label: "Fun websites I love" },
  { id: "caffeine-spots", label: "Caffeine spots" },
  { id: "life-motto", label: "Life motto (WIP)" },
  { id: "minds-i-like-to-follow", label: "Minds I like to follow" },
  { id: "best-compliment-you-can-give-someone", label: "Best compliment you can give someone" },
  { id: "friends", label: "Some of my wonderful friends" },
  { id: "website-philosophy", label: "Philosophy around personal websites" },
  { id: "design-signs", label: "Early signs you might love craft & design" },
  { id: "transferable-skills", label: "Highly transferable skills & intuition" },
  { id: "no-bad-design", label: "Notes on good design & taste" },
  { id: "furniture", label: "Objects & spaces I love" },
  { id: "words-concepts", label: "Words & concepts I like" },
  { id: "presence-on-the-internet", label: "Presence on the internet" },
];

export type StreamingPlatform =
  | "netflix"
  | "hbo"
  | "prime"
  | "bbc"
  | "hulu"
  | "max";

export type PersonalTextSegment =
  | { type: "text"; value: string }
  | { type: "wavy"; value: string; href?: string }
  | { type: "chip"; value: string }
  | { type: "platform"; platform: StreamingPlatform; label: string; href?: string }
  | { type: "avatar"; src: string; alt: string };

export interface PersonalTimelineItem {
  era: string;
  name: string;
  note?: string;
  image: string;
}

export interface PersonalFriendItem {
  name: string;
  site?: string;
  x?: string;
  linkedin?: string;
  isPlaceholder?: boolean;
}

export interface PersonalPostCard {
  author: string;
  handle: string;
  initial: string;
  text: string;
  href?: string;
}

export interface PersonalWordEntry {
  term: string;
  pos: string;
  definition: string;
  href?: string;
}

export interface PersonalZoomFigure {
  label: string;
  caption: string;
  src?: string;
}

export interface PersonalPresenceLink {
  label: string;
  href: string;
  handle?: string;
}

export interface PersonalSectionBlock {
  headingId: string;
  heading?: string;
  editedAt?: string;
  paragraphs: PersonalTextSegment[][];
  dauApps?: boolean;
  institutions?: boolean;
  rcbLogo?: boolean;
  bookCovers?: ReadonlyArray<string>;
  bookWikiUrls?: ReadonlyArray<string>;
  moviePosters?: ReadonlyArray<string>;
  podcastAvatars?: ReadonlyArray<string>;
  friends?: ReadonlyArray<PersonalFriendItem>;
  postCard?: PersonalPostCard;
  zoomFigure?: PersonalZoomFigure;
  wordsGlossary?: ReadonlyArray<PersonalWordEntry>;
  presenceLinks?: ReadonlyArray<PersonalPresenceLink>;
  subBlocks?: Array<{
    lead?: string;
    indent?: boolean;
    paragraphs?: PersonalTextSegment[][];
    quote?: {
      segments: PersonalTextSegment[];
      attribution: string;
    };
  }>;
  timeline?: PersonalTimelineItem[];
}

export interface PersonalLanguageOption {
  id: StudioLangId;
  label: string;
  flag: string;
}

/** Exactly the 5 requested languages (English, Spanish, French, Italian, Japanese). */
export const PERSONAL_LANGUAGES: ReadonlyArray<PersonalLanguageOption> = [
  { id: "en", label: "English", flag: "🇬🇧" },
  { id: "es", label: "Español", flag: "🇪🇸" },
  { id: "fr", label: "Français", flag: "🇫🇷" },
  { id: "it", label: "Italiano", flag: "🇮🇹" },
  { id: "ja", label: "日本語", flag: "🇯🇵" },
];

export interface LocalizedPersonalCopy {
  greeting: string;
  subtitle: string;
  sections: PersonalSectionBlock[];
  signOff: string;
}

const SATARK_LIVE = "https://mplads-intelligence-portal.vercel.app";
const SATARK_REPO = "https://github.com/suvendu-2006/mplads-intelligence-portal";
const ALLCITED_LIVE = "https://allcited.vercel.app";
const ALLCITED_REPO = "https://github.com/suvendu-2006/allcited";
const ORBIT_REPO = "https://github.com/suvendu-2006";

const YT_RAJ_SHAMANI = "https://www.youtube.com/@rajshamani";
const YT_HUBERMAN = "https://www.youtube.com/@hubermanlab";
const YT_HORMOZI = "https://www.youtube.com/@AlexHormozi";
const YT_LEX = "https://www.youtube.com/@lexfridman";
const YT_DOAC = "https://www.youtube.com/@TheDiaryOfACEO";

const SP_ED_SHEERAN = "https://open.spotify.com/artist/6eUKZXaKkcviH0Ku9w2n3V";
const SP_TAYLOR_SWIFT = "https://open.spotify.com/artist/06HL4z0CvFAxyc27GXpf02";
const SP_BRUNO_MARS = "https://open.spotify.com/artist/0du5cEVh5yTK9QJze8zA0C";
const SP_IMAGINE_DRAGONS = "https://open.spotify.com/artist/53XhwfbYqKCa1cC15pYq2q";
const SP_THE_WEEKND = "https://open.spotify.com/artist/1Xyo4u8uXC1ZmMpatF05PJ";
const LDV_ARTWORKS = "https://collections.louvre.fr/en/recherche?q=L%C3%A9onard%20de%20Vinci";

const TR_GOT_MAIN = "https://open.spotify.com/track/7JD5OoA5hGBJDCBecoGlCy";
const TR_SEE_YOU_AGAIN = "https://open.spotify.com/track/2JzZzZUQj3Qff7wapcbKjc";
const TR_BLINDING_LIGHTS = "https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b";
const TR_WAKE_ME_UP = "https://open.spotify.com/track/0nrRP2bk19rLc0orkWPQk2";
const TR_FADED = "https://open.spotify.com/track/698ItKASDavgwZ3WjaWjtz";
const TR_FAIRYTALE = "https://open.spotify.com/search/Fairytale%20Alexander%20Rybak";

const BOOKS_DIFFERENTLY_COVERS = [
  "/images/books/subtle-art.jpg",
  "/images/books/everything-is-fucked.jpg",
  "/images/books/ego-is-the-enemy.jpg",
  "/images/books/attention-is-all-you-need.svg",
] as const;

const BOOKS_DIFFERENTLY_WIKI = [
  "https://en.wikipedia.org/wiki/The_Subtle_Art_of_Not_Giving_a_Fuck",
  "https://en.wikipedia.org/wiki/Everything_Is_Fucked",
  "https://en.wikipedia.org/wiki/Ego_Is_the_Enemy",
  "https://en.wikipedia.org/wiki/Attention_Is_All_You_Need",
] as const;

const BOOKS_WANT_COVERS = [
  "/images/books/sapiens.jpg",
  "/images/books/anne-frank.jpg",
  "/images/books/pride-and-prejudice.jpg",
  "/images/books/48-laws.jpg",
  "/images/books/let-them.jpg",
] as const;

const BOOKS_WANT_WIKI = [
  "https://en.wikipedia.org/wiki/Sapiens:_A_Brief_History_of_Humankind",
  "https://en.wikipedia.org/wiki/The_Diary_of_a_Young_Girl",
  "https://en.wikipedia.org/wiki/Pride_and_Prejudice",
  "https://en.wikipedia.org/wiki/The_48_Laws_of_Power",
  "https://en.wikipedia.org/wiki/Mel_Robbins",
] as const;

const MOVIE_SHAPED_POSTERS = [
  "/images/movies/shawshank.jpg",
  "/images/movies/godfather.jpg",
  "/images/movies/girl-next-door.jpg",
  "/images/movies/odyssey.jpg",
  "/images/movies/project-hail-mary.jpg",
  "/images/movies/notebook.jpg",
  "/images/movies/inception.jpg",
  "/images/movies/pursuit-of-happyness.jpg",
  "/images/movies/good-will-hunting.jpg",
  "/images/movies/wolf-of-wall-street.jpg",
  "/images/movies/arrival.jpg",
  "/images/movies/pad-man.jpg",
] as const;

const MOVIE_WATCH_POSTERS = [
  "/images/movies/before-sunrise.jpg",
  "/images/movies/before-sunset.jpg",
  "/images/movies/before-midnight.jpg",
  "/images/movies/fight-club.jpg",
  "/images/movies/the-matrix.jpg",
  "/images/movies/life-is-beautiful.jpg",
  "/images/movies/gladiator.jpg",
] as const;

const MAPS = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

const PODCAST_AVATARS = [
  "/images/podcasts/raj-shamani.jpg",
  "/images/podcasts/andrew-huberman.jpg",
  "/images/podcasts/alex-hormozi.jpg",
  "/images/podcasts/lex-fridman.jpg",
  "/images/podcasts/steven-bartlett.jpg",
] as const;

const WEB_NEAL = "https://neal.fun";
const WEB_RADIO_GARDEN = "https://radio.garden";
const WEB_WINDOW_SWAP = "https://www.window-swap.com";
const WEB_GEOGUESSR = "https://www.geoguessr.com";
const WEB_USELESS = "https://theuselessweb.com";
const WEB_QUICK_DRAW = "https://quickdraw.withgoogle.com";
const WEB_SOFT_MURMUR = "https://asoftmurmur.com";

const BASE_PERSONAL_LIFE_BY_LANG: Record<StudioLangId, LocalizedPersonalCopy> = {
  en: {
    greeting: "Hi friend :)",
    subtitle: "Welcome to my delightfully chaotic cranium. 🌀",
    sections: [
      {
        headingId: "hi-friend",
        paragraphs: [
          [
            { type: "text", value: "I\u2019m " },
            { type: "wavy", value: "Shuv" },
            {
              type: "text",
              value:
                ", born of Bhubaneswar\u2019s sunshine, fluent in Hindi, and moderately conversant in ",
            },
            { type: "chip", value: "Error Messages" },
            {
              type: "text",
              value:
                ". I\u2019m an AI/ML student who builds things, breaks them, and then calls it \u201Cresearch\u201D.",
            },
          ],
          [
            {
              type: "text",
              value:
                "This website was inspired by someone with a profound knowledge of art. I wanted a digital sanctuary for my unruly thoughts, something that could age with me, preferably ",
            },
            { type: "wavy", value: "more gracefully than my code" },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value:
                "It\u2019s also an experiment: how far can I push AI if I hand it my whole story? My current co-conspirators are ",
            },
            { type: "chip", value: "Opus 5.6" },
            { type: "text", value: " and " },
            { type: "chip", value: "Fable 5.2" },
            { type: "text", value: ". Neither has asked for a salary yet." },
          ],
        ],
        subBlocks: [
          {
            lead: "My philosophy on building:",
            paragraphs: [
              [
                { type: "text", value: "Vibe code if you must, but " },
                { type: "wavy", value: "comprehend what you conjure" },
                {
                  type: "text",
                  value:
                    ". Know what your product is and how its innards work before surrendering the steering wheel to a model. Otherwise you may ship something magnificent that precisely nobody uses, including its bewildered creator.",
                },
              ],
            ],
          },
          {
            lead: "How I strive to live:",
            quote: {
              segments: [
                {
                  type: "text",
                  value:
                    "\u201CThe desire for more positive experience is itself a negative experience. And, paradoxically, ",
                },
                {
                  type: "wavy",
                  value: "the acceptance of one\u2019s negative experience is itself a positive experience",
                },
                { type: "text", value: ".\u201D" },
              ],
              attribution: "\u2013 Mark Manson, The Subtle Art of Not Giving a Fuck",
            },
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "In short: frantically chasing happiness can be exhausting, while making peace with the rough bits is oddly liberating. My bugs are delighted to hear this.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "fun-projects",
        heading: "Fun Projects",
        paragraphs: [
          [
            { type: "wavy", value: "SATARK-MPLADS", href: SATARK_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: SATARK_REPO },
            {
              type: "text",
              value:
                ") was my most painful project. It checks public works all over India, and it ate 3.5 billion+ tokens and more than 45 days of my life. It was also the funniest, mostly because crying wasn\u2019t fixing any bugs.",
            },
          ],
          [
            { type: "wavy", value: "Allcited", href: ALLCITED_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: ALLCITED_REPO },
            {
              type: "text",
              value:
                ") was medium hard, since it has to show proof for its answers. ",
            },
            { type: "wavy", value: "ORBIT", href: ORBIT_REPO },
            {
              type: "text",
              value:
                " was the easiest, which honestly makes me a little suspicious.",
            },
          ],
          [
            { type: "text", value: "Then there\u2019s " },
            { type: "chip", value: "Echo" },
            {
              type: "text",
              value:
                ", my AI voice assistant that can control your computer and get tasks done. It\u2019s still in beta, so it listens well and occasionally has its own opinions.",
            },
          ],
        ],
      },
      {
        headingId: "documenting-my-learnings",
        heading: "Documenting my learnings",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "I\u2019m learning machine learning from Andrew Ng on Coursera, along with DBMS. My notes live in ",
            },
            { type: "chip", value: "Notion" },
            { type: "text", value: " or " },
            { type: "chip", value: "Obsidian" },
            {
              type: "text",
              value:
                ", where they look very organised and are occasionally even read. My biggest lesson came from life, not a textbook: ",
            },
            { type: "wavy", value: "never let anyone cross your personal boundaries" },
            {
              type: "text",
              value: ". Databases have access control, and so should you.",
            },
          ],
        ],
      },
      {
        headingId: "tech-i-am-a-dau-of",
        dauApps: true,
        heading: "Tech I am a DAU of",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "These are the digital essentials that happily hijack more than 40 minutes of my day, every single day. My daily survival kit runs on ",
            },
            { type: "chip", value: "Claude" },
            { type: "text", value: ", " },
            { type: "chip", value: "Gemini" },
            { type: "text", value: ", " },
            { type: "chip", value: "Antigravity" },
            { type: "text", value: ", and " },
            { type: "chip", value: "Wispr Flow" },
            { type: "text", value: " for building, " },
            { type: "chip", value: "Notion" },
            { type: "text", value: " and " },
            { type: "chip", value: "Obsidian" },
            { type: "text", value: " for pretending I\u2019m organized, and " },
            { type: "chip", value: "X" },
            { type: "text", value: ", " },
            { type: "chip", value: "Spotify" },
            { type: "text", value: ", and " },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " for scrolling, vibing, and keeping a certain green owl happy. On the side, ",
            },
            { type: "chip", value: "Slack" },
            { type: "text", value: " and " },
            { type: "chip", value: "Vercel" },
            {
              type: "text",
              value:
                " show up whenever it\u2019s time to chat or actually ship my code. Honestly, my screen-time report is basically a love letter to this lineup.",
            },
          ],
        ],
      },
      {
        headingId: "books-that-made-me-see-life-differently",
        bookCovers: BOOKS_DIFFERENTLY_COVERS,
        bookWikiUrls: BOOKS_DIFFERENTLY_WIKI,
        heading: "Books that made me see life differently",
        paragraphs: [],
        subBlocks: [
          {
            lead: "The Subtle Art of Not Giving a F*ck (Mark Manson)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "You only have so much care to give, so ",
                },
                { type: "wavy", value: "spend it wisely" },
                {
                  type: "text",
                  value:
                    ". A rude comment on X doesn\u2019t deserve a board meeting in my head.",
                },
              ],
            ],
          },
          {
            lead: "Everything Is F*cked: A Book About Hope (Mark Manson)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Hope matters, but waiting for life to get easier is a poor plan. Grow up, act well and stop expecting a reward for every good deed, however much my inner child protests.",
                },
              ],
            ],
          },
          {
            lead: "Ego Is the Enemy (Ryan Holiday)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Stay a student and ",
                },
                { type: "wavy", value: "let the work do the talking" },
                {
                  type: "text",
                  value:
                    ". My ego disagrees, but it has never fixed a single bug.",
                },
              ],
            ],
          },
          {
            lead: "Attention Is All You Need (Google\u2019s research paper)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "It introduced the Transformer, which learns which words matter to each other. My lesson: ",
                },
                { type: "wavy", value: "give attention to what matters" },
                {
                  type: "text",
                  value:
                    ", a skill my AI models have and my screen time lacks.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "train-of-thought",
        heading: "Train of thought (choo choo)",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "This is where my random ideas hang out, mostly after midnight.",
            },
          ],
        ],
        subBlocks: [
          {
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "1. RCB winning five IPL trophies in a row. A man can dream.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "2. Attention is all you need. Mine is stuck in tab twelve.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "3. Explaining my own code out loud is very humbling.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "4. Everyone is winging it. Some just have nicer calendars.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "5. Downloading a productivity app feels like work. It isn\u2019t.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "6. Consistency looks boring until people call it luck.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "7. One broken project teaches more than ten smooth tutorials.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "8. If I can\u2019t explain it in two lines, I don\u2019t get it yet.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "9. A deadline isn\u2019t real until the panic arrives.",
                },
              ],
              [
                {
                  type: "text",
                  value:
                    "10. Sometimes the best fix for a messy plan is delete.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "books-i-want-to-read",
        bookCovers: BOOKS_WANT_COVERS,
        bookWikiUrls: BOOKS_WANT_WIKI,
        heading: "Books I want to read",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "My reading wishlist is a delightfully chaotic mix that makes it look like I\u2019m preparing for five completely different lives at once.",
            },
          ],
        ],
        subBlocks: [
          {
            lead: "Sapiens",
            paragraphs: [
              [{ type: "text", value: "To unpack human history." }],
            ],
          },
          {
            lead: "The Diary of a Young Girl",
            paragraphs: [
              [{ type: "text", value: "To soak in deeply moving perspective." }],
            ],
          },
          {
            lead: "Pride and Prejudice",
            paragraphs: [
              [{ type: "text", value: "To enjoy some classic wit." }],
            ],
          },
          {
            lead: "The 48 Laws of Power",
            paragraphs: [
              [{ type: "text", value: "To sharpen my strategic instincts." }],
            ],
          },
          {
            lead: "The Let Them Theory",
            paragraphs: [
              [
                {
                  type: "text",
                  value: "To learn when to simply let go and ",
                },
                { type: "wavy", value: "protect my peace" },
                { type: "text", value: "." },
              ],
            ],
          },
          {
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Now I just need the discipline to close my terminal and actually turn to page one.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "food-to-feed-the-mind",
        heading: "Food to feed the mind",
        paragraphs: [
          [
            {
              type: "text",
              value: "My brain enjoys a rather mixed menu. There\u2019s a little ",
            },
            { type: "chip", value: "Vogue" },
            { type: "text", value: " for flavour and the " },
            { type: "chip", value: "New York Times" },
            { type: "text", value: ", served fresh through its " },
            { type: "chip", value: "WhatsApp" },
            { type: "text", value: " group. The main course is " },
            { type: "chip", value: "X" },
            {
              type: "text",
              value:
                ", where people share famous research papers and I open them with great ambition. Some I read, and the rest are marinating in my bookmarks. I call it a balanced diet, although ",
            },
            { type: "wavy", value: "my bookmarks are clearly overeating" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "institutions-i-find-fascinating",
        institutions: true,
        heading: "Institutions I find fascinating",
        paragraphs: [],
      },
      {
        headingId: "movies-that-shaped-my-understanding",
        moviePosters: MOVIE_SHAPED_POSTERS,
        heading: "Movies that shaped my understanding of the world",
        paragraphs: [],
        subBlocks: [
          {
            lead: "The Shawshank Redemption \u2013 Frank Darabont \u00b7 1994",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Hope can survive even behind very thick walls. Patience is a superpower, though mine expires while code is loading.",
                },
              ],
            ],
          },
          {
            lead: "The Godfather Trilogy \u2013 Francis Ford Coppola \u00b7 1972\u20131990",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Power can cost you the very family you meant to protect. Also, never discuss business without knowing who\u2019s listening.",
                },
              ],
            ],
          },
          {
            lead: "The Girl Next Door \u2013 Luke Greenfield \u00b7 2004",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "People are more than the labels others give them. Sometimes you have to risk your perfect plan for someone who matters.",
                },
              ],
            ],
          },
          {
            lead: "The Odyssey \u2013 Christopher Nolan \u00b7 2026",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "The road home can be longer and harder than the war itself. Stay stubborn, and don\u2019t trust every sweet voice along the way.",
                },
              ],
            ],
          },
          {
            lead: "Project Hail Mary \u2013 Phil Lord & Christopher Miller \u00b7 2026",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Survival in deep space takes curiosity, math, and an unexpected friend. Even light-years from home, science and stubborn optimism still find a way.",
                },
              ],
            ],
          },
          {
            lead: "The Notebook \u2013 Nick Cassavetes \u00b7 2004",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Love is mostly showing up, again and again. It still matters when memory starts to fade.",
                },
              ],
            ],
          },
          {
            lead: "Inception \u2013 Christopher Nolan \u00b7 2010",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "One small idea can grow big enough to change a whole life. So I check which thoughts are really mine, preferably before 3 a.m.",
                },
              ],
            ],
          },
          {
            lead: "The Pursuit of Happyness \u2013 Gabriele Muccino \u00b7 2006",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "A closed door is not the end of the road. Keep working, even when life keeps sending error messages.",
                },
              ],
            ],
          },
          {
            lead: "Good Will Hunting \u2013 Gus Van Sant \u00b7 1997",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Talent means little if fear keeps you hiding it. Letting someone help you is brave too.",
                },
              ],
            ],
          },
          {
            lead: "The Wolf of Wall Street \u2013 Martin Scorsese \u00b7 2013",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Ambition without ethics is a fast car with no brakes. It looks fun right until the wall arrives.",
                },
              ],
            ],
          },
          {
            lead: "Arrival \u2013 Denis Villeneuve \u00b7 2016",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Language can change how we see the world. Listen carefully before assuming the worst, even with aliens.",
                },
              ],
            ],
          },
          {
            lead: "Pad Man \u2013 R. Balki \u00b7 2018",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "One stubborn person can challenge a whole society\u2019s silence. Real innovation solves real problems for real people.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "movies-i-need-to-watch",
        moviePosters: MOVIE_WATCH_POSTERS,
        heading: "Movies I need to watch",
        paragraphs: [],
        subBlocks: [
          { lead: "Before Sunrise \u2013 Richard Linklater \u00b7 1995" },
          { lead: "Before Sunset \u2013 Richard Linklater \u00b7 2004" },
          { lead: "Before Midnight \u2013 Richard Linklater \u00b7 2013" },
          { lead: "Fight Club \u2013 David Fincher \u00b7 1999" },
          { lead: "The Matrix \u2013 The Wachowskis \u00b7 1999" },
          { lead: "Life Is Beautiful \u2013 Roberto Benigni \u00b7 1997" },
          { lead: "Gladiator \u2013 Ridley Scott \u00b7 2000" },
        ],
      },
      {
        headingId: "tv-shows-that-stuck-with-me",
        heading: "TV shows that stuck with me",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [
                { type: "text", value: "Sex Education \u2013 Awkward teenage truths \u00b7 2019" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80197526" },
              ],
              [
                { type: "text", value: "Game of Thrones \u2013 Battle for power \u00b7 2011" },
                { type: "platform", platform: "hbo", label: "HBO", href: "https://www.hbo.com/game-of-thrones" },
              ],
              [
                { type: "text", value: "Money Heist \u2013 The perfect robbery \u00b7 2017" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80192098" },
              ],
              [
                { type: "text", value: "The Witcher \u2013 Monsters and destiny \u00b7 2019" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80189685" },
              ],
              [
                { type: "text", value: "Sherlock \u2013 Genius detective mysteries \u00b7 2010" },
                { type: "platform", platform: "bbc", label: "BBC", href: "https://www.bbc.co.uk/programmes/b018ttws" },
              ],
              [
                { type: "text", value: "Adolescence \u2013 A family\u2019s nightmare \u00b7 2025" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81734560" },
              ],
              [
                { type: "text", value: "The Mentalist \u2013 Mind-reading crime solver \u00b7 2008" },
                { type: "platform", platform: "prime", label: "Prime Video", href: "https://www.primevideo.com/search?phrase=The%20Mentalist" },
              ],
              [
                { type: "text", value: "Teach You a Lesson \u2013 School justice squad \u00b7 2026" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/search?q=Teach%20You%20a%20Lesson" },
              ],
              [
                { type: "text", value: "The Rookie \u2013 Starting over, badge \u00b7 2018" },
                { type: "platform", platform: "hulu", label: "Hulu", href: "https://www.hulu.com/search?q=The%20Rookie" },
              ],
              [
                { type: "text", value: "The Pitt \u2013 Emergency room chaos \u00b7 2025" },
                { type: "platform", platform: "max", label: "Max", href: "https://www.max.com/search?q=The%20Pitt" },
              ],
              [
                { type: "text", value: "Alchemy of Souls \u2013 Magic and soul-swapping \u00b7 2022" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81517188" },
              ],
              [
                { type: "text", value: "Dark \u2013 Time-bending family secrets \u00b7 2017" },
                { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80100172" },
              ],
            ],
          },
        ],
      },
      {
        headingId: "podcasts-i-routinely-listen-to",
        podcastAvatars: PODCAST_AVATARS,
        heading: "Podcasts I routinely listen to",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [
                { type: "wavy", value: "Figuring Out", href: YT_RAJ_SHAMANI },
                { type: "text", value: " \u2013 Raj Shamani \u00b7 Big Indian conversations" },
              ],
              [
                { type: "wavy", value: "Huberman Lab", href: YT_HUBERMAN },
                { type: "text", value: " \u2013 Andrew Huberman \u00b7 Science for living" },
              ],
              [
                { type: "wavy", value: "The Game", href: YT_HORMOZI },
                { type: "text", value: " \u2013 Alex Hormozi \u00b7 Blunt business lessons" },
              ],
              [
                { type: "wavy", value: "Lex Fridman Podcast", href: YT_LEX },
                { type: "text", value: " \u2013 Lex Fridman \u00b7 Long, deep talks" },
              ],
              [
                { type: "wavy", value: "The Diary of a CEO", href: YT_DOAC },
                { type: "text", value: " \u2013 Steven Bartlett \u00b7 Success, unfiltered stories" },
              ],
            ],
          },
        ],
      },
      {
        headingId: "if-i-could-live-multiple-lives",
        heading: "If I could live multiple lives",
        paragraphs: [
          [{ type: "text", value: "If I could live multiple lives, I would be:" }],
        ],
        subBlocks: [
          {
            indent: true,
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "A researcher at an AI lab with unlimited tokens and the most advanced models",
                },
              ],
              [{ type: "text", value: "Michael Phelps, after a life swap" }],
              [{ type: "text", value: "Elon Musk\u2019s secretary" }],
              [{ type: "text", value: "The head of the CIA" }],
              [{ type: "text", value: "An astronaut on the Apollo 11 mission" }],
            ],
          },
        ],
      },
      {
        headingId: "inspiration-lineage",
        heading: "Inspiration lineage",
        paragraphs: [
          [{ type: "text", value: "Each name learned from or built on the one below." }],
        ],
        timeline: [
          { era: "1955\u20132011", name: "Steve Jobs", image: "/images/lineage/steve-jobs.jpg" },
          { era: "1909\u20131991", name: "Edwin Land", note: "Jobs\u2019s boyhood hero", image: "/images/lineage/edwin-land.jpg" },
          { era: "1868\u20131955", name: "Robert W. Wood", note: "whose textbook shaped Land", image: "/images/lineage/robert-wood.jpg" },
          { era: "1848\u20131901", name: "Henry Rowland", note: "Wood\u2019s teacher", image: "/images/lineage/henry-rowland.jpg" },
          { era: "1791\u20131867", name: "Michael Faraday", note: "whose research sparked an idea in Rowland", image: "/images/lineage/michael-faraday.jpg" },
          { era: "1778\u20131829", name: "Humphry Davy", note: "Faraday\u2019s mentor", image: "/images/lineage/humphry-davy.jpg" },
          { era: "1743\u20131794", name: "Antoine Lavoisier", note: "whose book set Davy experimenting", image: "/images/lineage/antoine-lavoisier.jpg" },
          { era: "1715\u20131780", name: "Condillac", note: "whose logic Lavoisier praised", image: "/images/lineage/condillac.jpg" },
          { era: "1643\u20131727", name: "Isaac Newton", note: "one of Condillac\u2019s inspirations", image: "/images/lineage/isaac-newton.jpg" },
          { era: "1564\u20131642", name: "Galileo Galilei", note: "whose work on motion Newton built on", image: "/images/lineage/galileo.jpg" },
          { era: "c. 287\u2013212 BC", name: "Archimedes", note: "who inspired Galileo", image: "/images/lineage/archimedes.jpg" },
          { era: "c. 4th century BC", name: "Eudoxus", note: "one of Archimedes\u2019 heroes", image: "/images/lineage/eudoxus.jpg" },
          { era: "c. 4th century BC", name: "Archytas", note: "Eudoxus\u2019s teacher", image: "/images/lineage/archytas.jpg" },
          { era: "c. 570\u2013495 BC", name: "Pythagoras", note: "whose tradition Archytas followed", image: "/images/lineage/pythagoras.jpg" },
          { era: "c. 624\u2013546 BC", name: "Thales", note: "said to have guided young Pythagoras", image: "/images/lineage/thales.jpg" },
          { era: "c. 2000\u2013500 BC", name: "Egyptian and Babylonian mathematicians and astronomers", image: "/images/lineage/babylonian-astronomy.jpg" },
          { era: "Deep prehistory", name: "Unnamed people who watched the stars", image: "/images/lineage/deep-prehistory.jpg" },
        ],
      },
      {
        headingId: "rcbs-history",
        rcbLogo: true,
        heading: "RCB\u2019s history",
        paragraphs: [
          [
            { type: "text", value: "I\u2019ve backed " },
            { type: "chip", value: "RCB" },
            { type: "text", value: " since 2013, mostly for " },
            { type: "chip", value: "VK" },
            { type: "text", value: " and " },
            { type: "chip", value: "ABD" },
            {
              type: "text",
              value:
                ". Every season I announced, \u201cThis year the trophy is ours,\u201d and every season the trophy had other plans. When it finally came in ",
            },
            { type: "chip", value: "2025" },
            {
              type: "text",
              value:
                " after 18 years, I went completely insane and gave the haters a speech, face to face, that can\u2019t be published on this website. ",
            },
            { type: "chip", value: "RCB" },
            { type: "text", value: " taught me to " },
            {
              type: "wavy",
              value: "wait, do my work without obsessing over the result",
            },
            {
              type: "text",
              value: ", and trust that it can arrive in its own time.",
            },
          ],
        ],
      },
      {
        headingId: "mom-tribute",
        heading: "Mom tribute",
        paragraphs: [[{ type: "text", value: "Coming soon." }]],
      },
      {
        headingId: "my-favorite-classes-in-school",
        heading: "My favourite classes in school",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Science was my favourite because it gave my imagination a huge playground. I once bought a drone without a camera and flew it until it lost signal and crashed. I couldn\u2019t find it, so my science teacher helped me track it down, which was not in the syllabus. I also became a ",
            },
            { type: "chip", value: "National Science Congress" },
            {
              type: "text",
              value:
                " finalist, proof that not all my experiments ended in a search party.",
            },
          ],
        ],
      },
      {
        headingId: "interests",
        heading: "Interests",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "My leading sport is doom scrolling, where I train without rest days. I also love cooking, and I\u2019m equally talented at spending money on things I absolutely didn\u2019t need. My one disciplined act is an 887-day ",
            },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " streak, which I guard like family treasure. The owl and I have an understanding: ",
            },
            { type: "wavy", value: "I show up, and nobody gets hurt" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "weird-childhood-obsessions",
        heading: "Weird childhood obsessions",
        paragraphs: [[{ type: "text", value: "Coming soon." }]],
      },
      {
        headingId: "artists-i-obsessively-love",
        heading: "Artists I Obsessively Love",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [
                { type: "wavy", value: "Ed Sheeran", href: SP_ED_SHEERAN },
                { type: "avatar", src: "/images/artists/ed-sheeran.jpg", alt: "Ed Sheeran" },
              ],
              [
                { type: "wavy", value: "Taylor Swift", href: SP_TAYLOR_SWIFT },
                { type: "avatar", src: "/images/artists/taylor-swift.jpg", alt: "Taylor Swift" },
              ],
              [
                { type: "wavy", value: "Bruno Mars", href: SP_BRUNO_MARS },
                { type: "avatar", src: "/images/artists/bruno-mars.jpg", alt: "Bruno Mars" },
              ],
              [
                { type: "wavy", value: "Imagine Dragons", href: SP_IMAGINE_DRAGONS },
                { type: "avatar", src: "/images/artists/imagine-dragons.jpg", alt: "Imagine Dragons" },
              ],
              [
                { type: "wavy", value: "The Weeknd", href: SP_THE_WEEKND },
                { type: "avatar", src: "/images/artists/the-weeknd.jpg", alt: "The Weeknd" },
              ],
              [
                { type: "wavy", value: "Leonardo da Vinci", href: LDV_ARTWORKS },
                { type: "avatar", src: "/images/artists/leonardo-da-vinci.jpg", alt: "Leonardo da Vinci" },
              ],
            ],
          },
        ],
      },
      {
        headingId: "sounds-of-my-life",
        heading: "Sounds of My Life",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [
                { type: "wavy", value: "Game of Thrones Main Title (piano cover)", href: TR_GOT_MAIN },
                { type: "text", value: " \u2013 Ramin Djawadi" },
              ],
              [
                { type: "wavy", value: "See You Again", href: TR_SEE_YOU_AGAIN },
                { type: "text", value: " \u2013 Wiz Khalifa ft. Charlie Puth" },
              ],
              [
                { type: "wavy", value: "Blinding Lights", href: TR_BLINDING_LIGHTS },
                { type: "text", value: " \u2013 The Weeknd" },
              ],
              [
                { type: "wavy", value: "Wake Me Up", href: TR_WAKE_ME_UP },
                { type: "text", value: " \u2013 Avicii" },
              ],
              [
                { type: "wavy", value: "Faded", href: TR_FADED },
                { type: "text", value: " \u2013 Alan Walker" },
              ],
              [
                { type: "wavy", value: "Fairytale", href: TR_FAIRYTALE },
                { type: "text", value: " \u2013 Alexander Rybak" },
              ],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-the-world",
        heading: "My favourite places in the world",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Iceland", href: MAPS("Iceland") }, { type: "text", value: " \u2013 Fire meets ice" }],
              [{ type: "wavy", value: "Norway", href: MAPS("Norway") }, { type: "text", value: " \u2013 Fjords and northern lights" }],
              [{ type: "wavy", value: "Greece", href: MAPS("Greece") }, { type: "text", value: " \u2013 Blue seas, old myths" }],
              [{ type: "wavy", value: "Switzerland", href: MAPS("Switzerland") }, { type: "text", value: " \u2013 Postcard-perfect mountains" }],
              [{ type: "wavy", value: "Barcelona", href: MAPS("Barcelona, Spain") }, { type: "text", value: " \u2013 Art on every street" }],
              [{ type: "wavy", value: "Scotland", href: MAPS("Scotland") }, { type: "text", value: " \u2013 Castles and misty hills" }],
              [{ type: "wavy", value: "SF Bay Area", href: MAPS("San Francisco Bay Area, CA") }, { type: "text", value: " \u2013 Where tech dreams" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-norway",
        heading: "My favourite places in Norway",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Troms\u00f8", href: MAPS("Tromso, Norway") }, { type: "text", value: " \u2013 Chasing the aurora" }],
              [{ type: "wavy", value: "Lyngen Alps", href: MAPS("Lyngen Alps, Norway") }, { type: "text", value: " \u2013 Snowy peaks by the sea" }],
              [{ type: "wavy", value: "Lofoten Islands", href: MAPS("Lofoten Islands, Norway") }, { type: "text", value: " \u2013 Sharp mountains, fishing villages" }],
              [{ type: "wavy", value: "Geirangerfjord", href: MAPS("Geirangerfjord, Norway") }, { type: "text", value: " \u2013 Cliffs and waterfalls" }],
              [{ type: "wavy", value: "Trolltunga", href: MAPS("Trolltunga, Norway") }, { type: "text", value: " \u2013 A ledge above everything" }],
              [{ type: "wavy", value: "Preikestolen", href: MAPS("Preikestolen, Norway") }, { type: "text", value: " \u2013 Flat rock, giant drop" }],
              [{ type: "wavy", value: "Fl\u00e5m Railway", href: MAPS("Flam Railway, Norway") }, { type: "text", value: " \u2013 Mountains by train" }],
              [{ type: "wavy", value: "Senja", href: MAPS("Senja, Norway") }, { type: "text", value: " \u2013 Quiet, wild coastline" }],
            ],
          },
        ],
      },
      {
        headingId: "new-nostalgia",
        heading: "New Nostalgia",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Organising my files into projects takes me straight back to arranging books on a shelf as a child. Every item gets a home, and for one glorious moment I feel like a responsible person. The books stayed where I put them, though. My files quietly breed into ",
            },
            { type: "chip", value: "final_v2_really_final" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "fun-websites-i-love",
        heading: "Fun websites I love",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "neal.fun", href: WEB_NEAL }, { type: "text", value: " \u2013 Games and internet oddities" }],
              [{ type: "wavy", value: "Radio Garden", href: WEB_RADIO_GARDEN }, { type: "text", value: " \u2013 Spin the globe, hear radio" }],
              [{ type: "wavy", value: "WindowSwap", href: WEB_WINDOW_SWAP }, { type: "text", value: " \u2013 Strangers\u2019 window views" }],
              [{ type: "wavy", value: "GeoGuessr", href: WEB_GEOGUESSR }, { type: "text", value: " \u2013 Guess where you are" }],
              [{ type: "wavy", value: "The Useless Web", href: WEB_USELESS }, { type: "text", value: " \u2013 Gloriously pointless clicks" }],
              [{ type: "wavy", value: "Quick, Draw!", href: WEB_QUICK_DRAW }, { type: "text", value: " \u2013 AI guesses your doodles" }],
              [{ type: "wavy", value: "A Soft Murmur", href: WEB_SOFT_MURMUR }, { type: "text", value: " \u2013 Mix rain and waves" }],
            ],
          },
        ],
      },
      {
        headingId: "caffeine-spots",
        heading: "Caffeine spots",
        paragraphs: [
          [
            { type: "text", value: "For me there is only one caf\u00e9: " },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                ". Other places can be very fancy, with tiny cups and serious chalkboards, but ",
            },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                " is the real one. I walk in for one coffee, admire the price, and pretend it was a sound financial decision.",
            },
          ],
        ],
      },
      {
        headingId: "life-motto",
        heading: "Life motto (WIP)",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Make the world more fun." }],
              [{ type: "text", value: "Make the world more beautiful." }],
              [{ type: "text", value: "Make the world beautiful and fun." }],
              [{ type: "text", value: "Make the world more creatively self-actualized." }],
            ],
          },
          {
            paragraphs: [
              [{ type: "wavy", value: "Still a work in progress, just like me." }],
            ],
          },
        ],
      },
      {
        headingId: "best-compliment-you-can-give-someone",
        heading: "Best compliment you can give someone",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "\u201cYou have a beautiful mind.\u201d" }],
              [{ type: "text", value: "\u201cYou make ideas feel alive.\u201d" }],
              [{ type: "text", value: "\u201cYour mind is a fun place to be.\u201d" }],
              [{ type: "text", value: "\u201cMeeting you made my mind smile.\u201d" }],
              [{ type: "text", value: "\u201cTalking to you stretches my thinking.\u201d" }],
              [{ type: "text", value: "\u201cI leave every conversation with you thinking bigger.\u201d" }],
            ],
          },
        ],
      },
    ],
    signOff: "— Shuv",
  },
  es: {
    greeting: "Hola amigo :)",
    subtitle: "Bienvenido a mi cráneo deliciosamente caótico. 🌀",
    sections: [
      {
        headingId: "hi-friend",
        paragraphs: [
          [
            { type: "text", value: "Soy " },
            { type: "wavy", value: "Shuv" },
            {
              type: "text",
              value:
                ", nacido bajo el sol de Bhubaneswar, fluido en hindi y moderadamente conversador en ",
            },
            { type: "chip", value: "Error Messages" },
            {
              type: "text",
              value:
                ". Soy estudiante de IA/ML: construyo cosas, las rompo y luego lo llamo \u201Cinvestigación\u201D.",
            },
          ],
          [
            {
              type: "text",
              value:
                "Esta web nació inspirada por alguien con un profundo conocimiento del arte. Quería un santuario digital para mis ideas indomables, algo que envejeciera conmigo, preferiblemente ",
            },
            { type: "wavy", value: "con más gracia que mi código" },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value:
                "También es un experimento: ¿hasta dónde puedo llevar la IA si le entrego toda mi historia? Mis cómplices actuales son ",
            },
            { type: "chip", value: "Opus 5.6" },
            { type: "text", value: " y " },
            { type: "chip", value: "Fable 5.2" },
            { type: "text", value: ". Ninguno ha pedido sueldo todavía." },
          ],
        ],
        subBlocks: [
          {
            lead: "Mi filosofía al construir:",
            paragraphs: [
              [
                { type: "text", value: "Haz vibe code si hace falta, pero " },
                { type: "wavy", value: "comprende lo que invocas" },
                {
                  type: "text",
                  value:
                    ". Conoce qué es tu producto y cómo funcionan sus entrañas antes de ceder el volante a un modelo. Si no, puedes lanzar algo magnífico que nadie use, incluido su desconcertado creador.",
                },
              ],
            ],
          },
          {
            lead: "Cómo intento vivir:",
            quote: {
              segments: [
                {
                  type: "text",
                  value:
                    "\u201CEl deseo de una experiencia más positiva es en sí mismo una experiencia negativa. Y, paradójicamente, ",
                },
                {
                  type: "wavy",
                  value: "aceptar la propia experiencia negativa es en sí mismo una experiencia positiva",
                },
                { type: "text", value: ".\u201D" },
              ],
              attribution: "\u2013 Mark Manson, The Subtle Art of Not Giving a Fuck",
            },
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "En resumen: perseguir la felicidad frenéticamente agota, mientras hacer las paces con lo difícil resulta extrañamente liberador. Mis bugs están encantados de oírlo.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "fun-projects",
        heading: "Fun Projects",
        paragraphs: [
          [
            { type: "wavy", value: "SATARK-MPLADS", href: SATARK_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: SATARK_REPO },
            {
              type: "text",
              value:
                ") fue mi proyecto más doloroso. Revisa obras públicas en toda la India y consumió más de 3.5 mil millones de tokens y más de 45 días de mi vida. También fue el más gracioso, sobre todo porque llorar no arreglaba ningún bug.",
            },
          ],
          [
            { type: "wavy", value: "Allcited", href: ALLCITED_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: ALLCITED_REPO },
            {
              type: "text",
              value:
                ") tuvo dificultad media, ya que debe mostrar pruebas de sus respuestas. ",
            },
            { type: "wavy", value: "ORBIT", href: ORBIT_REPO },
            {
              type: "text",
              value:
                " fue el más fácil, lo cual sinceramente me parece un poco sospechoso.",
            },
          ],
          [
            { type: "text", value: "Luego está " },
            { type: "chip", value: "Echo" },
            {
              type: "text",
              value:
                ", mi asistente de voz con IA que controla tu computadora y completa tareas. Sigue en beta, así que escucha bien y de vez en cuando tiene sus propias opiniones.",
            },
          ],
        ],
      },
      {
        headingId: "documenting-my-learnings",
        heading: "Documenting my learnings",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Estoy aprendiendo machine learning con Andrew Ng en Coursera, junto con DBMS. Mis apuntes viven en ",
            },
            { type: "chip", value: "Notion" },
            { type: "text", value: " u " },
            { type: "chip", value: "Obsidian" },
            {
              type: "text",
              value:
                ", donde lucen muy organizados y de vez en cuando hasta los leo. Mi mayor lección vino de la vida, no de un libro: ",
            },
            { type: "wavy", value: "nunca dejes que nadie cruce tus límites personales" },
            {
              type: "text",
              value: ". Las bases de datos tienen control de acceso, y tú también deberías.",
            },
          ],
        ],
      },
      {
        headingId: "tech-i-am-a-dau-of",
        dauApps: true,
        heading: "Tech I am a DAU of",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Estos son los esenciales digitales que secuestran felizmente más de 40 minutos de mi día, todos los días. Mi kit diario funciona con ",
            },
            { type: "chip", value: "Claude" },
            { type: "text", value: ", " },
            { type: "chip", value: "Gemini" },
            { type: "text", value: ", " },
            { type: "chip", value: "Antigravity" },
            { type: "text", value: " y " },
            { type: "chip", value: "Wispr Flow" },
            { type: "text", value: " para construir; " },
            { type: "chip", value: "Notion" },
            { type: "text", value: " y " },
            { type: "chip", value: "Obsidian" },
            { type: "text", value: " para fingir que soy organizado; y " },
            { type: "chip", value: "X" },
            { type: "text", value: ", " },
            { type: "chip", value: "Spotify" },
            { type: "text", value: " y " },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " para hacer scroll, escuchar música y mantener feliz a cierto búho verde. A un lado, ",
            },
            { type: "chip", value: "Slack" },
            { type: "text", value: " y " },
            { type: "chip", value: "Vercel" },
            {
              type: "text",
              value:
                " aparecen cuando toca charlar o lanzar código. Mi reporte de tiempo de pantalla es básicamente una carta de amor a este elenco.",
            },
          ],
        ],
      },
      {
        headingId: "books-that-made-me-see-life-differently",
        bookCovers: BOOKS_DIFFERENTLY_COVERS,
        bookWikiUrls: BOOKS_DIFFERENTLY_WIKI,
        heading: "Books that made me see life differently",
        paragraphs: [],
        subBlocks: [
          {
            lead: "The Subtle Art of Not Giving a F*ck (Mark Manson)",
            paragraphs: [
              [
                { type: "text", value: "Tienes una cantidad limitada de atención, así que " },
                { type: "wavy", value: "gástala con sabiduría" },
                { type: "text", value: ". Un comentario grosero en X no merece una reunión en mi cabeza." },
              ],
            ],
          },
          {
            lead: "Everything Is F*cked: A Book About Hope (Mark Manson)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "La esperanza importa, pero esperar a que la vida sea más fácil es un mal plan. Madura, actúa bien y deja de esperar un premio por cada buena acción, por mucho que proteste mi niño interior.",
                },
              ],
            ],
          },
          {
            lead: "Ego Is the Enemy (Ryan Holiday)",
            paragraphs: [
              [
                { type: "text", value: "Sigue siendo aprendiz y " },
                { type: "wavy", value: "deja que el trabajo hable" },
                { type: "text", value: ". Mi ego no está de acuerdo, pero nunca ha arreglado un solo bug." },
              ],
            ],
          },
          {
            lead: "Attention Is All You Need (Paper de Google)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Introdujo el Transformer, que aprende qué palabras importan entre sí. Mi lección: ",
                },
                { type: "wavy", value: "presta atención a lo que importa" },
                {
                  type: "text",
                  value: ", una habilidad que mis modelos de IA tienen y mi tiempo de pantalla no.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "train-of-thought",
        heading: "Tren de pensamiento (chu chu)",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Aquí es donde pasan el rato mis ideas aleatorias, casi siempre pasada la medianoche.",
            },
          ],
        ],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "1. Que RCB gane cinco trofeos de la IPL seguidos. Soñar es gratis." }],
              [{ type: "text", value: "2. Attention is all you need. La mía sigue atrapada en la pestaña doce." }],
              [{ type: "text", value: "3. Explicar mi propio código en voz alta es un golpe de humildad." }],
              [{ type: "text", value: "4. Todo el mundo improvisa. Algunos solo tienen calendarios más bonitos." }],
              [{ type: "text", value: "5. Descargar una app de productividad se siente como trabajar. No lo es." }],
              [{ type: "text", value: "6. La constancia parece aburrida hasta que la llaman suerte." }],
              [{ type: "text", value: "7. Un proyecto roto enseña más que diez tutoriales perfectos." }],
              [{ type: "text", value: "8. Si no puedo explicarlo en dos líneas, aún no lo entiendo." }],
              [{ type: "text", value: "9. Una fecha límite no es real hasta que llega el pánico." }],
              [{ type: "text", value: "10. A veces la mejor solución para un plan caótico es borrar." }],
            ],
          },
        ],
      },
      {
        headingId: "books-i-want-to-read",
        bookCovers: BOOKS_WANT_COVERS,
        bookWikiUrls: BOOKS_WANT_WIKI,
        heading: "Libros que quiero leer",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Mi lista de lectura es una mezcla deliciosamente caótica que hace parecer que me preparo para cinco vidas distintas a la vez.",
            },
          ],
        ],
        subBlocks: [
          {
            lead: "Sapiens",
            paragraphs: [
              [{ type: "text", value: "Para desentrañar la historia humana." }],
            ],
          },
          {
            lead: "El diario de Ana Frank",
            paragraphs: [
              [{ type: "text", value: "Para empaparme de una perspectiva profundamente conmovedora." }],
            ],
          },
          {
            lead: "Orgullo y prejuicio",
            paragraphs: [
              [{ type: "text", value: "Para disfrutar de un ingenio clásico." }],
            ],
          },
          {
            lead: "Las 48 leyes del poder",
            paragraphs: [
              [{ type: "text", value: "Para afilar mis instintos estratégicos." }],
            ],
          },
          {
            lead: "La teoría Let Them",
            paragraphs: [
              [
                { type: "text", value: "Para aprender cuándo simplemente soltar y " },
                { type: "wavy", value: "proteger mi paz" },
                { type: "text", value: "." },
              ],
            ],
          },
          {
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Ahora solo necesito la disciplina para cerrar la terminal y pasar de verdad a la primera página.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "food-to-feed-the-mind",
        heading: "Alimento para la mente",
        paragraphs: [
          [
            { type: "text", value: "Mi cerebro disfruta de un menú bastante variado. Hay un poco de " },
            { type: "chip", value: "Vogue" },
            { type: "text", value: " para dar sabor y el " },
            { type: "chip", value: "New York Times" },
            { type: "text", value: ", servido fresco a través de su grupo de " },
            { type: "chip", value: "WhatsApp" },
            { type: "text", value: ". El plato principal es " },
            { type: "chip", value: "X" },
            {
              type: "text",
              value:
                ", donde la gente comparte papers famosos y yo los abro con gran ambición. Algunos los leo y el resto se queda marinando en mis marcadores. Lo llamo una dieta equilibrada, aunque ",
            },
            { type: "wavy", value: "mis marcadores claramente están comiendo de más" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "institutions-i-find-fascinating",
        institutions: true,
        heading: "Instituciones que me fascinan",
        paragraphs: [],
      },
      {
        headingId: "movies-that-shaped-my-understanding",
        moviePosters: MOVIE_SHAPED_POSTERS,
        heading: "Películas que moldearon mi forma de ver el mundo",
        paragraphs: [],
        subBlocks: [
          {
            lead: "Cadena perpetua – Frank Darabont · 1994",
            paragraphs: [[{ type: "text", value: "La esperanza sobrevive incluso tras muros muy gruesos. La paciencia es un superpoder, aunque el mío caduca mientras carga el código." }]],
          },
          {
            lead: "La trilogía de El Padrino – Francis Ford Coppola · 1972–1990",
            paragraphs: [[{ type: "text", value: "El poder puede costarte la misma familia que querías proteger. Y nunca hables de negocios sin saber quién escucha." }]],
          },
          {
            lead: "La vecina de al lado – Luke Greenfield · 2004",
            paragraphs: [[{ type: "text", value: "Las personas son mucho más que las etiquetas que otros les ponen. A veces hay que arriesgar tu plan perfecto por alguien que importa." }]],
          },
          {
            lead: "La Odisea – Christopher Nolan · 2026",
            paragraphs: [[{ type: "text", value: "El camino a casa puede ser más largo y duro que la propia guerra. Sé terco y no confíes en cada voz dulce del camino." }]],
          },
          {
            lead: "Project Hail Mary – Phil Lord & Christopher Miller · 2026",
            paragraphs: [[{ type: "text", value: "Sobrevivir en el espacio profundo exige curiosidad, matemáticas y un amigo inesperado. Incluso a años luz de casa, la ciencia y el optimismo terco encuentran salida." }]],
          },
          {
            lead: "El diario de Noa – Nick Cassavetes · 2004",
            paragraphs: [[{ type: "text", value: "El amor consiste sobre todo en aparecer, una y otra vez. Sigue importando incluso cuando la memoria empieza a desvanecerse." }]],
          },
          {
            lead: "Origen (Inception) – Christopher Nolan · 2010",
            paragraphs: [[{ type: "text", value: "Una pequeña idea puede crecer tanto como para cambiar toda una vida. Así que reviso qué pensamientos son míos, preferiblemente antes de las 3 a. m." }]],
          },
          {
            lead: "En busca de la felicidad – Gabriele Muccino · 2006",
            paragraphs: [[{ type: "text", value: "Una puerta cerrada no es el final del camino. Sigue trabajando, incluso cuando la vida no deja de lanzar mensajes de error." }]],
          },
          {
            lead: "El indomable Will Hunting – Gus Van Sant · 1997",
            paragraphs: [[{ type: "text", value: "El talento sirve de poco si el miedo te obliga a esconderlo. Dejar que alguien te ayude también es valentía." }]],
          },
          {
            lead: "El lobo de Wall Street – Martin Scorsese · 2013",
            paragraphs: [[{ type: "text", value: "La ambición sin ética es un coche rápido sin frenos. Parece divertido justo hasta que llega el muro." }]],
          },
          {
            lead: "La llegada (Arrival) – Denis Villeneuve · 2016",
            paragraphs: [[{ type: "text", value: "El lenguaje puede cambiar cómo vemos el mundo. Escucha con atención antes de suponer lo peor, incluso con extraterrestres." }]],
          },
          {
            lead: "Pad Man – R. Balki · 2018",
            paragraphs: [[{ type: "text", value: "Una sola persona terca puede desafiar el silencio de toda una sociedad. La verdadera innovación resuelve problemas reales para personas reales." }]],
          },
        ],
      },
      {
        headingId: "movies-i-need-to-watch",
        moviePosters: MOVIE_WATCH_POSTERS,
        heading: "Películas que tengo que ver",
        paragraphs: [],
        subBlocks: [
          { lead: "Antes del amanecer – Richard Linklater · 1995" },
          { lead: "Antes del atardecer – Richard Linklater · 2004" },
          { lead: "Antes del anochecer – Richard Linklater · 2013" },
          { lead: "El club de la lucha – David Fincher · 1999" },
          { lead: "Matrix – Las Wachowski · 1999" },
          { lead: "La vida es bella – Roberto Benigni · 1997" },
          { lead: "Gladiator – Ridley Scott · 2000" },
        ],
      },
      {
        headingId: "tv-shows-that-stuck-with-me",
        heading: "Series que se quedaron conmigo",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Sex Education – Verdades incómodas de la adolescencia · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80197526" }],
              [{ type: "text", value: "Juego de Tronos – Batalla por el poder · 2011" }, { type: "platform", platform: "hbo", label: "HBO", href: "https://www.hbo.com/game-of-thrones" }],
              [{ type: "text", value: "La casa de papel – El atraco perfecto · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80192098" }],
              [{ type: "text", value: "The Witcher – Monstruos y destino · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80189685" }],
              [{ type: "text", value: "Sherlock – Misterios de un detective genial · 2010" }, { type: "platform", platform: "bbc", label: "BBC", href: "https://www.bbc.co.uk/programmes/b018ttws" }],
              [{ type: "text", value: "Adolescence – La pesadilla de una familia · 2025" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81734560" }],
              [{ type: "text", value: "El mentalista – Detective que lee mentes · 2008" }, { type: "platform", platform: "prime", label: "Prime Video", href: "https://www.primevideo.com/search?phrase=The%20Mentalist" }],
              [{ type: "text", value: "Teach You a Lesson – Escuadrón de justicia escolar · 2026" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/search?q=Teach%20You%20a%20Lesson" }],
              [{ type: "text", value: "The Rookie – Empezar de nuevo, placa · 2018" }, { type: "platform", platform: "hulu", label: "Hulu", href: "https://www.hulu.com/search?q=The%20Rookie" }],
              [{ type: "text", value: "The Pitt – Caos en urgencias · 2025" }, { type: "platform", platform: "max", label: "Max", href: "https://www.max.com/search?q=The%20Pitt" }],
              [{ type: "text", value: "Alquimia de almas – Magia e intercambio de almas · 2022" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81517188" }],
              [{ type: "text", value: "Dark – Secretos familiares y viajes en el tiempo · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80100172" }],
            ],
          },
        ],
      },
      {
        headingId: "podcasts-i-routinely-listen-to",
        podcastAvatars: PODCAST_AVATARS,
        heading: "Podcasts que escucho habitualmente",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Figuring Out", href: YT_RAJ_SHAMANI }, { type: "text", value: " – Raj Shamani · Grandes conversaciones de la India" }],
              [{ type: "wavy", value: "Huberman Lab", href: YT_HUBERMAN }, { type: "text", value: " – Andrew Huberman · Ciencia para vivir mejor" }],
              [{ type: "wavy", value: "The Game", href: YT_HORMOZI }, { type: "text", value: " – Alex Hormozi · Lecciones directas de negocios" }],
              [{ type: "wavy", value: "Lex Fridman Podcast", href: YT_LEX }, { type: "text", value: " – Lex Fridman · Charlas largas y profundas" }],
              [{ type: "wavy", value: "The Diary of a CEO", href: YT_DOAC }, { type: "text", value: " – Steven Bartlett · Éxito e historias sin filtro" }],
            ],
          },
        ],
      },
      {
        headingId: "if-i-could-live-multiple-lives",
        heading: "Si pudiera vivir varias vidas",
        paragraphs: [[{ type: "text", value: "Si pudiera vivir varias vidas, sería:" }]],
        subBlocks: [
          {
            indent: true,
            paragraphs: [
              [{ type: "text", value: "Investigador en un laboratorio de IA con tokens ilimitados y los modelos más avanzados" }],
              [{ type: "text", value: "Michael Phelps, tras un intercambio de vidas" }],
              [{ type: "text", value: "El secretario de Elon Musk" }],
              [{ type: "text", value: "El director de la CIA" }],
              [{ type: "text", value: "Un astronauta en la misión Apolo 11" }],
            ],
          },
        ],
      },
      {
        headingId: "inspiration-lineage",
        heading: "Linaje de inspiración",
        paragraphs: [[{ type: "text", value: "Cada nombre aprendió o construyó sobre el anterior." }]],
        timeline: [
          { era: "1955–2011", name: "Steve Jobs", image: "/images/lineage/steve-jobs.jpg" },
          { era: "1909–1991", name: "Edwin Land", note: "héroe de infancia de Jobs", image: "/images/lineage/edwin-land.jpg" },
          { era: "1868–1955", name: "Robert W. Wood", note: "cuyo libro marcó a Land", image: "/images/lineage/robert-wood.jpg" },
          { era: "1848–1901", name: "Henry Rowland", note: "maestro de Wood", image: "/images/lineage/henry-rowland.jpg" },
          { era: "1791–1867", name: "Michael Faraday", note: "cuya investigación inspiró a Rowland", image: "/images/lineage/michael-faraday.jpg" },
          { era: "1778–1829", name: "Humphry Davy", note: "mentor de Faraday", image: "/images/lineage/humphry-davy.jpg" },
          { era: "1743–1794", name: "Antoine Lavoisier", note: "cuyo libro llevó a Davy a experimentar", image: "/images/lineage/antoine-lavoisier.jpg" },
          { era: "1715–1780", name: "Condillac", note: "cuya lógica elogió Lavoisier", image: "/images/lineage/condillac.jpg" },
          { era: "1643–1727", name: "Isaac Newton", note: "una de las inspiraciones de Condillac", image: "/images/lineage/isaac-newton.jpg" },
          { era: "1564–1642", name: "Galileo Galilei", note: "en cuya obra sobre el movimiento se apoyó Newton", image: "/images/lineage/galileo.jpg" },
          { era: "c. 287–212 a. C.", name: "Arquímedes", note: "quien inspiró a Galileo", image: "/images/lineage/archimedes.jpg" },
          { era: "c. siglo IV a. C.", name: "Eudoxo", note: "uno de los héroes de Arquímedes", image: "/images/lineage/eudoxus.jpg" },
          { era: "c. siglo IV a. C.", name: "Arquitas", note: "maestro de Eudoxo", image: "/images/lineage/archytas.jpg" },
          { era: "c. 570–495 a. C.", name: "Pitágoras", note: "cuya tradición siguió Arquitas", image: "/images/lineage/pythagoras.jpg" },
          { era: "c. 624–546 a. C.", name: "Tales", note: "quien habría guiado al joven Pitágoras", image: "/images/lineage/thales.jpg" },
          { era: "c. 2000–500 a. C.", name: "Matemáticos y astrónomos egipcios y babilonios", image: "/images/lineage/babylonian-astronomy.jpg" },
          { era: "Prehistoria profunda", name: "Personas anónimas que observaban las estrellas", image: "/images/lineage/deep-prehistory.jpg" },
        ],
      },
      {
        headingId: "rcbs-history",
        rcbLogo: true,
        heading: "La historia del RCB",
        paragraphs: [
          [
            { type: "text", value: "Apoyo al " },
            { type: "chip", value: "RCB" },
            { type: "text", value: " desde 2013, sobre todo por " },
            { type: "chip", value: "VK" },
            { type: "text", value: " y " },
            { type: "chip", value: "ABD" },
            {
              type: "text",
              value:
                ". Cada temporada anunciaba: «Este año el trofeo es nuestro», y cada temporada el trofeo tenía otros planes. Cuando por fin llegó en ",
            },
            { type: "chip", value: "2025" },
            {
              type: "text",
              value:
                " tras 18 años, me volví completamente loco y les di a los críticos un discurso, cara a cara, que no se puede publicar en esta web. El ",
            },
            { type: "chip", value: "RCB" },
            { type: "text", value: " me enseñó a " },
            {
              type: "wavy",
              value: "esperar, hacer mi trabajo sin obsesionarme con el resultado",
            },
            {
              type: "text",
              value: " y confiar en que llegará a su debido tiempo.",
            },
          ],
        ],
      },
      {
        headingId: "mom-tribute",
        heading: "Homenaje a mamá",
        paragraphs: [[{ type: "text", value: "Próximamente." }]],
      },
      {
        headingId: "my-favorite-classes-in-school",
        heading: "Mis clases favoritas en el colegio",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Ciencias era mi favorita porque le daba a mi imaginación un enorme patio de juegos. Una vez compré un dron sin cámara y lo volé hasta que perdió la señal y se estrelló. No lo encontraba, así que mi profesor de ciencias me ayudó a rastrearlo, algo que no estaba en el temario. También llegué a ser finalista del ",
            },
            { type: "chip", value: "National Science Congress" },
            {
              type: "text",
              value:
                ", prueba de que no todos mis experimentos terminaron en una brigada de búsqueda.",
            },
          ],
        ],
      },
      {
        headingId: "interests",
        heading: "Intereses",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Mi deporte principal es el doom scrolling, donde entreno sin días de descanso. También me encanta cocinar y tengo el mismo talento para gastar dinero en cosas que no necesitaba en absoluto. Mi único acto disciplinado es una racha de 887 días en ",
            },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                ", que protejo como un tesoro familiar. El búho y yo tenemos un acuerdo: ",
            },
            { type: "wavy", value: "yo aparezco y nadie sale herido" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "weird-childhood-obsessions",
        heading: "Obsesiones raras de la infancia",
        paragraphs: [[{ type: "text", value: "Próximamente." }]],
      },
      {
        headingId: "artists-i-obsessively-love",
        heading: "Artistas que amo obsesivamente",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Ed Sheeran", href: SP_ED_SHEERAN }, { type: "avatar", src: "/images/artists/ed-sheeran.jpg", alt: "Ed Sheeran" }],
              [{ type: "wavy", value: "Taylor Swift", href: SP_TAYLOR_SWIFT }, { type: "avatar", src: "/images/artists/taylor-swift.jpg", alt: "Taylor Swift" }],
              [{ type: "wavy", value: "Bruno Mars", href: SP_BRUNO_MARS }, { type: "avatar", src: "/images/artists/bruno-mars.jpg", alt: "Bruno Mars" }],
              [{ type: "wavy", value: "Imagine Dragons", href: SP_IMAGINE_DRAGONS }, { type: "avatar", src: "/images/artists/imagine-dragons.jpg", alt: "Imagine Dragons" }],
              [{ type: "wavy", value: "The Weeknd", href: SP_THE_WEEKND }, { type: "avatar", src: "/images/artists/the-weeknd.jpg", alt: "The Weeknd" }],
              [{ type: "wavy", value: "Leonardo da Vinci", href: LDV_ARTWORKS }, { type: "avatar", src: "/images/artists/leonardo-da-vinci.jpg", alt: "Leonardo da Vinci" }],
            ],
          },
        ],
      },
      {
        headingId: "sounds-of-my-life",
        heading: "Sonidos de mi vida",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Game of Thrones Main Title (piano cover)", href: TR_GOT_MAIN }, { type: "text", value: " – Ramin Djawadi" }],
              [{ type: "wavy", value: "See You Again", href: TR_SEE_YOU_AGAIN }, { type: "text", value: " – Wiz Khalifa ft. Charlie Puth" }],
              [{ type: "wavy", value: "Blinding Lights", href: TR_BLINDING_LIGHTS }, { type: "text", value: " – The Weeknd" }],
              [{ type: "wavy", value: "Wake Me Up", href: TR_WAKE_ME_UP }, { type: "text", value: " – Avicii" }],
              [{ type: "wavy", value: "Faded", href: TR_FADED }, { type: "text", value: " – Alan Walker" }],
              [{ type: "wavy", value: "Fairytale", href: TR_FAIRYTALE }, { type: "text", value: " – Alexander Rybak" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-the-world",
        heading: "Mis lugares favoritos en el mundo",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Islandia", href: MAPS("Iceland") }, { type: "text", value: " – El fuego se encuentra con el hielo" }],
              [{ type: "wavy", value: "Noruega", href: MAPS("Norway") }, { type: "text", value: " – Fiordos y auroras boreales" }],
              [{ type: "wavy", value: "Grecia", href: MAPS("Greece") }, { type: "text", value: " – Mares azules, viejos mitos" }],
              [{ type: "wavy", value: "Suiza", href: MAPS("Switzerland") }, { type: "text", value: " – Montañas de postal" }],
              [{ type: "wavy", value: "Barcelona", href: MAPS("Barcelona, Spain") }, { type: "text", value: " – Arte en cada calle" }],
              [{ type: "wavy", value: "Escocia", href: MAPS("Scotland") }, { type: "text", value: " – Castillos y colinas con niebla" }],
              [{ type: "wavy", value: "Área de la Bahía de SF", href: MAPS("San Francisco Bay Area, CA") }, { type: "text", value: " – Donde sueña la tecnología" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-norway",
        heading: "Mis lugares favoritos en Noruega",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Tromsø", href: MAPS("Tromso, Norway") }, { type: "text", value: " – Persiguiendo la aurora" }],
              [{ type: "wavy", value: "Alpes de Lyngen", href: MAPS("Lyngen Alps, Norway") }, { type: "text", value: " – Picos nevados junto al mar" }],
              [{ type: "wavy", value: "Islas Lofoten", href: MAPS("Lofoten Islands, Norway") }, { type: "text", value: " – Montañas afiladas, pueblos pesqueros" }],
              [{ type: "wavy", value: "Geirangerfjord", href: MAPS("Geirangerfjord, Norway") }, { type: "text", value: " – Acantilados y cascadas" }],
              [{ type: "wavy", value: "Trolltunga", href: MAPS("Trolltunga, Norway") }, { type: "text", value: " – Un mirador sobre todo" }],
              [{ type: "wavy", value: "Preikestolen", href: MAPS("Preikestolen, Norway") }, { type: "text", value: " – Roca plana, caída gigante" }],
              [{ type: "wavy", value: "Tren de Flåm", href: MAPS("Flam Railway, Norway") }, { type: "text", value: " – Montañas en tren" }],
              [{ type: "wavy", value: "Senja", href: MAPS("Senja, Norway") }, { type: "text", value: " – Costa tranquila y salvaje" }],
            ],
          },
        ],
      },
      {
        headingId: "new-nostalgia",
        heading: "Nueva nostalgia",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Organizar mis archivos en proyectos me devuelve directo a ordenar libros en una estantería de niño. Cada cosa tiene su hogar y, por un momento glorioso, me siento una persona responsable. Aunque los libros se quedaban donde los ponía. Mis archivos se reproducen en silencio hasta convertirse en ",
            },
            { type: "chip", value: "final_v2_really_final" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "fun-websites-i-love",
        heading: "Webs divertidas que me encantan",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "neal.fun", href: WEB_NEAL }, { type: "text", value: " – Juegos y rarezas de internet" }],
              [{ type: "wavy", value: "Radio Garden", href: WEB_RADIO_GARDEN }, { type: "text", value: " – Gira el globo, escucha la radio" }],
              [{ type: "wavy", value: "WindowSwap", href: WEB_WINDOW_SWAP }, { type: "text", value: " – Vistas desde ventanas ajenas" }],
              [{ type: "wavy", value: "GeoGuessr", href: WEB_GEOGUESSR }, { type: "text", value: " – Adivina dónde estás" }],
              [{ type: "wavy", value: "The Useless Web", href: WEB_USELESS }, { type: "text", value: " – Clics gloriosamente inútiles" }],
              [{ type: "wavy", value: "Quick, Draw!", href: WEB_QUICK_DRAW }, { type: "text", value: " – La IA adivina tus garabatos" }],
              [{ type: "wavy", value: "A Soft Murmur", href: WEB_SOFT_MURMUR }, { type: "text", value: " – Mezcla lluvia y olas" }],
            ],
          },
        ],
      },
      {
        headingId: "caffeine-spots",
        heading: "Lugares de cafeína",
        paragraphs: [
          [
            { type: "text", value: "Para mí solo existe una cafetería: " },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                ". Otros sitios pueden ser muy elegantes, con tazas diminutas y pizarras serias, pero ",
            },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                " es el auténtico. Entro a por un café, admiro el precio y finjo que fue una decisión financiera sensata.",
            },
          ],
        ],
      },
      {
        headingId: "life-motto",
        heading: "Lema de vida (WIP)",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Haz el mundo más divertido." }],
              [{ type: "text", value: "Haz el mundo más hermoso." }],
              [{ type: "text", value: "Haz el mundo hermoso y divertido." }],
              [{ type: "text", value: "Haz el mundo más creativamente autorrealizado." }],
            ],
          },
          {
            paragraphs: [[{ type: "wavy", value: "Todavía en progreso, igual que yo." }]],
          },
        ],
      },
      {
        headingId: "best-compliment-you-can-give-someone",
        heading: "El mejor cumplido que puedes dar",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "«Tienes una mente hermosa.»" }],
              [{ type: "text", value: "«Haces que las ideas cobren vida.»" }],
              [{ type: "text", value: "«Tu mente es un lugar divertido donde estar.»" }],
              [{ type: "text", value: "«Conocerte hizo sonreír a mi mente.»" }],
              [{ type: "text", value: "«Hablar contigo expande mi forma de pensar.»" }],
              [{ type: "text", value: "«Salgo de cada conversación contigo pensando en grande.»" }],
            ],
          },
        ],
      },
    ],
    signOff: "— Shuv",
  },
  fr: {
    greeting: "Salut l\u2019ami :)",
    subtitle: "Bienvenue dans mon crâne délicieusement chaotique. 🌀",
    sections: [
      {
        headingId: "hi-friend",
        paragraphs: [
          [
            { type: "text", value: "Je suis " },
            { type: "wavy", value: "Shuv" },
            {
              type: "text",
              value:
                ", né sous le soleil de Bhubaneswar, parlant couramment hindi et modérément à l\u2019aise en ",
            },
            { type: "chip", value: "Error Messages" },
            {
              type: "text",
              value:
                ". Je suis étudiant en IA/ML : je construis des trucs, je les casse, puis j\u2019appelle ça de la \u00AB recherche \u00BB.",
            },
          ],
          [
            {
              type: "text",
              value:
                "Ce site a été inspiré par quelqu\u2019un ayant une connaissance profonde de l\u2019art. Je voulais un sanctuaire numérique pour mes pensées rebelles, quelque chose qui vieillisse avec moi, de préférence ",
            },
            { type: "wavy", value: "plus gracieusement que mon code" },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value:
                "C\u2019est aussi une expérience : jusqu\u2019où puis-je pousser l\u2019IA si je lui confie toute mon histoire ? Mes complices actuels sont ",
            },
            { type: "chip", value: "Opus 5.6" },
            { type: "text", value: " et " },
            { type: "chip", value: "Fable 5.2" },
            { type: "text", value: ". Aucun n\u2019a encore demandé de salaire." },
          ],
        ],
        subBlocks: [
          {
            lead: "Ma philosophie pour créer :",
            paragraphs: [
              [
                { type: "text", value: "Fais du vibe code s\u2019il le faut, mais " },
                { type: "wavy", value: "comprends ce que tu invoques" },
                {
                  type: "text",
                  value:
                    ". Sache ce qu\u2019est ton produit et comment fonctionnent ses rouages avant de céder le volant à un modèle. Sinon tu risques d\u2019expédier quelque chose de magnifique que personne n\u2019utilisera, pas même son créateur perplexe.",
                },
              ],
            ],
          },
          {
            lead: "Comment j\u2019essaie de vivre :",
            quote: {
              segments: [
                {
                  type: "text",
                  value:
                    "\u00AB Le désir d\u2019une expérience plus positive est en soi une expérience négative. Et, paradoxalement, ",
                },
                {
                  type: "wavy",
                  value: "l\u2019acceptation de son expérience négative est en soi une expérience positive",
                },
                { type: "text", value: ". \u00BB" },
              ],
              attribution: "\u2013 Mark Manson, The Subtle Art of Not Giving a Fuck",
            },
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "En bref : courir frénétiquement après le bonheur épuise, tandis que faire la paix avec les moments rudes est étrangement libérateur. Mes bugs sont ravis de l\u2019apprendre.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "fun-projects",
        heading: "Fun Projects",
        paragraphs: [
          [
            { type: "wavy", value: "SATARK-MPLADS", href: SATARK_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: SATARK_REPO },
            {
              type: "text",
              value:
                ") a été mon projet le plus douloureux. Il vérifie les travaux publics partout en Inde et a dévoré plus de 3,5 milliards de tokens et plus de 45 jours de ma vie. C\u2019était aussi le plus drôle, surtout parce que pleurer ne corrigeait aucun bug.",
            },
          ],
          [
            { type: "wavy", value: "Allcited", href: ALLCITED_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: ALLCITED_REPO },
            {
              type: "text",
              value:
                ") était moyennement difficile, puisqu\u2019il doit fournir la preuve de ses réponses. ",
            },
            { type: "wavy", value: "ORBIT", href: ORBIT_REPO },
            {
              type: "text",
              value:
                " a été le plus facile, ce qui honnêtement me rend un peu suspicieux.",
            },
          ],
          [
            { type: "text", value: "Et puis il y a " },
            { type: "chip", value: "Echo" },
            {
              type: "text",
              value:
                ", mon assistant vocal IA capable de contrôler votre ordinateur et d\u2019accomplir des tâches. Il est encore en bêta, donc il écoute bien et a parfois ses propres opinions.",
            },
          ],
        ],
      },
      {
        headingId: "documenting-my-learnings",
        heading: "Documenting my learnings",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "J\u2019apprends le machine learning avec Andrew Ng sur Coursera, ainsi que les SGBD. Mes notes vivent dans ",
            },
            { type: "chip", value: "Notion" },
            { type: "text", value: " ou " },
            { type: "chip", value: "Obsidian" },
            {
              type: "text",
              value:
                ", où elles ont l\u2019air très organisées et sont même parfois relues. Ma plus grande leçon vient de la vie, pas d\u2019un manuel : ",
            },
            { type: "wavy", value: "ne laissez jamais personne franchir vos limites personnelles" },
            {
              type: "text",
              value: ". Les bases de données ont un contrôle d\u2019accès, vous devriez en avoir un aussi.",
            },
          ],
        ],
      },
      {
        headingId: "tech-i-am-a-dau-of",
        dauApps: true,
        heading: "Tech I am a DAU of",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Voici les essentiels numériques qui détournent joyeusement plus de 40 minutes de ma journée, chaque jour. Mon kit de survie tourne sur ",
            },
            { type: "chip", value: "Claude" },
            { type: "text", value: ", " },
            { type: "chip", value: "Gemini" },
            { type: "text", value: ", " },
            { type: "chip", value: "Antigravity" },
            { type: "text", value: " et " },
            { type: "chip", value: "Wispr Flow" },
            { type: "text", value: " pour bâtir, " },
            { type: "chip", value: "Notion" },
            { type: "text", value: " et " },
            { type: "chip", value: "Obsidian" },
            { type: "text", value: " pour faire semblant d\u2019être organisé, et " },
            { type: "chip", value: "X" },
            { type: "text", value: ", " },
            { type: "chip", value: "Spotify" },
            { type: "text", value: " et " },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " pour scroller, écouter et garder un certain hibou vert content. À côté, ",
            },
            { type: "chip", value: "Slack" },
            { type: "text", value: " et " },
            { type: "chip", value: "Vercel" },
            {
              type: "text",
              value:
                " arrivent dès qu\u2019il faut discuter ou déployer mon code. Mon rapport de temps d\u2019écran est littéralement une lettre d\u2019amour à cette équipe.",
            },
          ],
        ],
      },
      {
        headingId: "books-that-made-me-see-life-differently",
        bookCovers: BOOKS_DIFFERENTLY_COVERS,
        bookWikiUrls: BOOKS_DIFFERENTLY_WIKI,
        heading: "Books that made me see life differently",
        paragraphs: [],
        subBlocks: [
          {
            lead: "The Subtle Art of Not Giving a F*ck (Mark Manson)",
            paragraphs: [
              [
                { type: "text", value: "Vous n\u2019avez qu\u2019une réserve limitée d\u2019attention, alors " },
                { type: "wavy", value: "dépensez-la sagement" },
                { type: "text", value: ". Un commentaire impoli sur X ne mérite pas un conseil d\u2019administration dans ma tête." },
              ],
            ],
          },
          {
            lead: "Everything Is F*cked: A Book About Hope (Mark Manson)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "L\u2019espoir compte, mais attendre que la vie devienne plus facile est un mauvais plan. Grandir, agir bien et cesser d\u2019attendre une récompense pour chaque bonne action, même si mon enfant intérieur proteste.",
                },
              ],
            ],
          },
          {
            lead: "Ego Is the Enemy (Ryan Holiday)",
            paragraphs: [
              [
                { type: "text", value: "Restez étudiant et " },
                { type: "wavy", value: "laissez le travail parler" },
                { type: "text", value: ". Mon ego n\u2019est pas d\u2019accord, mais il n\u2019a jamais corrigé un seul bug." },
              ],
            ],
          },
          {
            lead: "Attention Is All You Need (Article de Google)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Il a introduit le Transformer, qui apprend quels mots comptent entre eux. Ma leçon : ",
                },
                { type: "wavy", value: "accorder son attention à ce qui compte" },
                {
                  type: "text",
                  value: ", une compétence que mes modèles d\u2019IA possèdent et que mon temps d\u2019écran ignore.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "train-of-thought",
        heading: "Train de pensées (tchou tchou)",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "C\u2019est ici que traînent mes idées aléatoires, surtout après minuit.",
            },
          ],
        ],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "1. RCB qui gagne cinq trophées IPL d\u2019affilée. On a le droit de rêver." }],
              [{ type: "text", value: "2. Attention is all you need. La mienne est coincée dans l\u2019onglet douze." }],
              [{ type: "text", value: "3. Expliquer mon propre code à voix haute rend très humble." }],
              [{ type: "text", value: "4. Tout le monde improvise. Certains ont juste de plus beaux calendriers." }],
              [{ type: "text", value: "5. Télécharger une appli de productivité donne l\u2019impression de travailler. Ce n\u2019est pas le cas." }],
              [{ type: "text", value: "6. La régularité semble ennuyeuse jusqu\u2019à ce qu\u2019on l\u2019appelle de la chance." }],
              [{ type: "text", value: "7. Un projet cassé enseigne plus que dix tutoriels parfaits." }],
              [{ type: "text", value: "8. Si je ne peux pas l\u2019expliquer en deux lignes, je ne l\u2019ai pas encore compris." }],
              [{ type: "text", value: "9. Une deadline n\u2019est réelle que lorsque la panique arrive." }],
              [{ type: "text", value: "10. Parfois, la meilleure solution pour un plan confus est de tout supprimer." }],
            ],
          },
        ],
      },
      {
        headingId: "books-i-want-to-read",
        bookCovers: BOOKS_WANT_COVERS,
        bookWikiUrls: BOOKS_WANT_WIKI,
        heading: "Livres que je veux lire",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Ma liste de lecture est un mélange délicieusement chaotique qui donne l\u2019impression que je me prépare à cinq vies complètement différentes en même temps.",
            },
          ],
        ],
        subBlocks: [
          {
            lead: "Sapiens",
            paragraphs: [
              [{ type: "text", value: "Pour décoder l\u2019histoire humaine." }],
            ],
          },
          {
            lead: "Le Journal d\u2019Anne Frank",
            paragraphs: [
              [{ type: "text", value: "Pour m\u2019imprégner d\u2019une perspective profondément émouvante." }],
            ],
          },
          {
            lead: "Orgueil et Préjugés",
            paragraphs: [
              [{ type: "text", value: "Pour savourer un esprit classique." }],
            ],
          },
          {
            lead: "Les 48 lois du pouvoir",
            paragraphs: [
              [{ type: "text", value: "Pour aiguiser mes instincts stratégiques." }],
            ],
          },
          {
            lead: "La théorie Let Them",
            paragraphs: [
              [
                { type: "text", value: "Pour apprendre quand simplement lâcher prise et " },
                { type: "wavy", value: "protéger ma paix" },
                { type: "text", value: "." },
              ],
            ],
          },
          {
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Il ne me reste plus qu\u2019à trouver la discipline de fermer mon terminal et de tourner vraiment la première page.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "food-to-feed-the-mind",
        heading: "Nourriture pour l\u2019esprit",
        paragraphs: [
          [
            { type: "text", value: "Mon cerveau apprécie un menu plutôt varié. Il y a un peu de " },
            { type: "chip", value: "Vogue" },
            { type: "text", value: " pour la saveur et le " },
            { type: "chip", value: "New York Times" },
            { type: "text", value: ", servi frais via son groupe " },
            { type: "chip", value: "WhatsApp" },
            { type: "text", value: ". Le plat principal est " },
            { type: "chip", value: "X" },
            {
              type: "text",
              value:
                ", où l\u2019on partage de célèbres articles de recherche que j\u2019ouvre avec une grande ambition. J\u2019en lis certains, et les autres marinent dans mes favoris. J\u2019appelle cela un régime équilibré, même si ",
            },
            { type: "wavy", value: "mes favoris mangent clairement trop" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "institutions-i-find-fascinating",
        institutions: true,
        heading: "Institutions que je trouve fascinantes",
        paragraphs: [],
      },
      {
        headingId: "movies-that-shaped-my-understanding",
        moviePosters: MOVIE_SHAPED_POSTERS,
        heading: "Films qui ont façonné ma compréhension du monde",
        paragraphs: [],
        subBlocks: [
          {
            lead: "Les Évadés – Frank Darabont · 1994",
            paragraphs: [[{ type: "text", value: "L\u2019espoir peut survivre même derrière des murs très épais. La patience est un super-pouvoir, même si la mienne expire pendant le chargement du code." }]],
          },
          {
            lead: "La trilogie Le Parrain – Francis Ford Coppola · 1972–1990",
            paragraphs: [[{ type: "text", value: "Le pouvoir peut vous coûter la famille même que vous vouliez protéger. Et ne parlez jamais affaires sans savoir qui écoute." }]],
          },
          {
            lead: "The Girl Next Door – Luke Greenfield · 2004",
            paragraphs: [[{ type: "text", value: "Les gens valent plus que les étiquettes qu\u2019on leur colle. Parfois il faut risquer son plan parfait pour quelqu\u2019un qui compte." }]],
          },
          {
            lead: "L\u2019Odyssée – Christopher Nolan · 2026",
            paragraphs: [[{ type: "text", value: "Le chemin du retour peut être plus long et plus dur que la guerre elle-même. Restez obstiné et méfiez-vous de chaque voix douce en route." }]],
          },
          {
            lead: "Project Hail Mary – Phil Lord & Christopher Miller · 2026",
            paragraphs: [[{ type: "text", value: "Survivre dans l\u2019espace profond demande de la curiosité, des maths et un ami inattendu. Même à des années-lumière, la science et l\u2019optimisme trouvent toujours un chemin." }]],
          },
          {
            lead: "N\u2019oublie jamais – Nick Cassavetes · 2004",
            paragraphs: [[{ type: "text", value: "Aimer, c\u2019est surtout être présent, encore et encore. Cela compte toujours quand la mémoire commence à s\u2019effacer." }]],
          },
          {
            lead: "Inception – Christopher Nolan · 2010",
            paragraphs: [[{ type: "text", value: "Une petite idée peut grandir au point de changer toute une vie. Alors je vérifie quelles pensées sont vraiment les miennes, de préférence avant 3 h du matin." }]],
          },
          {
            lead: "À la recherche du bonheur – Gabriele Muccino · 2006",
            paragraphs: [[{ type: "text", value: "Une porte fermée n\u2019est pas la fin de la route. Continuez à travailler, même quand la vie envoie des messages d\u2019erreur." }]],
          },
          {
            lead: "Will Hunting – Gus Van Sant · 1997",
            paragraphs: [[{ type: "text", value: "Le talent compte peu si la peur vous pousse à le cacher. Laisser quelqu\u2019un vous aider demande aussi du courage." }]],
          },
          {
            lead: "Le Loup de Wall Street – Martin Scorsese · 2013",
            paragraphs: [[{ type: "text", value: "L\u2019ambition sans éthique est une voiture rapide sans freins. C\u2019est amusant jusqu\u2019à ce que le mur arrive." }]],
          },
          {
            lead: "Premier Contact (Arrival) – Denis Villeneuve · 2016",
            paragraphs: [[{ type: "text", value: "Le langage peut changer notre façon de voir le monde. Écoutez attentivement avant de supposer le pire, même avec des extraterrestres." }]],
          },
          {
            lead: "Pad Man – R. Balki · 2018",
            paragraphs: [[{ type: "text", value: "Une seule personne obstinée peut défier le silence de toute une société. La vraie innovation résout de vrais problèmes pour de vraies personnes." }]],
          },
        ],
      },
      {
        headingId: "movies-i-need-to-watch",
        moviePosters: MOVIE_WATCH_POSTERS,
        heading: "Films que je dois voir",
        paragraphs: [],
        subBlocks: [
          { lead: "Before Sunrise – Richard Linklater · 1995" },
          { lead: "Before Sunset – Richard Linklater · 2004" },
          { lead: "Before Midnight – Richard Linklater · 2013" },
          { lead: "Fight Club – David Fincher · 1999" },
          { lead: "Matrix – Les Wachowski · 1999" },
          { lead: "La vie est belle – Roberto Benigni · 1997" },
          { lead: "Gladiator – Ridley Scott · 2000" },
        ],
      },
      {
        headingId: "tv-shows-that-stuck-with-me",
        heading: "Séries qui m\u2019ont marqué",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Sex Education – Vérités adolescentes gênantes · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80197526" }],
              [{ type: "text", value: "Game of Thrones – Lutte pour le pouvoir · 2011" }, { type: "platform", platform: "hbo", label: "HBO", href: "https://www.hbo.com/game-of-thrones" }],
              [{ type: "text", value: "La Casa de Papel – Le braquage parfait · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80192098" }],
              [{ type: "text", value: "The Witcher – Monstres et destin · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80189685" }],
              [{ type: "text", value: "Sherlock – Mystères d\u2019un détective génial · 2010" }, { type: "platform", platform: "bbc", label: "BBC", href: "https://www.bbc.co.uk/programmes/b018ttws" }],
              [{ type: "text", value: "Adolescence – Le cauchemar d\u2019une famille · 2025" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81734560" }],
              [{ type: "text", value: "Mentalist – Enquêteur mentaliste · 2008" }, { type: "platform", platform: "prime", label: "Prime Video", href: "https://www.primevideo.com/search?phrase=The%20Mentalist" }],
              [{ type: "text", value: "Teach You a Lesson – Brigade de justice scolaire · 2026" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/search?q=Teach%20You%20a%20Lesson" }],
              [{ type: "text", value: "The Rookie – Nouveau départ, insigne · 2018" }, { type: "platform", platform: "hulu", label: "Hulu", href: "https://www.hulu.com/search?q=The%20Rookie" }],
              [{ type: "text", value: "The Pitt – Chaos aux urgences · 2025" }, { type: "platform", platform: "max", label: "Max", href: "https://www.max.com/search?q=The%20Pitt" }],
              [{ type: "text", value: "Alchemy of Souls – Magie et échange d\u2019âmes · 2022" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81517188" }],
              [{ type: "text", value: "Dark – Secrets de famille et boucles temporelles · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80100172" }],
            ],
          },
        ],
      },
      {
        headingId: "podcasts-i-routinely-listen-to",
        podcastAvatars: PODCAST_AVATARS,
        heading: "Podcasts que j\u2019écoute régulièrement",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Figuring Out", href: YT_RAJ_SHAMANI }, { type: "text", value: " – Raj Shamani · Grandes conversations indiennes" }],
              [{ type: "wavy", value: "Huberman Lab", href: YT_HUBERMAN }, { type: "text", value: " – Andrew Huberman · La science pour vivre mieux" }],
              [{ type: "wavy", value: "The Game", href: YT_HORMOZI }, { type: "text", value: " – Alex Hormozi · Leçons business sans détour" }],
              [{ type: "wavy", value: "Lex Fridman Podcast", href: YT_LEX }, { type: "text", value: " – Lex Fridman · Longues discussions profondes" }],
              [{ type: "wavy", value: "The Diary of a CEO", href: YT_DOAC }, { type: "text", value: " – Steven Bartlett · Réussite et récits sans filtre" }],
            ],
          },
        ],
      },
      {
        headingId: "if-i-could-live-multiple-lives",
        heading: "Si je pouvais vivre plusieurs vies",
        paragraphs: [[{ type: "text", value: "Si je pouvais vivre plusieurs vies, je serais :" }]],
        subBlocks: [
          {
            indent: true,
            paragraphs: [
              [{ type: "text", value: "Chercheur dans un laboratoire d\u2019IA avec des tokens illimités et les modèles les plus avancés" }],
              [{ type: "text", value: "Michael Phelps, après un échange de vie" }],
              [{ type: "text", value: "Le secrétaire d\u2019Elon Musk" }],
              [{ type: "text", value: "Le directeur de la CIA" }],
              [{ type: "text", value: "Un astronaute de la mission Apollo 11" }],
            ],
          },
        ],
      },
      {
        headingId: "inspiration-lineage",
        heading: "Lignée d\u2019inspiration",
        paragraphs: [[{ type: "text", value: "Chaque nom a appris du précédent ou bâti sur son œuvre." }]],
        timeline: [
          { era: "1955–2011", name: "Steve Jobs", image: "/images/lineage/steve-jobs.jpg" },
          { era: "1909–1991", name: "Edwin Land", note: "héros d\u2019enfance de Jobs", image: "/images/lineage/edwin-land.jpg" },
          { era: "1868–1955", name: "Robert W. Wood", note: "dont le manuel a façonné Land", image: "/images/lineage/robert-wood.jpg" },
          { era: "1848–1901", name: "Henry Rowland", note: "professeur de Wood", image: "/images/lineage/henry-rowland.jpg" },
          { era: "1791–1867", name: "Michael Faraday", note: "dont les recherches ont inspiré Rowland", image: "/images/lineage/michael-faraday.jpg" },
          { era: "1778–1829", name: "Humphry Davy", note: "mentor de Faraday", image: "/images/lineage/humphry-davy.jpg" },
          { era: "1743–1794", name: "Antoine Lavoisier", note: "dont le livre a poussé Davy à expérimenter", image: "/images/lineage/antoine-lavoisier.jpg" },
          { era: "1715–1780", name: "Condillac", note: "dont Lavoisier louait la logique", image: "/images/lineage/condillac.jpg" },
          { era: "1643–1727", name: "Isaac Newton", note: "une des inspirations de Condillac", image: "/images/lineage/isaac-newton.jpg" },
          { era: "1564–1642", name: "Galilée", note: "sur les travaux duquel Newton a bâti", image: "/images/lineage/galileo.jpg" },
          { era: "v. 287–212 av. J.-C.", name: "Archimède", note: "qui a inspiré Galilée", image: "/images/lineage/archimedes.jpg" },
          { era: "v. IVe siècle av. J.-C.", name: "Eudoxe", note: "l\u2019un des héros d\u2019Archimède", image: "/images/lineage/eudoxus.jpg" },
          { era: "v. IVe siècle av. J.-C.", name: "Archytas", note: "maître d\u2019Eudoxe", image: "/images/lineage/archytas.jpg" },
          { era: "v. 570–495 av. J.-C.", name: "Pythagore", note: "dont Archytas suivait la tradition", image: "/images/lineage/pythagoras.jpg" },
          { era: "v. 624–546 av. J.-C.", name: "Thalès", note: "qui aurait guidé le jeune Pythagore", image: "/images/lineage/thales.jpg" },
          { era: "v. 2000–500 av. J.-C.", name: "Mathématiciens et astronomes égyptiens et babyloniens", image: "/images/lineage/babylonian-astronomy.jpg" },
          { era: "Préhistoire profonde", name: "Observateurs anonymes des étoiles", image: "/images/lineage/deep-prehistory.jpg" },
        ],
      },
      {
        headingId: "rcbs-history",
        rcbLogo: true,
        heading: "L\u2019histoire du RCB",
        paragraphs: [
          [
            { type: "text", value: "Je soutiens le " },
            { type: "chip", value: "RCB" },
            { type: "text", value: " depuis 2013, surtout pour " },
            { type: "chip", value: "VK" },
            { type: "text", value: " et " },
            { type: "chip", value: "ABD" },
            {
              type: "text",
              value:
                ". Chaque saison j\u2019annonçais : « Cette année, le trophée est à nous », et chaque saison le trophée avait d\u2019autres plans. Quand il est enfin arrivé en ",
            },
            { type: "chip", value: "2025" },
            {
              type: "text",
              value:
                " après 18 ans, je suis devenu complètement fou et j\u2019ai servi aux détracteurs un discours, en face à face, impossible à publier sur ce site. Le ",
            },
            { type: "chip", value: "RCB" },
            { type: "text", value: " m\u2019a appris à " },
            {
              type: "wavy",
              value: "attendre, faire mon travail sans m\u2019obséder pour le résultat",
            },
            {
              type: "text",
              value: " et avoir confiance qu\u2019il finira par arriver.",
            },
          ],
        ],
      },
      {
        headingId: "mom-tribute",
        heading: "Hommage à maman",
        paragraphs: [[{ type: "text", value: "Bientôt disponible." }]],
      },
      {
        headingId: "my-favorite-classes-in-school",
        heading: "Mes cours préférés à l\u2019école",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Les sciences étaient mon cours préféré parce qu\u2019elles offraient un immense terrain de jeu à mon imagination. Un jour, j\u2019ai acheté un drone sans caméra et je l\u2019ai fait voler jusqu\u2019à ce qu\u2019il perde le signal et s\u2019écrase. Impossible de le retrouver, alors mon professeur de sciences m\u2019a aidé à le pister, ce qui n\u2019était pas au programme. Je suis aussi devenu finaliste du ",
            },
            { type: "chip", value: "National Science Congress" },
            {
              type: "text",
              value:
                ", preuve que toutes mes expériences ne se sont pas terminées en battue.",
            },
          ],
        ],
      },
      {
        headingId: "interests",
        heading: "Centres d\u2019intérêt",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Mon sport principal est le doom scrolling, où je m\u2019entraîne sans jour de repos. J\u2019adore aussi cuisiner, et je suis tout aussi doué pour dépenser de l\u2019argent dans des choses dont je n\u2019avais absolument pas besoin. Mon seul acte discipliné est une série de 887 jours sur ",
            },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                ", que je protège comme un trésor de famille. Le hibou et moi avons un accord : ",
            },
            { type: "wavy", value: "je me présente, et personne n\u2019est blessé" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "weird-childhood-obsessions",
        heading: "Obsessions d\u2019enfance bizarres",
        paragraphs: [[{ type: "text", value: "Bientôt disponible." }]],
      },
      {
        headingId: "artists-i-obsessively-love",
        heading: "Artistes que j\u2019aime obsessionnellement",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Ed Sheeran", href: SP_ED_SHEERAN }, { type: "avatar", src: "/images/artists/ed-sheeran.jpg", alt: "Ed Sheeran" }],
              [{ type: "wavy", value: "Taylor Swift", href: SP_TAYLOR_SWIFT }, { type: "avatar", src: "/images/artists/taylor-swift.jpg", alt: "Taylor Swift" }],
              [{ type: "wavy", value: "Bruno Mars", href: SP_BRUNO_MARS }, { type: "avatar", src: "/images/artists/bruno-mars.jpg", alt: "Bruno Mars" }],
              [{ type: "wavy", value: "Imagine Dragons", href: SP_IMAGINE_DRAGONS }, { type: "avatar", src: "/images/artists/imagine-dragons.jpg", alt: "Imagine Dragons" }],
              [{ type: "wavy", value: "The Weeknd", href: SP_THE_WEEKND }, { type: "avatar", src: "/images/artists/the-weeknd.jpg", alt: "The Weeknd" }],
              [{ type: "wavy", value: "Leonardo da Vinci", href: LDV_ARTWORKS }, { type: "avatar", src: "/images/artists/leonardo-da-vinci.jpg", alt: "Leonardo da Vinci" }],
            ],
          },
        ],
      },
      {
        headingId: "sounds-of-my-life",
        heading: "Bande-son de ma vie",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Game of Thrones Main Title (piano cover)", href: TR_GOT_MAIN }, { type: "text", value: " – Ramin Djawadi" }],
              [{ type: "wavy", value: "See You Again", href: TR_SEE_YOU_AGAIN }, { type: "text", value: " – Wiz Khalifa ft. Charlie Puth" }],
              [{ type: "wavy", value: "Blinding Lights", href: TR_BLINDING_LIGHTS }, { type: "text", value: " – The Weeknd" }],
              [{ type: "wavy", value: "Wake Me Up", href: TR_WAKE_ME_UP }, { type: "text", value: " – Avicii" }],
              [{ type: "wavy", value: "Faded", href: TR_FADED }, { type: "text", value: " – Alan Walker" }],
              [{ type: "wavy", value: "Fairytale", href: TR_FAIRYTALE }, { type: "text", value: " – Alexander Rybak" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-the-world",
        heading: "Mes endroits préférés dans le monde",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Islande", href: MAPS("Iceland") }, { type: "text", value: " – Le feu rencontre la glace" }],
              [{ type: "wavy", value: "Norvège", href: MAPS("Norway") }, { type: "text", value: " – Fjords et aurores boréales" }],
              [{ type: "wavy", value: "Grèce", href: MAPS("Greece") }, { type: "text", value: " – Mers bleues, vieux mythes" }],
              [{ type: "wavy", value: "Suisse", href: MAPS("Switzerland") }, { type: "text", value: " – Montagnes de carte postale" }],
              [{ type: "wavy", value: "Barcelone", href: MAPS("Barcelona, Spain") }, { type: "text", value: " – L\u2019art à chaque coin de rue" }],
              [{ type: "wavy", value: "Écosse", href: MAPS("Scotland") }, { type: "text", value: " – Châteaux et collines brumeuses" }],
              [{ type: "wavy", value: "Baie de San Francisco", href: MAPS("San Francisco Bay Area, CA") }, { type: "text", value: " – Là où la tech rêve" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-norway",
        heading: "Mes endroits préférés en Norvège",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Tromsø", href: MAPS("Tromso, Norway") }, { type: "text", value: " – À la poursuite de l\u2019aurore" }],
              [{ type: "wavy", value: "Alpes de Lyngen", href: MAPS("Lyngen Alps, Norway") }, { type: "text", value: " – Sommets enneigés au bord de la mer" }],
              [{ type: "wavy", value: "Îles Lofoten", href: MAPS("Lofoten Islands, Norway") }, { type: "text", value: " – Montagnes acérées, villages de pêcheurs" }],
              [{ type: "wavy", value: "Geirangerfjord", href: MAPS("Geirangerfjord, Norway") }, { type: "text", value: " – Falaises et cascades" }],
              [{ type: "wavy", value: "Trolltunga", href: MAPS("Trolltunga, Norway") }, { type: "text", value: " – Une corniche au-dessus de tout" }],
              [{ type: "wavy", value: "Preikestolen", href: MAPS("Preikestolen, Norway") }, { type: "text", value: " – Roche plate, vide vertigineux" }],
              [{ type: "wavy", value: "Train de Flåm", href: MAPS("Flam Railway, Norway") }, { type: "text", value: " – Les montagnes en train" }],
              [{ type: "wavy", value: "Senja", href: MAPS("Senja, Norway") }, { type: "text", value: " – Littoral calme et sauvage" }],
            ],
          },
        ],
      },
      {
        headingId: "new-nostalgia",
        heading: "Nouvelle nostalgie",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Ranger mes fichiers par projets me ramène directement à l\u2019époque où j\u2019alignais des livres sur une étagère enfant. Chaque élément trouve sa place et, l\u2019espace d\u2019un instant glorieux, je me sens responsable. Sauf que les livres restaient là où je les posais. Mes fichiers, eux, se reproduisent discrètement en ",
            },
            { type: "chip", value: "final_v2_really_final" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "fun-websites-i-love",
        heading: "Sites amusants que j\u2019adore",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "neal.fun", href: WEB_NEAL }, { type: "text", value: " – Jeux et curiosités du web" }],
              [{ type: "wavy", value: "Radio Garden", href: WEB_RADIO_GARDEN }, { type: "text", value: " – Tournez le globe, écoutez la radio" }],
              [{ type: "wavy", value: "WindowSwap", href: WEB_WINDOW_SWAP }, { type: "text", value: " – Vues depuis la fenêtre d\u2019inconnus" }],
              [{ type: "wavy", value: "GeoGuessr", href: WEB_GEOGUESSR }, { type: "text", value: " – Devinez où vous êtes" }],
              [{ type: "wavy", value: "The Useless Web", href: WEB_USELESS }, { type: "text", value: " – Clics glorieusement inutiles" }],
              [{ type: "wavy", value: "Quick, Draw!", href: WEB_QUICK_DRAW }, { type: "text", value: " – L\u2019IA devine vos gribouillis" }],
              [{ type: "wavy", value: "A Soft Murmur", href: WEB_SOFT_MURMUR }, { type: "text", value: " – Mixez pluie et vagues" }],
            ],
          },
        ],
      },
      {
        headingId: "caffeine-spots",
        heading: "Spots caféine",
        paragraphs: [
          [
            { type: "text", value: "Pour moi il n\u2019y a qu\u2019un seul café : " },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                ". D\u2019autres endroits sont très chic, avec des tasses minuscules et des ardoises sérieuses, mais ",
            },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                " est le vrai. J\u2019entre pour un café, j\u2019admire le prix et je fais semblant que c\u2019était une décision financière raisonnable.",
            },
          ],
        ],
      },
      {
        headingId: "life-motto",
        heading: "Devise de vie (WIP)",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Rendre le monde plus amusant." }],
              [{ type: "text", value: "Rendre le monde plus beau." }],
              [{ type: "text", value: "Rendre le monde beau et amusant." }],
              [{ type: "text", value: "Rendre le monde plus créativement accompli." }],
            ],
          },
          {
            paragraphs: [[{ type: "wavy", value: "Toujours en cours, tout comme moi." }]],
          },
        ],
      },
      {
        headingId: "best-compliment-you-can-give-someone",
        heading: "Le plus beau compliment à faire",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "« Tu as un esprit magnifique. »" }],
              [{ type: "text", value: "« Tu rends les idées vivantes. »" }],
              [{ type: "text", value: "« Ton esprit est un endroit où il fait bon être. »" }],
              [{ type: "text", value: "« Te rencontrer a fait sourire mon esprit. »" }],
              [{ type: "text", value: "« Parler avec toi élargit ma réflexion. »" }],
              [{ type: "text", value: "« Je ressors de chaque conversation avec toi en voyant plus grand. »" }],
            ],
          },
        ],
      },
    ],
    signOff: "— Shuv",
  },
  it: {
    greeting: "Ciao amico :)",
    subtitle: "Benvenuto nel mio cranio deliziosamente caotico. 🌀",
    sections: [
      {
        headingId: "hi-friend",
        paragraphs: [
          [
            { type: "text", value: "Sono " },
            { type: "wavy", value: "Shuv" },
            {
              type: "text",
              value:
                ", nato sotto il sole di Bhubaneswar, fluente in hindi e discretamente ferrato in ",
            },
            { type: "chip", value: "Error Messages" },
            {
              type: "text",
              value:
                ". Studio IA/ML: costruisco cose, le rompo e poi le chiamo \u201Cricerca\u201D.",
            },
          ],
          [
            {
              type: "text",
              value:
                "Questo sito è stato ispirato da qualcuno con una profonda conoscenza dell\u2019arte. Volevo un santuario digitale per i miei pensieri ribelli, qualcosa che invecchiasse con me, possibilmente ",
            },
            { type: "wavy", value: "con più grazia del mio codice" },
            { type: "text", value: "." },
          ],
          [
            {
              type: "text",
              value:
                "È anche un esperimento: fin dove posso spingere l\u2019IA se le affido tutta la mia storia? I miei complici attuali sono ",
            },
            { type: "chip", value: "Opus 5.6" },
            { type: "text", value: " e " },
            { type: "chip", value: "Fable 5.2" },
            { type: "text", value: ". Nessuno dei due ha ancora chiesto uno stipendio." },
          ],
        ],
        subBlocks: [
          {
            lead: "La mia filosofia nel costruire:",
            paragraphs: [
              [
                { type: "text", value: "Fai vibe code se devi, ma " },
                { type: "wavy", value: "comprendi ciò che evochi" },
                {
                  type: "text",
                  value:
                    ". Conosci cos\u2019è il tuo prodotto e come funziona dentro prima di cedere il volante a un modello. Altrimenti potresti lanciare qualcosa di magnifico che non usa nessuno, incluso il suo creatore perplesso.",
                },
              ],
            ],
          },
          {
            lead: "Come cerco di vivere:",
            quote: {
              segments: [
                {
                  type: "text",
                  value:
                    "\u201CIl desiderio di un\u2019esperienza più positiva è esso stesso un\u2019esperienza negativa. E, paradossalmente, ",
                },
                {
                  type: "wavy",
                  value: "l\u2019accettazione della propria esperienza negativa è essa stessa un\u2019esperienza positiva",
                },
                { type: "text", value: ".\u201D" },
              ],
              attribution: "\u2013 Mark Manson, The Subtle Art of Not Giving a Fuck",
            },
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "In breve: inseguire freneticamente la felicità sfinisce, mentre fare pace con i lati ruvidi è stranamente liberatorio. I miei bug sono felici di sentirlo.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "fun-projects",
        heading: "Fun Projects",
        paragraphs: [
          [
            { type: "wavy", value: "SATARK-MPLADS", href: SATARK_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: SATARK_REPO },
            {
              type: "text",
              value:
                ") è stato il mio progetto più doloroso. Controlla le opere pubbliche in tutta l\u2019India e ha divorato oltre 3,5 miliardi di token e più di 45 giorni della mia vita. È stato anche il più divertente, soprattutto perché piangere non risolveva alcun bug.",
            },
          ],
          [
            { type: "wavy", value: "Allcited", href: ALLCITED_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: ALLCITED_REPO },
            {
              type: "text",
              value:
                ") è stato di difficoltà media, dato che deve mostrare le prove delle risposte. ",
            },
            { type: "wavy", value: "ORBIT", href: ORBIT_REPO },
            {
              type: "text",
              value:
                " è stato il più facile, il che onestamente mi rende un po\u2019 sospettoso.",
            },
          ],
          [
            { type: "text", value: "Poi c\u2019è " },
            { type: "chip", value: "Echo" },
            {
              type: "text",
              value:
                ", il mio assistente vocale IA che controlla il computer e porta a termine attività. È ancora in beta, quindi ascolta bene e ogni tanto ha le sue opinioni.",
            },
          ],
        ],
      },
      {
        headingId: "documenting-my-learnings",
        heading: "Documenting my learnings",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Sto imparando machine learning da Andrew Ng su Coursera, insieme a DBMS. I miei appunti vivono su ",
            },
            { type: "chip", value: "Notion" },
            { type: "text", value: " o " },
            { type: "chip", value: "Obsidian" },
            {
              type: "text",
              value:
                ", dove sembrano molto ordinati e ogni tanto vengono perfino letti. La lezione più grande è arrivata dalla vita, non da un manuale: ",
            },
            { type: "wavy", value: "non permettere a nessuno di oltrepassare i tuoi confini personali" },
            {
              type: "text",
              value: ". I database hanno il controllo degli accessi, e dovresti averlo anche tu.",
            },
          ],
        ],
      },
      {
        headingId: "tech-i-am-a-dau-of",
        dauApps: true,
        heading: "Tech I am a DAU of",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Questi sono gli essenziali digitali che dirottano felicemente oltre 40 minuti della mia giornata, ogni giorno. Il mio kit di sopravvivenza gira su ",
            },
            { type: "chip", value: "Claude" },
            { type: "text", value: ", " },
            { type: "chip", value: "Gemini" },
            { type: "text", value: ", " },
            { type: "chip", value: "Antigravity" },
            { type: "text", value: " e " },
            { type: "chip", value: "Wispr Flow" },
            { type: "text", value: " per costruire, " },
            { type: "chip", value: "Notion" },
            { type: "text", value: " e " },
            { type: "chip", value: "Obsidian" },
            { type: "text", value: " per fingere di essere organizzato, e " },
            { type: "chip", value: "X" },
            { type: "text", value: ", " },
            { type: "chip", value: "Spotify" },
            { type: "text", value: " e " },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " per scorrere, ascoltare e tenere felice un certo gufo verde. A lato, ",
            },
            { type: "chip", value: "Slack" },
            { type: "text", value: " e " },
            { type: "chip", value: "Vercel" },
            {
              type: "text",
              value:
                " compaiono quando è ora di chattare o rilasciare codice. Il mio report sul tempo di utilizzo è praticamente una lettera d\u2019amore a questa squadra.",
            },
          ],
        ],
      },
      {
        headingId: "books-that-made-me-see-life-differently",
        bookCovers: BOOKS_DIFFERENTLY_COVERS,
        bookWikiUrls: BOOKS_DIFFERENTLY_WIKI,
        heading: "Books that made me see life differently",
        paragraphs: [],
        subBlocks: [
          {
            lead: "The Subtle Art of Not Giving a F*ck (Mark Manson)",
            paragraphs: [
              [
                { type: "text", value: "Hai solo una certa quantità di attenzione da dare, quindi " },
                { type: "wavy", value: "spendila con saggezza" },
                { type: "text", value: ". Un commento scortese su X non merita una riunione nella mia testa." },
              ],
            ],
          },
          {
            lead: "Everything Is F*cked: A Book About Hope (Mark Manson)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "La speranza conta, ma aspettare che la vita diventi più facile è un pessimo piano. Crescere, agire bene e smettere di aspettarsi un premio per ogni buona azione, per quanto protesti il mio bambino interiore.",
                },
              ],
            ],
          },
          {
            lead: "Ego Is the Enemy (Ryan Holiday)",
            paragraphs: [
              [
                { type: "text", value: "Resta uno studente e " },
                { type: "wavy", value: "lascia parlare il lavoro" },
                { type: "text", value: ". Il mio ego non è d\u2019accordo, ma non ha mai risolto un solo bug." },
              ],
            ],
          },
          {
            lead: "Attention Is All You Need (Paper di Google)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Ha introdotto il Transformer, che impara quali parole contano tra loro. La mia lezione: ",
                },
                { type: "wavy", value: "dare attenzione a ciò che conta" },
                {
                  type: "text",
                  value: ", una dote che i miei modelli IA possiedono e il mio screen time no.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "train-of-thought",
        heading: "Flusso di pensieri (ciuf ciuf)",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "È qui che si ritrovano le mie idee casuali, soprattutto dopo mezzanotte.",
            },
          ],
        ],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "1. L\u2019RCB che vince cinque trofei IPL di fila. Sognare non costa nulla." }],
              [{ type: "text", value: "2. Attention is all you need. La mia è bloccata nella scheda dodici." }],
              [{ type: "text", value: "3. Spiegare il mio stesso codice ad alta voce insegna l\u2019umiltà." }],
              [{ type: "text", value: "4. Tutti improvvisano. Alcuni hanno solo calendari più belli." }],
              [{ type: "text", value: "5. Scaricare un\u2019app di produttività sembra lavoro. Non lo è." }],
              [{ type: "text", value: "6. La costanza sembra noiosa finché la gente non la chiama fortuna." }],
              [{ type: "text", value: "7. Un progetto rotto insegna più di dieci tutorial perfetti." }],
              [{ type: "text", value: "8. Se non riesco a spiegarlo in due righe, non l\u2019ho ancora capito." }],
              [{ type: "text", value: "9. Una scadenza non è reale finché non arriva il panico." }],
              [{ type: "text", value: "10. A volte la cura migliore per un piano confuso è cancellare." }],
            ],
          },
        ],
      },
      {
        headingId: "books-i-want-to-read",
        bookCovers: BOOKS_WANT_COVERS,
        bookWikiUrls: BOOKS_WANT_WIKI,
        heading: "Libri che voglio leggere",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "La mia lista dei desideri è un mix deliziosamente caotico che fa sembrare che mi stia preparando a cinque vite completamente diverse nello stesso momento.",
            },
          ],
        ],
        subBlocks: [
          {
            lead: "Sapiens",
            paragraphs: [
              [{ type: "text", value: "Per decifrare la storia umana." }],
            ],
          },
          {
            lead: "Il diario di Anna Frank",
            paragraphs: [
              [{ type: "text", value: "Per immergermi in una prospettiva profondamente toccante." }],
            ],
          },
          {
            lead: "Orgoglio e pregiudizio",
            paragraphs: [
              [{ type: "text", value: "Per godermi un po\u2019 di arguzia classica." }],
            ],
          },
          {
            lead: "Le 48 leggi del potere",
            paragraphs: [
              [{ type: "text", value: "Per affinare il mio istinto strategico." }],
            ],
          },
          {
            lead: "La teoria Let Them",
            paragraphs: [
              [
                { type: "text", value: "Per imparare quando lasciare andare e " },
                { type: "wavy", value: "proteggere la mia pace" },
                { type: "text", value: "." },
              ],
            ],
          },
          {
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "Ora mi serve solo la disciplina per chiudere il terminale e girare davvero la prima pagina.",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "food-to-feed-the-mind",
        heading: "Cibo per nutrire la mente",
        paragraphs: [
          [
            { type: "text", value: "Il mio cervello apprezza un menu piuttosto vario. C\u2019è un po\u2019 di " },
            { type: "chip", value: "Vogue" },
            { type: "text", value: " per dare sapore e il " },
            { type: "chip", value: "New York Times" },
            { type: "text", value: ", servito fresco tramite il suo gruppo " },
            { type: "chip", value: "WhatsApp" },
            { type: "text", value: ". La portata principale è " },
            { type: "chip", value: "X" },
            {
              type: "text",
              value:
                ", dove la gente condivide paper famosi e io li apro con grande ambizione. Alcuni li leggo, gli altri marinano nei miei segnalibri. La chiamo una dieta equilibrata, anche se ",
            },
            { type: "wavy", value: "i miei segnalibri stanno chiaramente esagerando" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "institutions-i-find-fascinating",
        institutions: true,
        heading: "Istituzioni che trovo affascinanti",
        paragraphs: [],
      },
      {
        headingId: "movies-that-shaped-my-understanding",
        moviePosters: MOVIE_SHAPED_POSTERS,
        heading: "Film che hanno plasmato la mia visione del mondo",
        paragraphs: [],
        subBlocks: [
          {
            lead: "Le ali della libertà – Frank Darabont · 1994",
            paragraphs: [[{ type: "text", value: "La speranza può sopravvivere anche dietro muri spessissimi. La pazienza è un superpotere, anche se la mia scade mentre carica il codice." }]],
          },
          {
            lead: "La trilogia de Il Padrino – Francis Ford Coppola · 1972–1990",
            paragraphs: [[{ type: "text", value: "Il potere può costarti proprio la famiglia che volevi proteggere. E non parlare mai di affari senza sapere chi ascolta." }]],
          },
          {
            lead: "La ragazza della porta accanto – Luke Greenfield · 2004",
            paragraphs: [[{ type: "text", value: "Le persone sono molto più delle etichette che gli altri danno loro. A volte bisogna rischiare il piano perfetto per qualcuno che conta." }]],
          },
          {
            lead: "L\u2019Odissea – Christopher Nolan · 2026",
            paragraphs: [[{ type: "text", value: "La strada di casa può essere più lunga e dura della guerra stessa. Resta testardo e non fidarti di ogni voce dolce lungo il cammino." }]],
          },
          {
            lead: "Project Hail Mary – Phil Lord & Christopher Miller · 2026",
            paragraphs: [[{ type: "text", value: "Sopravvivere nello spazio profondo richiede curiosità, matematica e un amico inatteso. Anche a anni luce da casa, scienza e ottimismo trovano sempre una via." }]],
          },
          {
            lead: "Le pagine della nostra vita – Nick Cassavetes · 2004",
            paragraphs: [[{ type: "text", value: "Amare significa soprattutto esserci, ancora e ancora. Conta anche quando la memoria inizia a svanire." }]],
          },
          {
            lead: "Inception – Christopher Nolan · 2010",
            paragraphs: [[{ type: "text", value: "Una piccola idea può crescere abbastanza da cambiare un\u2019intera vita. Quindi controllo quali pensieri siano davvero miei, possibilmente prima delle 3 di notte." }]],
          },
          {
            lead: "La ricerca della felicità – Gabriele Muccino · 2006",
            paragraphs: [[{ type: "text", value: "Una porta chiusa non è la fine della strada. Continua a lavorare, anche quando la vita continua a mandare messaggi di errore." }]],
          },
          {
            lead: "Will Hunting – Genio ribelle – Gus Van Sant · 1997",
            paragraphs: [[{ type: "text", value: "Il talento conta poco se la paura ti spinge a nasconderlo. Lasciarsi aiutare da qualcuno è anche coraggio." }]],
          },
          {
            lead: "The Wolf of Wall Street – Martin Scorsese · 2013",
            paragraphs: [[{ type: "text", value: "L\u2019ambizione senza etica è un\u2019auto veloce senza freni. Sembra divertente proprio finché non arriva il muro." }]],
          },
          {
            lead: "Arrival – Denis Villeneuve · 2016",
            paragraphs: [[{ type: "text", value: "Il linguaggio può cambiare il modo in cui vediamo il mondo. Ascolta attentamente prima di pensare al peggio, persino con gli alieni." }]],
          },
          {
            lead: "Pad Man – R. Balki · 2018",
            paragraphs: [[{ type: "text", value: "Una sola persona ostinata può sfidare il silenzio di un\u2019intera società. La vera innovazione risolve problemi reali per persone reali." }]],
          },
        ],
      },
      {
        headingId: "movies-i-need-to-watch",
        moviePosters: MOVIE_WATCH_POSTERS,
        heading: "Film che devo vedere",
        paragraphs: [],
        subBlocks: [
          { lead: "Prima dell\u2019alba – Richard Linklater · 1995" },
          { lead: "Before Sunset – Prima del tramonto – Richard Linklater · 2004" },
          { lead: "Before Midnight – Richard Linklater · 2013" },
          { lead: "Fight Club – David Fincher · 1999" },
          { lead: "Matrix – Le Wachowski · 1999" },
          { lead: "La vita è bella – Roberto Benigni · 1997" },
          { lead: "Il gladiatore – Ridley Scott · 2000" },
        ],
      },
      {
        headingId: "tv-shows-that-stuck-with-me",
        heading: "Serie TV che mi sono rimaste dentro",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Sex Education – Scomode verità adolescenziali · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80197526" }],
              [{ type: "text", value: "Il Trono di Spade – Battaglia per il potere · 2011" }, { type: "platform", platform: "hbo", label: "HBO", href: "https://www.hbo.com/game-of-thrones" }],
              [{ type: "text", value: "La casa di carta – La rapina perfetta · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80192098" }],
              [{ type: "text", value: "The Witcher – Mostri e destino · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80189685" }],
              [{ type: "text", value: "Sherlock – Misteri di un detective geniale · 2010" }, { type: "platform", platform: "bbc", label: "BBC", href: "https://www.bbc.co.uk/programmes/b018ttws" }],
              [{ type: "text", value: "Adolescence – L\u2019incubo di una famiglia · 2025" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81734560" }],
              [{ type: "text", value: "The Mentalist – Investigatore che legge la mente · 2008" }, { type: "platform", platform: "prime", label: "Prime Video", href: "https://www.primevideo.com/search?phrase=The%20Mentalist" }],
              [{ type: "text", value: "Teach You a Lesson – Squadra di giustizia scolastica · 2026" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/search?q=Teach%20You%20a%20Lesson" }],
              [{ type: "text", value: "The Rookie – Ricominciare da capo, distintivo · 2018" }, { type: "platform", platform: "hulu", label: "Hulu", href: "https://www.hulu.com/search?q=The%20Rookie" }],
              [{ type: "text", value: "The Pitt – Caos al pronto soccorso · 2025" }, { type: "platform", platform: "max", label: "Max", href: "https://www.max.com/search?q=The%20Pitt" }],
              [{ type: "text", value: "Alchemy of Souls – Magia e scambio di anime · 2022" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81517188" }],
              [{ type: "text", value: "Dark – Segreti di famiglia e viaggi nel tempo · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80100172" }],
            ],
          },
        ],
      },
      {
        headingId: "podcasts-i-routinely-listen-to",
        podcastAvatars: PODCAST_AVATARS,
        heading: "Podcast che ascolto abitualmente",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Figuring Out", href: YT_RAJ_SHAMANI }, { type: "text", value: " – Raj Shamani · Grandi conversazioni indiane" }],
              [{ type: "wavy", value: "Huberman Lab", href: YT_HUBERMAN }, { type: "text", value: " – Andrew Huberman · Scienza per vivere meglio" }],
              [{ type: "wavy", value: "The Game", href: YT_HORMOZI }, { type: "text", value: " – Alex Hormozi · Lezioni schiette di business" }],
              [{ type: "wavy", value: "Lex Fridman Podcast", href: YT_LEX }, { type: "text", value: " – Lex Fridman · Dialoghi lunghi e profondi" }],
              [{ type: "wavy", value: "The Diary of a CEO", href: YT_DOAC }, { type: "text", value: " – Steven Bartlett · Successo e storie senza filtri" }],
            ],
          },
        ],
      },
      {
        headingId: "if-i-could-live-multiple-lives",
        heading: "Se potessi vivere più vite",
        paragraphs: [[{ type: "text", value: "Se potessi vivere più vite, sarei:" }]],
        subBlocks: [
          {
            indent: true,
            paragraphs: [
              [{ type: "text", value: "Un ricercatore in un laboratorio di IA con token illimitati e i modelli più avanzati" }],
              [{ type: "text", value: "Michael Phelps, dopo uno scambio di vite" }],
              [{ type: "text", value: "Il segretario di Elon Musk" }],
              [{ type: "text", value: "Il capo della CIA" }],
              [{ type: "text", value: "Un astronauta della missione Apollo 11" }],
            ],
          },
        ],
      },
      {
        headingId: "inspiration-lineage",
        heading: "Lignaggio di ispirazione",
        paragraphs: [[{ type: "text", value: "Ogni nome ha imparato o costruito sul precedente." }]],
        timeline: [
          { era: "1955–2011", name: "Steve Jobs", image: "/images/lineage/steve-jobs.jpg" },
          { era: "1909–1991", name: "Edwin Land", note: "eroe d\u2019infanzia di Jobs", image: "/images/lineage/edwin-land.jpg" },
          { era: "1868–1955", name: "Robert W. Wood", note: "il cui libro formò Land", image: "/images/lineage/robert-wood.jpg" },
          { era: "1848–1901", name: "Henry Rowland", note: "maestro di Wood", image: "/images/lineage/henry-rowland.jpg" },
          { era: "1791–1867", name: "Michael Faraday", note: "le cui ricerche ispirarono Rowland", image: "/images/lineage/michael-faraday.jpg" },
          { era: "1778–1829", name: "Humphry Davy", note: "mentore di Faraday", image: "/images/lineage/humphry-davy.jpg" },
          { era: "1743–1794", name: "Antoine Lavoisier", note: "il cui libro spinse Davy a sperimentare", image: "/images/lineage/antoine-lavoisier.jpg" },
          { era: "1715–1780", name: "Condillac", note: "la cui logica fu elogiata da Lavoisier", image: "/images/lineage/condillac.jpg" },
          { era: "1643–1727", name: "Isaac Newton", note: "una delle ispirazioni di Condillac", image: "/images/lineage/isaac-newton.jpg" },
          { era: "1564–1642", name: "Galileo Galilei", note: "sui cui studi sul moto costruì Newton", image: "/images/lineage/galileo.jpg" },
          { era: "c. 287–212 a.C.", name: "Archimede", note: "che ispirò Galileo", image: "/images/lineage/archimedes.jpg" },
          { era: "c. IV secolo a.C.", name: "Eudosso", note: "uno degli eroi di Archimede", image: "/images/lineage/eudoxus.jpg" },
          { era: "c. IV secolo a.C.", name: "Archita", note: "maestro di Eudosso", image: "/images/lineage/archytas.jpg" },
          { era: "c. 570–495 a.C.", name: "Pitagora", note: "la cui tradizione seguì Archita", image: "/images/lineage/pythagoras.jpg" },
          { era: "c. 624–546 a.C.", name: "Talete", note: "che avrebbe guidato il giovane Pitagora", image: "/images/lineage/thales.jpg" },
          { era: "c. 2000–500 a.C.", name: "Matematici e astronomi egizi e babilonesi", image: "/images/lineage/babylonian-astronomy.jpg" },
          { era: "Preistoria profonda", name: "Osservatori anonimi delle stelle", image: "/images/lineage/deep-prehistory.jpg" },
        ],
      },
      {
        headingId: "rcbs-history",
        rcbLogo: true,
        heading: "La storia dell\u2019RCB",
        paragraphs: [
          [
            { type: "text", value: "Tifo " },
            { type: "chip", value: "RCB" },
            { type: "text", value: " dal 2013, soprattutto per " },
            { type: "chip", value: "VK" },
            { type: "text", value: " e " },
            { type: "chip", value: "ABD" },
            {
              type: "text",
              value:
                ". Ogni stagione annunciavo: «Quest\u2019anno il trofeo è nostro», e ogni stagione il trofeo aveva altri piani. Quando finalmente è arrivato nel ",
            },
            { type: "chip", value: "2025" },
            {
              type: "text",
              value:
                " dopo 18 anni, sono impazzito del tutto e ho fatto agli scettici un discorso, faccia a faccia, che non può essere pubblicato su questo sito. L\u2019",
            },
            { type: "chip", value: "RCB" },
            { type: "text", value: " mi ha insegnato ad " },
            {
              type: "wavy",
              value: "aspettare, fare il mio lavoro senza ossessionarmi per il risultato",
            },
            {
              type: "text",
              value: " e fidarmi che può arrivare a suo tempo.",
            },
          ],
        ],
      },
      {
        headingId: "mom-tribute",
        heading: "Omaggio alla mamma",
        paragraphs: [[{ type: "text", value: "Prossimamente." }]],
      },
      {
        headingId: "my-favorite-classes-in-school",
        heading: "Le mie materie preferite a scuola",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Scienze era la mia preferita perché dava alla mia immaginazione un enorme parco giochi. Una volta comprai un drone senza fotocamera e lo feci volare finché non perse il segnale e si schiantò. Non riuscivo a trovarlo, così il mio professore di scienze mi aiutò a rintracciarlo, cosa non prevista dal programma. Sono anche diventato finalista al ",
            },
            { type: "chip", value: "National Science Congress" },
            {
              type: "text",
              value:
                ", a dimostrazione che non tutti i miei esperimenti sono finiti con una squadra di ricerca.",
            },
          ],
        ],
      },
      {
        headingId: "interests",
        heading: "Interessi",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Il mio sport principale è il doom scrolling, in cui mi alleno senza giorni di riposo. Amo anche cucinare e ho lo stesso talento nello spendere soldi per cose di cui non avevo assolutamente bisogno. Il mio unico gesto disciplinato è una serie di 887 giorni su ",
            },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                ", che custodisco come un tesoro di famiglia. Il gufo e io abbiamo un patto: ",
            },
            { type: "wavy", value: "io mi presento e nessuno si fa male" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "weird-childhood-obsessions",
        heading: "Strane ossessioni d\u2019infanzia",
        paragraphs: [[{ type: "text", value: "Prossimamente." }]],
      },
      {
        headingId: "artists-i-obsessively-love",
        heading: "Artisti che amo ossessivamente",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Ed Sheeran", href: SP_ED_SHEERAN }, { type: "avatar", src: "/images/artists/ed-sheeran.jpg", alt: "Ed Sheeran" }],
              [{ type: "wavy", value: "Taylor Swift", href: SP_TAYLOR_SWIFT }, { type: "avatar", src: "/images/artists/taylor-swift.jpg", alt: "Taylor Swift" }],
              [{ type: "wavy", value: "Bruno Mars", href: SP_BRUNO_MARS }, { type: "avatar", src: "/images/artists/bruno-mars.jpg", alt: "Bruno Mars" }],
              [{ type: "wavy", value: "Imagine Dragons", href: SP_IMAGINE_DRAGONS }, { type: "avatar", src: "/images/artists/imagine-dragons.jpg", alt: "Imagine Dragons" }],
              [{ type: "wavy", value: "The Weeknd", href: SP_THE_WEEKND }, { type: "avatar", src: "/images/artists/the-weeknd.jpg", alt: "The Weeknd" }],
              [{ type: "wavy", value: "Leonardo da Vinci", href: LDV_ARTWORKS }, { type: "avatar", src: "/images/artists/leonardo-da-vinci.jpg", alt: "Leonardo da Vinci" }],
            ],
          },
        ],
      },
      {
        headingId: "sounds-of-my-life",
        heading: "Suoni della mia vita",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Game of Thrones Main Title (piano cover)", href: TR_GOT_MAIN }, { type: "text", value: " – Ramin Djawadi" }],
              [{ type: "wavy", value: "See You Again", href: TR_SEE_YOU_AGAIN }, { type: "text", value: " – Wiz Khalifa ft. Charlie Puth" }],
              [{ type: "wavy", value: "Blinding Lights", href: TR_BLINDING_LIGHTS }, { type: "text", value: " – The Weeknd" }],
              [{ type: "wavy", value: "Wake Me Up", href: TR_WAKE_ME_UP }, { type: "text", value: " – Avicii" }],
              [{ type: "wavy", value: "Faded", href: TR_FADED }, { type: "text", value: " – Alan Walker" }],
              [{ type: "wavy", value: "Fairytale", href: TR_FAIRYTALE }, { type: "text", value: " – Alexander Rybak" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-the-world",
        heading: "I miei posti preferiti nel mondo",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Islanda", href: MAPS("Iceland") }, { type: "text", value: " – Il fuoco incontra il ghiaccio" }],
              [{ type: "wavy", value: "Norvegia", href: MAPS("Norway") }, { type: "text", value: " – Fiordi e aurore boreali" }],
              [{ type: "wavy", value: "Grecia", href: MAPS("Greece") }, { type: "text", value: " – Mari blu, antichi miti" }],
              [{ type: "wavy", value: "Svizzera", href: MAPS("Switzerland") }, { type: "text", value: " – Montagne da cartolina" }],
              [{ type: "wavy", value: "Barcellona", href: MAPS("Barcelona, Spain") }, { type: "text", value: " – Arte in ogni strada" }],
              [{ type: "wavy", value: "Scozia", href: MAPS("Scotland") }, { type: "text", value: " – Castelli e colline nebbiose" }],
              [{ type: "wavy", value: "SF Bay Area", href: MAPS("San Francisco Bay Area, CA") }, { type: "text", value: " – Dove sogna la tecnologia" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-norway",
        heading: "I miei posti preferiti in Norvegia",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Tromsø", href: MAPS("Tromso, Norway") }, { type: "text", value: " – A caccia dell\u2019aurora" }],
              [{ type: "wavy", value: "Alpi di Lyngen", href: MAPS("Lyngen Alps, Norway") }, { type: "text", value: " – Vette innevate sul mare" }],
              [{ type: "wavy", value: "Isole Lofoten", href: MAPS("Lofoten Islands, Norway") }, { type: "text", value: " – Montagne aguzze, villaggi di pescatori" }],
              [{ type: "wavy", value: "Geirangerfjord", href: MAPS("Geirangerfjord, Norway") }, { type: "text", value: " – Scogliere e cascate" }],
              [{ type: "wavy", value: "Trolltunga", href: MAPS("Trolltunga, Norway") }, { type: "text", value: " – Una terrazza sopra ogni cosa" }],
              [{ type: "wavy", value: "Preikestolen", href: MAPS("Preikestolen, Norway") }, { type: "text", value: " – Roccia piatta, salto gigante" }],
              [{ type: "wavy", value: "Ferrovia di Flåm", href: MAPS("Flam Railway, Norway") }, { type: "text", value: " – Montagne in treno" }],
              [{ type: "wavy", value: "Senja", href: MAPS("Senja, Norway") }, { type: "text", value: " – Costa quieta e selvaggia" }],
            ],
          },
        ],
      },
      {
        headingId: "new-nostalgia",
        heading: "Nuova nostalgia",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Organizzare i miei file in progetti mi riporta subito a sistemare i libri su uno scaffale da bambino. Ogni cosa trova una casa e, per un momento glorioso, mi sento una persona responsabile. I libri però restavano dove li mettevo. I miei file si moltiplicano in silenzio fino a diventare ",
            },
            { type: "chip", value: "final_v2_really_final" },
            { type: "text", value: "." },
          ],
        ],
      },
      {
        headingId: "fun-websites-i-love",
        heading: "Siti divertenti che amo",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "neal.fun", href: WEB_NEAL }, { type: "text", value: " – Giochi e curiosità di internet" }],
              [{ type: "wavy", value: "Radio Garden", href: WEB_RADIO_GARDEN }, { type: "text", value: " – Gira il globo, ascolta la radio" }],
              [{ type: "wavy", value: "WindowSwap", href: WEB_WINDOW_SWAP }, { type: "text", value: " – Viste dalle finestre di sconosciuti" }],
              [{ type: "wavy", value: "GeoGuessr", href: WEB_GEOGUESSR }, { type: "text", value: " – Indovina dove ti trovi" }],
              [{ type: "wavy", value: "The Useless Web", href: WEB_USELESS }, { type: "text", value: " – Clic gloriosamente inutili" }],
              [{ type: "wavy", value: "Quick, Draw!", href: WEB_QUICK_DRAW }, { type: "text", value: " – L\u2019IA indovina i tuoi scarabocchi" }],
              [{ type: "wavy", value: "A Soft Murmur", href: WEB_SOFT_MURMUR }, { type: "text", value: " – Mescola pioggia e onde" }],
            ],
          },
        ],
      },
      {
        headingId: "caffeine-spots",
        heading: "Posti per la caffeina",
        paragraphs: [
          [
            { type: "text", value: "Per me esiste un solo bar: " },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                ". Altri posti possono essere molto eleganti, con tazzine minuscole e lavagne serie, ma ",
            },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                " è quello vero. Entro per un caffè, ammiro il prezzo e fingo che sia stata una scelta finanziaria saggia.",
            },
          ],
        ],
      },
      {
        headingId: "life-motto",
        heading: "Motto di vita (WIP)",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "Rendere il mondo più divertente." }],
              [{ type: "text", value: "Rendere il mondo più bello." }],
              [{ type: "text", value: "Rendere il mondo bello e divertente." }],
              [{ type: "text", value: "Rendere il mondo più creativamente autorealizzato." }],
            ],
          },
          {
            paragraphs: [[{ type: "wavy", value: "Ancora un work in progress, proprio come me." }]],
          },
        ],
      },
      {
        headingId: "best-compliment-you-can-give-someone",
        heading: "Il miglior complimento da fare",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "«Hai una mente bellissima.»" }],
              [{ type: "text", value: "«Rendi vive le idee.»" }],
              [{ type: "text", value: "«La tua mente è un posto divertente in cui stare.»" }],
              [{ type: "text", value: "«Incontrarti ha fatto sorridere la mia mente.»" }],
              [{ type: "text", value: "«Parlare con te allarga i miei pensieri.»" }],
              [{ type: "text", value: "«Esco da ogni conversazione con te pensando più in grande.»" }],
            ],
          },
        ],
      },
    ],
    signOff: "— Shuv",
  },
  ja: {
    greeting: "こんにちは :)",
    subtitle: "愉快にカオスな私の頭の中へようこそ。🌀",
    sections: [
      {
        headingId: "hi-friend",
        paragraphs: [
          [
            { type: "text", value: "ブバネシュワルの太陽の下で育った " },
            { type: "wavy", value: "Shuv" },
            {
              type: "text",
              value:
                " です。ヒンディー語が堪能で、",
            },
            { type: "chip", value: "Error Messages" },
            {
              type: "text",
              value:
                " もそこそこ読めます。ものを作って壊し、それを「研究」と呼んでいる AI/ML 学生です。",
            },
          ],
          [
            {
              type: "text",
              value:
                "このサイトは芸術への深い造詣を持つ人から着想を得ました。まとまりのない思考のためのデジタルな聖域、できれば",
            },
            { type: "wavy", value: "私のコードより品よく年を重ねられる場所" },
            { type: "text", value: "が欲しかったのです。" },
          ],
          [
            {
              type: "text",
              value:
                "同時にこれは実験でもあります。自分の物語をすべて AI に委ねたらどこまで行けるのか？現在の共犯者は ",
            },
            { type: "chip", value: "Opus 5.6" },
            { type: "text", value: " と " },
            { type: "chip", value: "Fable 5.2" },
            { type: "text", value: "。今のところどちらも給料を請求してきません。" },
          ],
        ],
        subBlocks: [
          {
            lead: "開発における哲学：",
            paragraphs: [
              [
                { type: "text", value: "Vibe coding でも構いませんが、" },
                { type: "wavy", value: "自分が呼び出したものを理解すること" },
                {
                  type: "text",
                  value:
                    "。モデルにハンドルを預ける前に、プロダクトの本質と内部の仕組みを把握しておくべきです。さもなければ、困惑した作者本人を含め誰にも使われない素晴らしい何かを出荷することになります。",
                },
              ],
            ],
          },
          {
            lead: "生き方の指針：",
            quote: {
              segments: [
                {
                  type: "text",
                  value:
                    "「よりポジティブな体験を求める欲求そのものがネガティブな体験であり、逆説的だが、",
                },
                {
                  type: "wavy",
                  value: "自分のネガティブな体験を受け入れることこそがポジティブな体験である",
                },
                { type: "text", value: "。」" },
              ],
              attribution: "\u2013 Mark Manson, The Subtle Art of Not Giving a Fuck",
            },
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "要するに、必死に幸福を追い求めるのは疲れますが、うまくいかない部分と和解するのは不思議と心を軽くしてくれます。私のバグたちもこれを聞いて喜んでいます。",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "fun-projects",
        heading: "Fun Projects",
        paragraphs: [
          [
            { type: "wavy", value: "SATARK-MPLADS", href: SATARK_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: SATARK_REPO },
            {
              type: "text",
              value:
                ") は最も苦しかったプロジェクトです。インド全土の公共事業を検証し、35億以上のトークンと45日以上の人生を費やしました。泣いてもバグは直らなかったので、一番笑える制作でもありました。",
            },
          ],
          [
            { type: "wavy", value: "Allcited", href: ALLCITED_LIVE },
            { type: "text", value: " (" },
            { type: "wavy", value: "GitHub", href: ALLCITED_REPO },
            {
              type: "text",
              value:
                ") は回答の根拠を示す必要があったため中程度の難易度でした。",
            },
            { type: "wavy", value: "ORBIT", href: ORBIT_REPO },
            {
              type: "text",
              value:
                " は一番簡単で、正直少し怪しいとすら思っています。",
            },
          ],
          [
            { type: "text", value: "そして " },
            { type: "chip", value: "Echo" },
            {
              type: "text",
              value:
                " は、パソコンを操作してタスクをこなせる AI 音声アシスタントです。まだベータ版なので、よく聞き取りつつ時折独自の意見も持っています。",
            },
          ],
        ],
      },
      {
        headingId: "documenting-my-learnings",
        heading: "Documenting my learnings",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "Coursera で Andrew Ng の機械学習を DBMS と一緒に学んでいます。ノートは ",
            },
            { type: "chip", value: "Notion" },
            { type: "text", value: " か " },
            { type: "chip", value: "Obsidian" },
            {
              type: "text",
              value:
                " に置いてあり、とても整理されて見えて時々実際に読み返します。一番大きな学びは教科書ではなく人生からでした：",
            },
            { type: "wavy", value: "自分の境界線を誰にも越えさせないこと" },
            {
              type: "text",
              value: "。データベースにアクセス制御があるなら、自分にもあるべきです。",
            },
          ],
        ],
      },
      {
        headingId: "tech-i-am-a-dau-of",
        dauApps: true,
        heading: "Tech I am a DAU of",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "毎日 40 分以上を喜んで奪っていくデジタル必須ツールたちです。開発の相棒は ",
            },
            { type: "chip", value: "Claude" },
            { type: "text", value: "、" },
            { type: "chip", value: "Gemini" },
            { type: "text", value: "、" },
            { type: "chip", value: "Antigravity" },
            { type: "text", value: "、" },
            { type: "chip", value: "Wispr Flow" },
            { type: "text", value: "。整理した気分になるために " },
            { type: "chip", value: "Notion" },
            { type: "text", value: " と " },
            { type: "chip", value: "Obsidian" },
            { type: "text", value: "、そしてスクロールや音楽、緑のフクロウのご機嫌取りに " },
            { type: "chip", value: "X" },
            { type: "text", value: "、" },
            { type: "chip", value: "Spotify" },
            { type: "text", value: "、" },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " が欠かせません。隣では連絡やデプロイのたびに ",
            },
            { type: "chip", value: "Slack" },
            { type: "text", value: " と " },
            { type: "chip", value: "Vercel" },
            {
              type: "text",
              value:
                " が顔を出します。正直なところ、スクリーンタイムのレポートはこの布陣へのラブレターそのものです。",
            },
          ],
        ],
      },
      {
        headingId: "books-that-made-me-see-life-differently",
        bookCovers: BOOKS_DIFFERENTLY_COVERS,
        bookWikiUrls: BOOKS_DIFFERENTLY_WIKI,
        heading: "Books that made me see life differently",
        paragraphs: [],
        subBlocks: [
          {
            lead: "The Subtle Art of Not Giving a F*ck (Mark Manson)",
            paragraphs: [
              [
                { type: "text", value: "気にかけるエネルギーには限りがあるので、" },
                { type: "wavy", value: "賢く使うこと" },
                { type: "text", value: "。X の失礼なコメントのために頭の中で役員会議を開く必要はありません。" },
              ],
            ],
          },
          {
            lead: "Everything Is F*cked: A Book About Hope (Mark Manson)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "希望は大切ですが、人生が楽になるのを待つのは悪手です。大人になり、正しく行動し、内なる子どもがどれだけ抗議しても善行のたびに見返りを期待しないこと。",
                },
              ],
            ],
          },
          {
            lead: "Ego Is the Enemy (Ryan Holiday)",
            paragraphs: [
              [
                { type: "text", value: "学び続ける姿勢を保ち、" },
                { type: "wavy", value: "仕事そのものに語らせること" },
                { type: "text", value: "。私のエゴは反対しますが、エゴがバグを1つでも直したことはありません。" },
              ],
            ],
          },
          {
            lead: "Attention Is All You Need (Google 研究論文)",
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "単語同士の重要度を学習する Transformer を提案した論文です。私の学び：",
                },
                { type: "wavy", value: "大切なものにこそ Attention を向けること" },
                {
                  type: "text",
                  value: "。AI モデルには備わっていて、私のスクリーンタイムに欠けているスキルです。",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "train-of-thought",
        heading: "思考の電車（シュッシュッポッポ）",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "私のランダムなアイデアがたむろしている場所。たいてい真夜中すぎに。",
            },
          ],
        ],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "1. RCB が IPL を5連覇すること。夢を見るのは自由。" }],
              [{ type: "text", value: "2. Attention is all you need。私の集中力は12番目のタブに置き去り。" }],
              [{ type: "text", value: "3. 自分のコードを声に出して説明すると、とても謙虚になれる。" }],
              [{ type: "text", value: "4. みんな手探りでやっている。ただ、カレンダーがきれいな人がいるだけ。" }],
              [{ type: "text", value: "5. 生産性アプリを入れると仕事をした気になる。実際はしていない。" }],
              [{ type: "text", value: "6. 継続は退屈に見えるが、やがて人はそれを運と呼ぶ。" }],
              [{ type: "text", value: "7. 壊れたプロジェクト1つは、順調なチュートリアル10本より多くを教える。" }],
              [{ type: "text", value: "8. 2行で説明できないなら、まだ理解できていない。" }],
              [{ type: "text", value: "9. 締め切りは、パニックが来るまで現実味がない。" }],
              [{ type: "text", value: "10. 散らかった計画の一番の解決策は、削除することだったりする。" }],
            ],
          },
        ],
      },
      {
        headingId: "books-i-want-to-read",
        bookCovers: BOOKS_WANT_COVERS,
        bookWikiUrls: BOOKS_WANT_WIKI,
        heading: "これから読みたい本",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "私の読書ウィッシュリストは、まるで同時に5つのまったく違う人生に備えているかのように見える、愉快なほどカオスな組み合わせです。",
            },
          ],
        ],
        subBlocks: [
          {
            lead: "サピエンス全史",
            paragraphs: [
              [{ type: "text", value: "人類の歴史をひもとくために。" }],
            ],
          },
          {
            lead: "アンネの日記",
            paragraphs: [
              [{ type: "text", value: "深く心を動かす視点に浸るために。" }],
            ],
          },
          {
            lead: "高慢と偏見",
            paragraphs: [
              [{ type: "text", value: "古典的な機知を味わうために。" }],
            ],
          },
          {
            lead: "権力に翻弄されないための48の法則",
            paragraphs: [
              [{ type: "text", value: "戦略的な直感を研ぎ澄ますために。" }],
            ],
          },
          {
            lead: "The Let Them Theory",
            paragraphs: [
              [
                { type: "text", value: "潔く手放して、" },
                { type: "wavy", value: "自分の平穏を守る" },
                { type: "text", value: "タイミングを学ぶために。" },
              ],
            ],
          },
          {
            paragraphs: [
              [
                {
                  type: "text",
                  value:
                    "あとはターミナルを閉じて、実際に1ページ目をめくる規律さえあれば完璧です。",
                },
              ],
            ],
          },
        ],
      },
      {
        headingId: "food-to-feed-the-mind",
        heading: "思考を養う食べ物",
        paragraphs: [
          [
            { type: "text", value: "私の脳はなかなかのミックスメニューを好みます。風味付けに少しの " },
            { type: "chip", value: "Vogue" },
            { type: "text", value: " と、" },
            { type: "chip", value: "WhatsApp" },
            { type: "text", value: " グループから新鮮なまま届く " },
            { type: "chip", value: "New York Times" },
            { type: "text", value: "。メインディッシュは " },
            { type: "chip", value: "X" },
            {
              type: "text",
              value:
                " で、みんながシェアする有名な研究論文を大きな野心とともに開きます。いくつかは読み、残りはブックマークの中で漬け込まれています。バランスの良い食事と呼んでいますが、",
            },
            { type: "wavy", value: "ブックマークだけは明らかに食べ過ぎています" },
            { type: "text", value: "。" },
          ],
        ],
      },
      {
        headingId: "institutions-i-find-fascinating",
        institutions: true,
        heading: "興味を惹かれる組織・ブランド",
        paragraphs: [],
      },
      {
        headingId: "movies-that-shaped-my-understanding",
        moviePosters: MOVIE_SHAPED_POSTERS,
        heading: "世界観を形づくった映画",
        paragraphs: [],
        subBlocks: [
          {
            lead: "ショーシャンクの空に – フランク・ダラボン · 1994",
            paragraphs: [[{ type: "text", value: "希望はどれほど厚い壁の向こうでも生き残る。忍耐は超能力ですが、私の忍耐力はコードの読み込み中に切れます。" }]],
          },
          {
            lead: "ゴッドファーザー三部作 – フランシス・フォード・コッポラ · 1972–1990",
            paragraphs: [[{ type: "text", value: "権力は、守ろうとしたはずの家族さえ失わせることがある。あと、誰が聞いているか分からない場所でビジネスの話をしてはいけない。" }]],
          },
          {
            lead: "ガール・ネクスト・ドア – ルーク・グリーンフィールド · 2004",
            paragraphs: [[{ type: "text", value: "人は他人が貼ったレッテル以上の存在だ。大切な人のためなら、完璧な計画を賭けるべき時もある。" }]],
          },
          {
            lead: "オデュッセイア – クリストファー・ノーラン · 2026",
            paragraphs: [[{ type: "text", value: "家への帰り道は、戦争そのものより長く険しいことがある。頑固であれ、そして道中の甘い声すべてを信じてはいけない。" }]],
          },
          {
            lead: "プロジェクト・ヘイル・メアリー – フィル・ロード＆クリストファー・ミラー · 2026",
            paragraphs: [[{ type: "text", value: "深宇宙を生き抜くには、好奇心と数学、そして思いがけない友が必要だ。何光年離れていても、科学と諦めない楽観は道を見つける。" }]],
          },
          {
            lead: "きみに読む物語 – ニック・カサヴェテス · 2004",
            paragraphs: [[{ type: "text", value: "愛とはほとんどの場合、何度も何度もそばに現れ続けること。記憶が薄れ始めても、その意味は失われない。" }]],
          },
          {
            lead: "インセプション – クリストファー・ノーラン · 2010",
            paragraphs: [[{ type: "text", value: "たった1つの小さなアイデアが、人生まるごとを変えるほど大きく育つことがある。だから私は、どの思考が本当に自分のものか（できれば午前3時前に）確かめる。" }]],
          },
          {
            lead: "幸せのちから – ガブリエレ・ムッチーノ · 2006",
            paragraphs: [[{ type: "text", value: "閉ざされた扉は道の終わりではない。人生がエラーメッセージを送り続けてきても、手を動かし続けること。" }]],
          },
          {
            lead: "グッド・ウィル・ハンティング – ガス・ヴァン・サント · 1997",
            paragraphs: [[{ type: "text", value: "恐れから隠したままでは、才能もほとんど意味を持たない。誰かに助けてもらうことも、ひとつの勇気だ。" }]],
          },
          {
            lead: "ウルフ・オブ・ウォールストリート – マーティン・スコセッシ · 2013",
            paragraphs: [[{ type: "text", value: "倫理なき野心は、ブレーキのない高速車のようなもの。壁が迫るその瞬間までは、楽しそうに見える。" }]],
          },
          {
            lead: "メッセージ (Arrival) – ドゥニ・ヴィルヌーヴ · 2016",
            paragraphs: [[{ type: "text", value: "言語は私たちの世界の捉え方を変える。最悪を決めつける前に、注意深く耳を傾けること——たとえ相手が異星人でも。" }]],
          },
          {
            lead: "パッドマン – R・バールキ · 2018",
            paragraphs: [[{ type: "text", value: "1人の頑固な人間が、社会全体の沈黙に風穴を開けることがある。本当のイノベーションは、現実の人々の現実の課題を解決する。" }]],
          },
        ],
      },
      {
        headingId: "movies-i-need-to-watch",
        moviePosters: MOVIE_WATCH_POSTERS,
        heading: "観たい映画",
        paragraphs: [],
        subBlocks: [
          { lead: "ビフォア・サンライズ – リチャード・リンクレイター · 1995" },
          { lead: "ビフォア・サンセット – リチャード・リンクレイター · 2004" },
          { lead: "ビフォア・ミッドナイト – リチャード・リンクレイター · 2013" },
          { lead: "ファイト・クラブ – デヴィッド・フィンチャー · 1999" },
          { lead: "マトリックス – ウォシャウスキー姉妹 · 1999" },
          { lead: "ライフ・イズ・ビューティフル – ロベルト・ベニーニ · 1997" },
          { lead: "グラディエーター – リドリー・スコット · 2000" },
        ],
      },
      {
        headingId: "tv-shows-that-stuck-with-me",
        heading: "心に残ったドラマ",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "セックス・エデュケーション – 気まずい思春期の真実 · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80197526" }],
              [{ type: "text", value: "ゲーム・オブ・スローンズ – 権力を巡る戦い · 2011" }, { type: "platform", platform: "hbo", label: "HBO", href: "https://www.hbo.com/game-of-thrones" }],
              [{ type: "text", value: "ペーパー・ハウス – 完璧な強盗計画 · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80192098" }],
              [{ type: "text", value: "ウィッチャー – 怪物と宿命 · 2019" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80189685" }],
              [{ type: "text", value: "SHERLOCK（シャーロック）– 天才探偵の謎解き · 2010" }, { type: "platform", platform: "bbc", label: "BBC", href: "https://www.bbc.co.uk/programmes/b018ttws" }],
              [{ type: "text", value: "アドレセンス – ある家族の悪夢 · 2025" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81734560" }],
              [{ type: "text", value: "メンタリスト – 心を読む犯罪捜査官 · 2008" }, { type: "platform", platform: "prime", label: "Prime Video", href: "https://www.primevideo.com/search?phrase=The%20Mentalist" }],
              [{ type: "text", value: "Teach You a Lesson – 学園正義チーム · 2026" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/search?q=Teach%20You%20a%20Lesson" }],
              [{ type: "text", value: "ザ・ルーキー – 再出発、バッジを胸に · 2018" }, { type: "platform", platform: "hulu", label: "Hulu", href: "https://www.hulu.com/search?q=The%20Rookie" }],
              [{ type: "text", value: "ザ・ピット – 救命救急室の混沌 · 2025" }, { type: "platform", platform: "max", label: "Max", href: "https://www.max.com/search?q=The%20Pitt" }],
              [{ type: "text", value: "還魂 – 魔法と魂の入れ替わり · 2022" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/81517188" }],
              [{ type: "text", value: "Dark（ダーク）– 時空を超える家族の秘密 · 2017" }, { type: "platform", platform: "netflix", label: "Netflix", href: "https://www.netflix.com/title/80100172" }],
            ],
          },
        ],
      },
      {
        headingId: "podcasts-i-routinely-listen-to",
        podcastAvatars: PODCAST_AVATARS,
        heading: "よく聴いているポッドキャスト",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Figuring Out", href: YT_RAJ_SHAMANI }, { type: "text", value: " – Raj Shamani · インド発の深い対話" }],
              [{ type: "wavy", value: "Huberman Lab", href: YT_HUBERMAN }, { type: "text", value: " – Andrew Huberman · 生きるための科学" }],
              [{ type: "wavy", value: "The Game", href: YT_HORMOZI }, { type: "text", value: " – Alex Hormozi · 率直なビジネスの教訓" }],
              [{ type: "wavy", value: "Lex Fridman Podcast", href: YT_LEX }, { type: "text", value: " – Lex Fridman · 長く深い対談" }],
              [{ type: "wavy", value: "The Diary of a CEO", href: YT_DOAC }, { type: "text", value: " – Steven Bartlett · 成功と飾らない物語" }],
            ],
          },
        ],
      },
      {
        headingId: "if-i-could-live-multiple-lives",
        heading: "もし複数の人生を生きられるなら",
        paragraphs: [[{ type: "text", value: "もし複数の人生を生きられるなら、私はこうなりたい：" }]],
        subBlocks: [
          {
            indent: true,
            paragraphs: [
              [{ type: "text", value: "無制限のトークンと最先端モデルを持つ AI ラボの研究者" }],
              [{ type: "text", value: "人生交換した後のマイケル・フェルプス" }],
              [{ type: "text", value: "イーロン・マスクの秘書" }],
              [{ type: "text", value: "CIA 長官" }],
              [{ type: "text", value: "アポロ11号ミッションの宇宙飛行士" }],
            ],
          },
        ],
      },
      {
        headingId: "inspiration-lineage",
        heading: "インスピレーションの系譜",
        paragraphs: [[{ type: "text", value: "それぞれの人物は、ひとつ下の先人から学び、その上に築いてきた。" }]],
        timeline: [
          { era: "1955–2011", name: "スティーブ・ジョブズ", image: "/images/lineage/steve-jobs.jpg" },
          { era: "1909–1991", name: "エドウィン・ランド", note: "ジョブズの少年時代のヒーロー", image: "/images/lineage/edwin-land.jpg" },
          { era: "1868–1955", name: "ロバート・W・ウッド", note: "その教科書がランドを形づくった", image: "/images/lineage/robert-wood.jpg" },
          { era: "1848–1901", name: "ヘンリー・ローランド", note: "ウッドの師", image: "/images/lineage/henry-rowland.jpg" },
          { era: "1791–1867", name: "マイケル・ファラデー", note: "その研究がローランドの着想に火をつけた", image: "/images/lineage/michael-faraday.jpg" },
          { era: "1778–1829", name: "ハンフリー・デービー", note: "ファラデーのメンター", image: "/images/lineage/humphry-davy.jpg" },
          { era: "1743–1794", name: "アントワーヌ・ラボアジエ", note: "その著書がデービーを実験へと駆り立てた", image: "/images/lineage/antoine-lavoisier.jpg" },
          { era: "1715–1780", name: "コンディヤック", note: "ラボアジエがその論理学を称賛した", image: "/images/lineage/condillac.jpg" },
          { era: "1643–1727", name: "アイザック・ニュートン", note: "コンディヤックが着想を得たひとり", image: "/images/lineage/isaac-newton.jpg" },
          { era: "1564–1642", name: "ガリレオ・ガリレイ", note: "その運動の研究をニュートンが発展させた", image: "/images/lineage/galileo.jpg" },
          { era: "c. 287–212 BC", name: "アルキメデス", note: "ガリレオに霊感を与えた", image: "/images/lineage/archimedes.jpg" },
          { era: "c. 紀元前4世紀", name: "エウドクソス", note: "アルキメデスの敬愛したひとり", image: "/images/lineage/eudoxus.jpg" },
          { era: "c. 紀元前4世紀", name: "アルキュタス", note: "エウドクソスの師", image: "/images/lineage/archytas.jpg" },
          { era: "c. 570–495 BC", name: "ピタゴラス", note: "アルキュタスがその伝統を継いだ", image: "/images/lineage/pythagoras.jpg" },
          { era: "c. 624–546 BC", name: "タレス", note: "若きピタゴラスを導いたとされる", image: "/images/lineage/thales.jpg" },
          { era: "c. 2000–500 BC", name: "エジプトとバビロニアの数学者・天文学者たち", image: "/images/lineage/babylonian-astronomy.jpg" },
          { era: "先史時代", name: "星を見上げた名もなき人々", image: "/images/lineage/deep-prehistory.jpg" },
        ],
      },
      {
        headingId: "rcbs-history",
        rcbLogo: true,
        heading: "RCB の歴史",
        paragraphs: [
          [
            { type: "text", value: "私は2013年からずっと " },
            { type: "chip", value: "RCB" },
            { type: "text", value: " を応援しています。主に " },
            { type: "chip", value: "VK" },
            { type: "text", value: " と " },
            { type: "chip", value: "ABD" },
            {
              type: "text",
              value:
                " のために。毎シーズン「今年こそトロフィーは僕らのものだ」と宣言しては、毎シーズントロフィーに別の予定があるのを見届けてきました。18年越しの ",
            },
            { type: "chip", value: "2025" },
            {
              type: "text",
              value:
                " 年についに優勝したときは完全に正気を失い、アンチたちに面と向かって、このサイトには載せられないスピーチをぶちかましました。",
            },
            { type: "chip", value: "RCB" },
            { type: "text", value: " は私に、" },
            {
              type: "wavy",
              value: "結果に執着しすぎず自分の仕事をしながら待つこと",
            },
            {
              type: "text",
              value: "、そしていつかその時が来ると信じることを教えてくれました。",
            },
          ],
        ],
      },
      {
        headingId: "mom-tribute",
        heading: "母へのトリビュート",
        paragraphs: [[{ type: "text", value: "近日公開。" }]],
      },
      {
        headingId: "my-favorite-classes-in-school",
        heading: "学校で好きだった授業",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "理科が一番好きでした。想像力に広大な遊び場をくれたからです。あるときカメラなしのドローンを買って飛ばしたら、電波が切れて墜落してしまいました。見つからなかったので理科の先生が一緒に探してくれたのですが、もちろんシラバスには載っていないことでした。さらに ",
            },
            { type: "chip", value: "National Science Congress" },
            {
              type: "text",
              value:
                " のファイナリストにもなりました。私の実験すべてが捜索隊の出動で終わったわけではない証拠です。",
            },
          ],
        ],
      },
      {
        headingId: "interests",
        heading: "興味のあること",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "私の主力スポーツはドゥームスクロールで、休養日なしでトレーニングしています。料理も大好きで、絶対に必要なかったものに同じくらいの才能でお金を使います。唯一の規律ある習慣は ",
            },
            { type: "chip", value: "Duolingo" },
            {
              type: "text",
              value:
                " の887日連続記録で、家宝のように守っています。あのフクロウとは暗黙の了解があります：",
            },
            { type: "wavy", value: "私が毎日顔を出せば、誰も傷つかない" },
            { type: "text", value: "。" },
          ],
        ],
      },
      {
        headingId: "weird-childhood-obsessions",
        heading: "子どもの頃の変なこだわり",
        paragraphs: [[{ type: "text", value: "近日公開。" }]],
      },
      {
        headingId: "artists-i-obsessively-love",
        heading: "偏愛しているアーティスト",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Ed Sheeran", href: SP_ED_SHEERAN }, { type: "avatar", src: "/images/artists/ed-sheeran.jpg", alt: "Ed Sheeran" }],
              [{ type: "wavy", value: "Taylor Swift", href: SP_TAYLOR_SWIFT }, { type: "avatar", src: "/images/artists/taylor-swift.jpg", alt: "Taylor Swift" }],
              [{ type: "wavy", value: "Bruno Mars", href: SP_BRUNO_MARS }, { type: "avatar", src: "/images/artists/bruno-mars.jpg", alt: "Bruno Mars" }],
              [{ type: "wavy", value: "Imagine Dragons", href: SP_IMAGINE_DRAGONS }, { type: "avatar", src: "/images/artists/imagine-dragons.jpg", alt: "Imagine Dragons" }],
              [{ type: "wavy", value: "The Weeknd", href: SP_THE_WEEKND }, { type: "avatar", src: "/images/artists/the-weeknd.jpg", alt: "The Weeknd" }],
              [{ type: "wavy", value: "Leonardo da Vinci", href: LDV_ARTWORKS }, { type: "avatar", src: "/images/artists/leonardo-da-vinci.jpg", alt: "Leonardo da Vinci" }],
            ],
          },
        ],
      },
      {
        headingId: "sounds-of-my-life",
        heading: "人生を彩る音",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "Game of Thrones Main Title (piano cover)", href: TR_GOT_MAIN }, { type: "text", value: " – Ramin Djawadi" }],
              [{ type: "wavy", value: "See You Again", href: TR_SEE_YOU_AGAIN }, { type: "text", value: " – Wiz Khalifa ft. Charlie Puth" }],
              [{ type: "wavy", value: "Blinding Lights", href: TR_BLINDING_LIGHTS }, { type: "text", value: " – The Weeknd" }],
              [{ type: "wavy", value: "Wake Me Up", href: TR_WAKE_ME_UP }, { type: "text", value: " – Avicii" }],
              [{ type: "wavy", value: "Faded", href: TR_FADED }, { type: "text", value: " – Alan Walker" }],
              [{ type: "wavy", value: "Fairytale", href: TR_FAIRYTALE }, { type: "text", value: " – Alexander Rybak" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-the-world",
        heading: "世界で好きな場所",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "アイスランド", href: MAPS("Iceland") }, { type: "text", value: " – 炎と氷が出会う場所" }],
              [{ type: "wavy", value: "ノルウェー", href: MAPS("Norway") }, { type: "text", value: " – フィヨルドとオーロラ" }],
              [{ type: "wavy", value: "ギリシャ", href: MAPS("Greece") }, { type: "text", value: " – 青い海と古い神話" }],
              [{ type: "wavy", value: "スイス", href: MAPS("Switzerland") }, { type: "text", value: " – 絵葉書のような山々" }],
              [{ type: "wavy", value: "バルセロナ", href: MAPS("Barcelona, Spain") }, { type: "text", value: " – すべての通りにアート" }],
              [{ type: "wavy", value: "スコットランド", href: MAPS("Scotland") }, { type: "text", value: " – 古城と霧の丘" }],
              [{ type: "wavy", value: "SF ベイエリア", href: MAPS("San Francisco Bay Area, CA") }, { type: "text", value: " – テックが夢を見る場所" }],
            ],
          },
        ],
      },
      {
        headingId: "my-favourite-places-in-norway",
        heading: "ノルウェーで好きな場所",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "トロムソ", href: MAPS("Tromso, Norway") }, { type: "text", value: " – オーロラを追いかけて" }],
              [{ type: "wavy", value: "リンゲン・アルプス", href: MAPS("Lyngen Alps, Norway") }, { type: "text", value: " – 海辺にそびえる雪山" }],
              [{ type: "wavy", value: "ロフォーテン諸島", href: MAPS("Lofoten Islands, Norway") }, { type: "text", value: " – 鋭い山々と漁村" }],
              [{ type: "wavy", value: "ガイランゲルフィヨルド", href: MAPS("Geirangerfjord, Norway") }, { type: "text", value: " – 断崖と滝" }],
              [{ type: "wavy", value: "トロルトゥンガ", href: MAPS("Trolltunga, Norway") }, { type: "text", value: " – すべてを見下ろす岩棚" }],
              [{ type: "wavy", value: "プレーケストーレン", href: MAPS("Preikestolen, Norway") }, { type: "text", value: " – 平らな岩と巨大な断崖" }],
              [{ type: "wavy", value: "フロム鉄道", href: MAPS("Flam Railway, Norway") }, { type: "text", value: " – 列車で巡る山々" }],
              [{ type: "wavy", value: "セニャ島", href: MAPS("Senja, Norway") }, { type: "text", value: " – 静かで野性的な海岸線" }],
            ],
          },
        ],
      },
      {
        headingId: "new-nostalgia",
        heading: "新しいノスタルジア",
        paragraphs: [
          [
            {
              type: "text",
              value:
                "ファイルをプロジェクトごとに整理すると、子どもの頃に本棚へ本を並べていた感覚を思い出します。すべてのものに居場所ができ、ほんの一瞬だけ、自分がちゃんとした人間に思えます。もっとも、本は置いた場所から動きませんでしたが、私のファイルは静かに増殖して ",
            },
            { type: "chip", value: "final_v2_really_final" },
            { type: "text", value: " になります。" },
          ],
        ],
      },
      {
        headingId: "fun-websites-i-love",
        heading: "大好きな楽しいウェブサイト",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "wavy", value: "neal.fun", href: WEB_NEAL }, { type: "text", value: " – ゲームとインターネットの珍品" }],
              [{ type: "wavy", value: "Radio Garden", href: WEB_RADIO_GARDEN }, { type: "text", value: " – 地球儀を回して世界のラジオを聴く" }],
              [{ type: "wavy", value: "WindowSwap", href: WEB_WINDOW_SWAP }, { type: "text", value: " – 誰かの窓からの景色" }],
              [{ type: "wavy", value: "GeoGuessr", href: WEB_GEOGUESSR }, { type: "text", value: " – ここがどこか当てる" }],
              [{ type: "wavy", value: "The Useless Web", href: WEB_USELESS }, { type: "text", value: " – 見事なほど無意味なクリック" }],
              [{ type: "wavy", value: "Quick, Draw!", href: WEB_QUICK_DRAW }, { type: "text", value: " – AI が落書きを当てる" }],
              [{ type: "wavy", value: "A Soft Murmur", href: WEB_SOFT_MURMUR }, { type: "text", value: " – 雨と波の音を混ぜる" }],
            ],
          },
        ],
      },
      {
        headingId: "caffeine-spots",
        heading: "カフェイン補給スポット",
        paragraphs: [
          [
            { type: "text", value: "私にとってカフェはひとつだけ：" },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                "。小さなカップと真面目な黒板のあるおしゃれな店もありますが、本命は ",
            },
            { type: "chip", value: "Starbucks" },
            {
              type: "text",
              value:
                "。コーヒーを1杯買いに入り、値段をじっくり眺めて、これは堅実な経済的判断だったと思い込むことにしています。",
            },
          ],
        ],
      },
      {
        headingId: "life-motto",
        heading: "人生のモットー（WIP）",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "世界をもっと楽しく。" }],
              [{ type: "text", value: "世界をもっと美しく。" }],
              [{ type: "text", value: "世界を美しく、そして楽しく。" }],
              [{ type: "text", value: "世界をもっと創造的に自己実現できる場所にする。" }],
            ],
          },
          {
            paragraphs: [[{ type: "wavy", value: "まだ制作途中。私自身と同じように。" }]],
          },
        ],
      },
      {
        headingId: "best-compliment-you-can-give-someone",
        heading: "誰かに贈れる最高の褒め言葉",
        paragraphs: [],
        subBlocks: [
          {
            paragraphs: [
              [{ type: "text", value: "「美しい頭脳を持っていますね。」" }],
              [{ type: "text", value: "「アイデアを生き生きとさせますね。」" }],
              [{ type: "text", value: "「あなたの思考の中は楽しい場所ですね。」" }],
              [{ type: "text", value: "「あなたに会って、私の心が笑顔になりました。」" }],
              [{ type: "text", value: "「あなたと話すと、思考が広がります。」" }],
              [{ type: "text", value: "「あなたとの会話のあとは、いつもより大きな視点になれます。」" }],
            ],
          },
        ],
      },
    ],
    signOff: "— Shuv",
  },
};

const SCAFFOLD_HEADINGS_BY_LANG: Record<
  StudioLangId,
  Record<
    | "minds"
    | "friends"
    | "websitePhilosophy"
    | "designSigns"
    | "transferableSkills"
    | "noBadDesign"
    | "furniture"
    | "wordsConcepts"
    | "presence",
    string
  >
> = {
  en: {
    minds: "Minds I like to follow",
    friends: "Some of my wonderful friends",
    websitePhilosophy: "Philosophy around personal websites",
    designSigns: "Early signs you might love craft & design",
    transferableSkills: "Highly transferable skills & intuition",
    noBadDesign: "Notes on good design & taste",
    furniture: "Objects & spaces I love",
    wordsConcepts: "Words & concepts I like",
    presence: "Presence on the internet",
  },
  es: {
    minds: "Mentes que me gusta seguir",
    friends: "Algunos de mis maravillosos amigos",
    websitePhilosophy: "Filosofía sobre sitios web personales",
    designSigns: "Primeras señales de amor por el diseño",
    transferableSkills: "Habilidades transferibles e intuición",
    noBadDesign: "Notas sobre buen diseño y gusto",
    furniture: "Objetos y espacios que amo",
    wordsConcepts: "Palabras y conceptos que me gustan",
    presence: "Presencia en internet",
  },
  fr: {
    minds: "Esprits que j\u2019aime suivre",
    friends: "Quelques-uns de mes merveilleux amis",
    websitePhilosophy: "Philosophie autour des sites personnels",
    designSigns: "Signes précoces d\u2019intérêt pour le design",
    transferableSkills: "Compétences transférables & intuition",
    noBadDesign: "Notes sur le bon design et le goût",
    furniture: "Objets et espaces que j\u2019aime",
    wordsConcepts: "Mots et concepts que j\u2019aime",
    presence: "Présence sur internet",
  },
  it: {
    minds: "Menti che amo seguire",
    friends: "Alcuni dei miei meravigliosi amici",
    websitePhilosophy: "Filosofia sui siti web personali",
    designSigns: "Primi segnali di amore per il design",
    transferableSkills: "Competenze trasferibili e intuizione",
    noBadDesign: "Note sul buon design e sul gusto",
    furniture: "Oggetti e spazi che amo",
    wordsConcepts: "Parole e concetti che amo",
    presence: "Presenza su internet",
  },
  ja: {
    minds: "追いかけるのが好きな知性",
    friends: "素晴らしい友人たち",
    websitePhilosophy: "個人サイトについての哲学",
    designSigns: "ものづくり・デザイン好きの初期サイン",
    transferableSkills: "応用力の高いスキルと直感",
    noBadDesign: "良いデザインと美意識についてのメモ",
    furniture: "お気に入りのモノと空間",
    wordsConcepts: "好きな言葉とコンセプト",
    presence: "インターネット上の拠点",
  },
};

function withScaffoldSections(
  base: LocalizedPersonalCopy,
  lang: StudioLangId
): LocalizedPersonalCopy {
  const t = SCAFFOLD_HEADINGS_BY_LANG[lang] ?? SCAFFOLD_HEADINGS_BY_LANG.en;
  const mindsBlock: PersonalSectionBlock = {
    headingId: "minds-i-like-to-follow",
    heading: t.minds,
    paragraphs: [
      [
        {
          type: "text",
          value:
            "Coming soon — researchers, founders, writers, and builders worth learning from.",
        },
      ],
    ],
  };

  const trailingBlocks: PersonalSectionBlock[] = [
    {
      headingId: "friends",
      heading: t.friends,
      editedAt: "2026-12-29",
      paragraphs: [
        [
          {
            type: "text",
            value:
              "2-column directory scaffold with personal site, X, and LinkedIn slots. Send names & links whenever you\u2019re ready to populate.",
          },
        ],
      ],
      friends: [
        { name: "Friend slot 01", site: "#friends", x: "#friends", linkedin: "#friends", isPlaceholder: true },
        { name: "Friend slot 02", site: "#friends", linkedin: "#friends", isPlaceholder: true },
        { name: "Friend slot 03", x: "#friends", linkedin: "#friends", isPlaceholder: true },
        { name: "Friend slot 04", site: "#friends", isPlaceholder: true },
      ],
    },
    {
      headingId: "website-philosophy",
      heading: t.websitePhilosophy,
      paragraphs: [],
      postCard: {
        author: "Saved Quote Placeholder",
        handle: "@handle",
        initial: "✦",
        text: "Frosted post card scaffold ready for a saved quote or tweet about why personal websites still matter.",
      },
    },
    {
      headingId: "design-signs",
      heading: t.designSigns,
      paragraphs: [
        [{ type: "text", value: "Brain dump & visual artifact coming soon." }],
      ],
      zoomFigure: {
        label: "Zoomable photo / artifact figure slot",
        caption: "Click-to-zoom image figure layout ready for childhood artifacts, sketches, or screenshots.",
      },
    },
    {
      headingId: "transferable-skills",
      heading: t.transferableSkills,
      paragraphs: [[{ type: "text", value: "Coming soon." }]],
    },
    {
      headingId: "no-bad-design",
      heading: t.noBadDesign,
      paragraphs: [],
      postCard: {
        author: "Shuv",
        handle: "@subh792465",
        initial: "S",
        text: "Design thought card scaffold — send a note, screenshot, or post you want highlighted here.",
        href: "https://x.com/subh792465",
      },
    },
    {
      headingId: "furniture",
      heading: t.furniture,
      paragraphs: [[{ type: "text", value: "Coming soon." }]],
    },
    {
      headingId: "words-concepts",
      heading: t.wordsConcepts,
      editedAt: "2026-12-29",
      paragraphs: [],
      wordsGlossary: [
        {
          term: "agency",
          pos: "noun (placeholder starter)",
          definition:
            "The quiet conviction that constraints are negotiable until proven otherwise — replace or expand this glossary with your own favorite words.",
          href: "https://en.wiktionary.org/wiki/agency",
        },
        {
          term: "comprehension",
          pos: "noun (placeholder starter)",
          definition:
            "Understanding how the innards of what you ship actually work before trusting the abstraction.",
          href: "https://en.wiktionary.org/wiki/comprehension",
        },
        {
          term: "serendipity",
          pos: "noun (placeholder starter)",
          definition:
            "Finding something valuable you weren\u2019t explicitly optimizing for while building out of curiosity.",
          href: "https://en.wiktionary.org/wiki/serendipity",
        },
      ],
    },
    {
      headingId: "presence-on-the-internet",
      heading: t.presence,
      paragraphs: [],
      presenceLinks: [
        {
          label: "LinkedIn",
          handle: "suvendu-kumar",
          href: "https://www.linkedin.com/in/suvendu-kumar",
        },
        {
          label: "X",
          handle: "@subh792465",
          href: "https://x.com/subh792465",
        },
        {
          label: "GitHub",
          handle: "suvendu-2006",
          href: "https://github.com/suvendu-2006",
        },
      ],
    },
  ];

  const outSections: PersonalSectionBlock[] = [];
  for (const s of base.sections) {
    if (s.headingId === "best-compliment-you-can-give-someone") {
      outSections.push(mindsBlock);
    }
    outSections.push(s);
  }
  outSections.push(...trailingBlocks);

  return {
    ...base,
    sections: outSections,
  };
}

export const personalLifeByLang: Record<StudioLangId, LocalizedPersonalCopy> = {
  en: withScaffoldSections(BASE_PERSONAL_LIFE_BY_LANG.en, "en"),
  es: withScaffoldSections(BASE_PERSONAL_LIFE_BY_LANG.es, "es"),
  fr: withScaffoldSections(BASE_PERSONAL_LIFE_BY_LANG.fr, "fr"),
  it: withScaffoldSections(BASE_PERSONAL_LIFE_BY_LANG.it, "it"),
  ja: withScaffoldSections(BASE_PERSONAL_LIFE_BY_LANG.ja, "ja"),
};

export const personalLife = personalLifeByLang.en;
