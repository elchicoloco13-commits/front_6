import Hero from "../components/Hero";
import TextCarousel from "../components/TextCarousel";


export default function Home() {
  return (
    <>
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