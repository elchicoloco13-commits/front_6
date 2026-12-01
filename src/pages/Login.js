
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../components/Seo";
import { WORDPRESS_REST_API, wordpressUrl } from "../services/wordpress";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Authenticate using the WordPress JWT plugin
      const res = await fetch(
        wordpressUrl("jwt-auth/v1/token", {}, WORDPRESS_REST_API),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        }
      );

      const data = await res.json().catch(() => null);

      // Display the actual WordPress error if login fails
      if (!res.ok) {
        throw new Error(data?.message || `Login failed (${res.status})`);
      }

      if (!data?.token) {
        throw new Error("Login succeeded but no JWT token was returned");
      }

      // Store JWT token and user information
      sessionStorage.setItem(
        "wp-auth",
        JSON.stringify({
          token: data.token,
          user: {
            name: data.user_display_name,
            email: data.user_email,
          },
        })
      );

      // Redirect to homepage
      navigate("/");
      window.location.reload();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Seo
        title="Sign In"
        description="Sign in to your Astropersonality account to save and explore natal charts."
        noindex
      />
      <div className="auth-card">
        <div className="auth-kicker">Astropersonality</div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to continue.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="auth-label">
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </label>

          <label className="auth-label">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="auth-footer">
          <span>Don't have an account? </span>
          <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
}
