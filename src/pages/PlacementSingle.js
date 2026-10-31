import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function PlacementSingle() {
  const { id } = useParams();
  const [placement, setPlacement] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    // 1. Fetch the placement
    fetch(`${API}/zodiac_placement/${id}?_embed`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setPlacement(data);
        // 2. Fetch posts that mention this placement (derived connection)
        //    Via the placement's tag slug, if it exists
        const tagSlug = data.slug; // adjust if your tag slug differs
        return fetch(`${API}/posts?tags=${tagSlug}&per_page=10`)
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []);
      })
      .then((posts) => setRelatedPosts(posts))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p>Error: {error}</p>;
  if (!placement) return <p>Not found.</p>;

  const { title, content, acf, _embedded } = placement;
  const terms = (_embedded?.["wp:term"] || []).flat();

  return (
    <div className="container py-5">
      <Link to="/placements">&larr; Back to all placements</Link>

      <h1 className="display-4 mt-3">
        {acf?.symbol && <span className="me-2">{acf.symbol}</span>}
        {title.rendered}
      </h1>

      <p className="lead text-muted">
        {acf?.placement_type?.label || acf?.placement_type || "—"}
      </p>

      <div className="mb-3">
        {terms
          .filter((t) => t.taxonomy === "element" || t.taxonomy === "modality")
          .map((t) => (
            <span key={t.id} className="badge bg-secondary me-1">
              {t.name}
            </span>
          ))}
      </div>

      <div
        className="placement-content"
        dangerouslySetInnerHTML={{ __html: content.rendered }}
      />

      <hr className="my-5" />
      <h3>Mentioned in these posts</h3>
      {relatedPosts.length === 0 ? (
        <p className="text-muted">No related posts yet.</p>
      ) : (
        <ul>
          {relatedPosts.map((p) => (
            <li key={p.id}>
              <Link to={`/posts/${p.id}`}>
                <span dangerouslySetInnerHTML={{ __html: p.title.rendered }} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}