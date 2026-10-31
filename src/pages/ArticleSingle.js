import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function ArticleSingle() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${API}/posts/${id}?_embed`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setArticle(data);

        // Related posts: fetch posts sharing the same tags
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
      .then((posts) => setRelated(posts))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading article…</p>;
  if (error) return <p>Error: {error}</p>;
  if (!article) return <p>Article not found.</p>;

  const terms = (article._embedded?.["wp:term"] || []).flat();
  const categories = terms.filter((t) => t.taxonomy === "category");
  const tags = terms.filter((t) => t.taxonomy === "post_tag");
  const elements = terms.filter((t) => t.taxonomy === "element");
  const modalities = terms.filter((t) => t.taxonomy === "modality");

  return (
    <div className="container py-5">
      <Link to="/posts">&larr; Back to all articles</Link>

      <h1
        className="display-4 mt-3"
        dangerouslySetInnerHTML={{ __html: article.title.rendered }}
      />

      <p className="text-muted">
        {new Date(article.date).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </p>

      {/* Categories (structural layer) */}
      {categories.length > 0 && (
        <div className="mb-2">
          {categories.map((c) => (
            <span key={c.id} className="badge bg-primary me-1">
              {c.name}
            </span>
          ))}
        </div>
      )}

      {/* Elements + Modalities (shared taxonomy) */}
      {(elements.length > 0 || modalities.length > 0) && (
        <div className="mb-2">
          {elements.map((t) => (
            <Link
              key={t.id}
              to={`/elements/${t.slug}`}
              className="badge bg-success me-1 text-decoration-none"
            >
              {t.name}
            </Link>
          ))}
          {modalities.map((t) => (
            <span key={t.id} className="badge bg-warning text-dark me-1">
              {t.name}
            </span>
          ))}
        </div>
      )}

      {/* Tags (concept layer) */}
      {tags.length > 0 && (
        <div className="mb-4">
          {tags.map((t) => (
            <span key={t.id} className="badge bg-light text-dark border me-1">
              #{t.name}
            </span>
          ))}
        </div>
      )}

      <hr />

      <div
        className="article-content"
        dangerouslySetInnerHTML={{ __html: article.content.rendered }}
      />

      <hr className="my-5" />
      <h3>Related articles</h3>
      {related.length === 0 ? (
        <p className="text-muted">No related articles yet.</p>
      ) : (
        <ul>
          {related.map((p) => (
            <li key={p.id}>
              <Link to={`/articles/${p.id}`}>
                <span dangerouslySetInnerHTML={{ __html: p.title.rendered }} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}