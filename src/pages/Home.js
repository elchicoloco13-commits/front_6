import Hero from "../components/Hero";
import Seo from "../components/Seo";
import TextCarousel from "../components/TextCarousel";


export default function Home() {
  return (
    <>
      <Seo
        title="Astropersonality | Astrology Meets Psychology"
        titleTemplate="%s"
      />
      <Hero />
      <TextCarousel />
      <div className="container py-5">
        <p className="text-center text-muted fst-italic">
          Featured content goes here next class.
        </p>
      </div>
    </>
  );
}