import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer-astro">
      <div className="footer-astro-inner">
        <div className="footer-astro-brand">
          <div className="brand-name">Astropersonality</div>
          <p className="brand-tagline">
            Essays on astrology, cognition, and the structure of personality.
          </p>
        </div>

        <div className="footer-astro-col">
          <h4>Explore</h4>
          <ul>
            <li>
              <Link to="/posts">Blog</Link>
            </li>
            <li>
              <Link to="/placements">Placements</Link>
            </li>
            <li>
              <Link to="/elements/fire">Elements</Link>
            </li>
          </ul>
        </div>

        <div className="footer-astro-col">
          <h4>About</h4>
          <ul>
            <li>
              <Link to="pages/about">About the project</Link>
            </li>
            <li>
              <Link to="pages/about">The framework</Link>
            </li>
          </ul>
        </div>

        <div className="footer-astro-col">
          <h4>Contact</h4>
          <ul>
            <li>
              <a href="mailto:contact@astropersonality.com">
                contact@astropersonality.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-astro-bottom">
        <p>© {new Date().getFullYear()} Astropersonality</p>
        <div className="legal-links">
          <Link to="/pages/privacy-policy">Privacy</Link>
          <Link to="/pages/cookie-policy">Cookies</Link>
          <Link to="/pages/terms-of-service">Terms</Link>
        </div>
      </div>
    </footer>
  );
}