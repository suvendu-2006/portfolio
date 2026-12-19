import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { ProofStrip } from "@/components/proof-strip";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";
import { GithubActivity } from "@/components/github-activity";
import { LandsatSpeller } from "@/components/landsat-speller";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { site } from "@/data/content";

interface PageProps {
  params: { slug: string };
  searchParams: { v?: string | string[] };
}

function cleanSlug(raw: string): string {
  try {
    return decodeURIComponent(raw)
      .replace(/[^a-zA-Z0-9 ]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 16) || "SHUV";
  } catch {
    return "SHUV";
  }
}

function parseVariants(raw?: string | string[]): Record<number, number> {
  const str = Array.isArray(raw) ? raw[0] : raw;
  if (!str) return {};
  const out: Record<number, number> = {};
  str.split("-").forEach((part, idx) => {
    const n = parseInt(part, 10);
    if (Number.isFinite(n) && n >= 0 && n < 100) out[idx] = n;
  });
  return out;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const name = cleanSlug(params.slug);
  const vRaw = Array.isArray(searchParams.v) ? searchParams.v[0] : searchParams.v;
  const vQuery = vRaw ? `&v=${encodeURIComponent(vRaw)}` : "";
  const ogUrl = `${site.url}/api/landsat-og?name=${encodeURIComponent(name)}${vQuery}`;
  const title = `${name.toUpperCase()} spelled in Earth imagery`;
  const description = `See "${name.toUpperCase()}" composed from real NASA/USGS Landsat satellite photography on Suvendu Kumar's portfolio.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${site.url}/name/${encodeURIComponent(name)}`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default function SharedNamePage({ params, searchParams }: PageProps) {
  const name = cleanSlug(params.slug);
  const variants = parseVariants(searchParams.v);

  return (
    <>
      <main id="main">
        <Hero />
        <ProofStrip />
        <Projects />
        <Skills />
        <GithubActivity />
        <LandsatSpeller initialName={name} initialVariants={variants} autoScroll />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
