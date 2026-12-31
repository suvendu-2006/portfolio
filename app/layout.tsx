import dynamic from "next/dynamic";
import type { Metadata, Viewport } from "next";
import {
  Almendra,
  Bricolage_Grotesque,
  Cardo,
  Caveat,
  Cinzel,
  Cinzel_Decorative,
  Cormorant_Garamond,
  Cormorant_Unicase,
  DM_Sans,
  EB_Garamond,
  Forum,
  IM_Fell_English,
  Inter,
  Lato,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
  Spectral,
  Texturina,
  Uncial_Antiqua,
  UnifrakturMaguntia,
} from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Preloader } from "@/components/preloader";
import { Nav } from "@/components/nav";
import { StudioShell } from "@/components/studio-shell";
import { site, socials } from "@/data/content";

const Terminal = dynamic(
  () => import("@/components/terminal").then((m) => m.Terminal),
  { ssr: false }
);
const CommandPalette = dynamic(
  () => import("@/components/command-palette").then((m) => m.CommandPalette),
  { ssr: false }
);
const Snowfall = dynamic(
  () => import("@/components/snowfall").then((m) => m.Snowfall),
  { ssr: false }
);
const NewYearCelebration = dynamic(
  () => import("@/components/new-year-celebration").then((m) => m.NewYearCelebration),
  { ssr: false }
);

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
  preload: false,
});

const journal = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-journal",
  display: "swap",
  preload: false,
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
  preload: false,
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
  preload: false,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
  preload: false,
});

const spectral = Spectral({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-spectral",
  display: "swap",
  preload: false,
});

/* Ancient & Classical Foundry Fonts (lazy-loaded on demand) */
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
});

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cinzel-dec",
  display: "swap",
  preload: false,
});

const uncialAntiqua = Uncial_Antiqua({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-uncial",
  display: "swap",
  preload: false,
});

const unifraktur = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-fraktur",
  display: "swap",
  preload: false,
});

const imFellEnglish = IM_Fell_English({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-im-fell",
  display: "swap",
  preload: false,
});

const forum = Forum({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-forum",
  display: "swap",
  preload: false,
});

const cardo = Cardo({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-cardo",
  display: "swap",
  preload: false,
});

const texturina = Texturina({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-texturina",
  display: "swap",
  preload: false,
});

const almendra = Almendra({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-almendra",
  display: "swap",
  preload: false,
});

const cormorantUnicase = Cormorant_Unicase({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-unicase",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.short}`,
  },
  description: site.oneLiner,
  openGraph: {
    title: `${site.name} — ${site.role}`,
    description: site.oneLiner,
    url: site.url,
    siteName: `${site.short}'s portfolio`,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@subh792465",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.short,
  jobTitle: "AI/ML builder",
  description: site.oneLiner,
  address: {
    "@type": "PostalAddress",
    addressRegion: "Odisha",
    addressCountry: "IN",
  },
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: site.college,
  },
  sameAs: socials.map((s) => s.href),
  knowsAbout: ["Machine learning", "Python", "C programming", "Web development"],
};

/** Applied before first paint to avoid theme / studio backdrop flashes */
const themeInit = `try{var d=document.documentElement;if(localStorage.getItem("theme")==="light")d.dataset.theme="light";var raw=localStorage.getItem("shuv_studio_v1");var st=null;if(raw){try{st=JSON.parse(raw);}catch(_){localStorage.removeItem("shuv_studio_v1");}}var sp=new URLSearchParams(location.search);var md=sp.get("mode")==="classic"?"classic":((st&&st.mode==="studio")||sp.has("scene")||sp.get("mode")==="studio"||sp.has("space")?"studio":"classic");var sc="nastagio-ii";var savedSpace=sp.get("space")||"home";if(!sp.has("space")){try{localStorage.removeItem("shuv_studio_space_v1");}catch(_){}}d.dataset.studioMode=md;d.dataset.studioScene=sc;d.dataset.studioSpace=savedSpace;d.dataset.studioColumn="show";d.dataset.studioActive=md==="studio"?"true":"false";d.dataset.studioShader=(st&&st.shader)||"clean";if(md==="studio"){d.style.setProperty("--studio-darken-alpha",String(((st&&typeof st.darken==="number"?st.darken:0))/100));d.style.setProperty("--studio-vignette-alpha",String(((st&&typeof st.vignette==="number"?st.vignette:10))/100));}}catch(_){}`;

const consoleSig = `try{
console.log("%c S. ","background:#5fbdaa;color:#0a0a0b;font-size:26px;font-weight:800;border-radius:10px;padding:2px 14px");
console.log("%c shuv was here. found the secret layer? press ~ on the site.","color:#5fbdaa;font-size:12px;font-family:monospace");
console.log("%c let's build something — send a message via the contact form!","color:#a1a1aa;font-size:12px;font-family:monospace");
}catch(_){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${serif.variable} ${hand.variable} ${journal.variable} ${lato.variable} ${spaceGrotesk.variable} ${cormorant.variable} ${plusJakarta.variable} ${dmSans.variable} ${spectral.variable} ${cinzel.variable} ${cinzelDecorative.variable} ${uncialAntiqua.variable} ${unifraktur.variable} ${imFellEnglish.variable} ${forum.variable} ${cardo.variable} ${texturina.variable} ${almendra.variable} ${cormorantUnicase.variable}`}
    >
      <head>
        <link rel="dns-prefetch" href="https://i.scdn.co" />
        <link rel="preconnect" href="https://i.scdn.co" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script dangerouslySetInnerHTML={{ __html: consoleSig }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-bg font-body text-ink antialiased">
        <Preloader />
        <Terminal />
        <CommandPalette />
        <Snowfall />
        <NewYearCelebration />
        <Providers>
          <Nav />
          {children}
          <StudioShell />
          <div aria-hidden="true" className="grain" />
        </Providers>
      </body>
    </html>
  );
}
