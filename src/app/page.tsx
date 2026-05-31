import Hero from "@/components/Hero/Hero";
import Approach from "@/components/Approach/Approach";
import Projects from "@/components/Projects/Projects";
import Contact from "@/components/Contact/Contact";
import AIClone from "@/components/AIClone/AIClone";

export default function Home() {
  return (
    <main>
      <Hero />
      <Approach />
      <Projects />
      <Contact />
      <AIClone />
    </main>
  );
}
