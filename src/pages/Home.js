import Hero from "../components/Hero";

export default function Home() {
  return (
    <>
      <Hero />
      <div className="container py-5">
        <p className="text-center text-muted fst-italic">
          Featured content goes here next class.
        </p>
      </div>
    </>
  );
}