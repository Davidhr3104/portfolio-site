import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Tools } from "@/components/sections/Tools";
import { HowIWork } from "@/components/sections/HowIWork";
import { Projects } from "@/components/sections/Projects";
import { HelixIntro } from "@/components/sections/HelixIntro";
import { Impact } from "@/components/sections/Impact";
import { Reviews } from "@/components/sections/Reviews";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <HelixIntro />
      <Projects />
      <About />
      <Tools />
      <HowIWork />
      <Impact />
      <Reviews />
      <Faq />
      <Contact />
    </>
  );
}
