
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // Check login status
  const [auth, setAuth] = useState(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("wp-auth")
      );
      return saved?.token ? saved : null;
    } catch {
      return null;
    }
  });

  const close = () => setOpen(false);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("wp-auth");
    setAuth(null);
    close();
    navigate("/");
  };

  return (
    <nav className="navbar-astro">
      <div className="navbar-astro-inner">

        <Link
          to="/"
          className="navbar-astro-brand"
          onClick={close}
        >
          <img
            src="/tblazevic/astropersonality-logo.png"
            alt="Astropersonality"
          />
        </Link>

        <button
          className="navbar-astro-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {open ? (
              <path d="M6 6 L18 18 M18 6 L6 18" />
            ) : (
              <path d="M3 6 H21 M3 12 H21 M3 18 H21" />
            )}
          </svg>
        </button>

        <ul className={`navbar-astro-links ${open ? "open" : ""}`}>

          <li>
            <NavLink to="/posts" onClick={close}>
              Blog
            </NavLink>
          </li>

          <li>
            <NavLink to="/placements" onClick={close}>
              Placements
            </NavLink>
          </li>

          <li>
            <NavLink to="/charts" onClick={close}>
              Chart Studio
            </NavLink>
          </li>

          <li>
            <NavLink to="/elements/fire" onClick={close}>
              Elements
            </NavLink>
          </li>

          <li>
            <NavLink to="/about" onClick={close}>
              About
            </NavLink>
          </li>

          {/* Authentication */}

          {auth ? (
            <>
              <li>
                <span>
                  Hi, {auth.user?.name || "User"}
                </span>
              </li>

              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    font: "inherit",
                    padding: "0.5rem"
                  }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink to="/register" onClick={close}>
                  Register
                </NavLink>
              </li>

              <li>
                <NavLink to="/login" onClick={close}>
                  Login
                </NavLink>
              </li>
            </>
          )}

        </ul>

        <ThemeToggle />
      </div>
    </nav>
  );
}
