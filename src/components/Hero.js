import { Link } from "react-router-dom";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero-astro">
      <div className="hero-astro-rays" aria-hidden="true" />
      <div className="hero-astro-inner">
        <img
          src="/tblazevic/astropersonality-logo.png"
          alt="Astropersonality logo"
          className="hero-astro-logo"
        />

        <div className="hero-astro-kicker">Astropersonality · Est. 2026</div>

        <h1 className="hero-astro-title">
          The structure of personality <br />
          is written in the <em>sky</em>.
        </h1>

        <p className="hero-astro-subtitle">
          Essays on astrology, cognition, and the triad that runs through
          everything.
        </p>

        <div className="hero-astro-ctas">
          <Link to="/posts" className="hero-astro-btn primary">
            Read the blog →
          </Link>
          <Link to="/placements" className="hero-astro-btn secondary">
            Explore placements
          </Link>
        </div>
      </div>
    </section>
  );
}