import { Hero } from "@/components/hero";
import { ProofStrip } from "@/components/proof-strip";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";
import { GithubActivity } from "@/components/github-activity";
import { LandsatSpeller } from "@/components/landsat-speller";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { ConstellationWall } from "@/components/constellation-wall";
import { Footer } from "@/components/footer";
import { SectionRail } from "@/components/section-rail";

export default function Page() {
  return (
    <>
      <SectionRail />
      <main id="main">
        <Hero />
        <ProofStrip />
        <Projects />
        <Skills />
        <GithubActivity />
        <LandsatSpeller />
        <About />
        <Contact />
        <ConstellationWall />
      </main>
      <Footer />
    </>
  );
}
