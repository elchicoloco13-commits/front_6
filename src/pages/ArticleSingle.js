import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import "./ArticleSingle.css";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function ArticleSingle() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`${API}/posts/${id}?_embed`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setArticle(data);

        const tags = (data._embedded?.["wp:term"] || [])
          .flat()
          .filter((t) => t.taxonomy === "post_tag")
          .map((t) => t.id);

        if (tags.length === 0) return [];

        return fetch(
          `${API}/posts?tags=${tags.join(",")}&exclude=${data.id}&per_page=5&_embed`
        )
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []);
      })
      .then((posts) => setRelated(Array.isArray(posts) ? posts : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="article-single-page">
        <div className="article-single-container">
          <div className="article-single-state">Loading article…</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="article-single-page">
        <div className="article-single-container">
          <div className="article-single-state error">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="article-single-page">
        <div className="article-single-container">
          <div className="article-single-state">Article not found.</div>
        </div>
      </div>
    );
  }

  const terms = (article._embedded?.["wp:term"] || []).flat();
  const categories = terms.filter((t) => t.taxonomy === "category");
  const tags = terms.filter((t) => t.taxonomy === "post_tag");

  return (
    <div className="article-single-page">
      <div className="article-single-container">
        <Link to="/posts" className="article-single-back">
          ← Back to all articles
        </Link>

        <header className="article-single-header">
          {categories.length > 0 && (
            <div className="kicker">{categories[0].name}</div>
          )}

          <h1 dangerouslySetInnerHTML={{ __html: article.title.rendered }} />

          <div className="meta">
            <span>
              {new Date(article.date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            {categories.length > 0 && (
              <>
                <span className="dot">·</span>
                <span>{categories.map((c) => c.name).join(", ")}</span>
              </>
            )}
          </div>
        </header>

        <div
          className="article-single-content"
          dangerouslySetInnerHTML={{ __html: article.content.rendered }}
        />

        {(categories.length > 0 || tags.length > 0) && (
          <div className="article-single-taxonomies">
            {categories.map((c) => (
              <span key={c.id} className="tag-badge tag-category">
                {c.name}
              </span>
            ))}
            {tags.map((t) => (
              <span key={t.id} className="tag-badge tag-tag">
                #{t.name}
              </span>
            ))}
          </div>
        )}

        <section className="article-single-related">
          <h3>Related articles</h3>
          {related.length === 0 ? (
            <p style={{ color: "var(--ink-muted)", fontStyle: "italic" }}>
              No related articles yet.
            </p>
          ) : (
            <ul>
              {related.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/articles/${p.id}`}
                    dangerouslySetInnerHTML={{ __html: p.title.rendered }}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}