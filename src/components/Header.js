
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Header() {
  const navigate = useNavigate();

  // Check whether a JWT token is stored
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

  // Logout function
  const handleLogout = () => {
    sessionStorage.removeItem("wp-auth");
    setAuth(null);
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="navbar navbar-expand-md">
      <div className="container">
        <Link className="navbar-brand" to="/">LOGO</Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className="collapse navbar-collapse justify-content-end"
          id="navbarNav"
        >
          <ul className="navbar-nav align-items-md-center">

            <li className="nav-item">
              <Link className="nav-link" to="/works">
                Works
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/blog">
                Blog
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/contact">
                Contact
              </Link>
            </li>

            {/* Authentication links */}
            {auth ? (
              <>
                <li className="nav-item">
                  <span className="nav-link">
                    Welcome, {auth.user?.name || "User"}
                  </span>
                </li>

                <li className="nav-item">
                  <button
                    type="button"
                    className="nav-link btn btn-link"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">
                    Register
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
              </>
            )}

          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Header;
