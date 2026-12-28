import { Hero } from "@/components/home/Hero";
import { getDefaultContent } from "@/lib/content";

export default function Home() {
  const content = getDefaultContent();
  return <Hero title={content["hero.title"]} slides={content["hero.slides"]} />;
}
