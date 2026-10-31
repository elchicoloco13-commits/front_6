import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function ElementArchive() {
  const { slug } = useParams(); // e.g. "fire", "water"
  const [placements, setPlacements] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);

    // 1. Find the element term by slug (to get its ID)
    fetch(`${API}/element?slug=${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Element not found: ${res.status}`);
        return res.json();
      })
      .then((terms) => {
        if (!terms.length) throw new Error(`No element with slug "${slug}"`);
        const elementId = terms[0].id;

        // 2. Fetch both fibers in parallel — the SAME projection
        return Promise.all([
          fetch(`${API}/zodiac_placement?element=${elementId}&per_page=100&_embed`).then((r) =>
            r.ok ? r.json() : []
          ),
          fetch(`${API}/posts?element=${elementId}&per_page=100&_embed`).then((r) =>
            r.ok ? r.json() : []
          ),
        ]);
      })
      .then(([placementData, postData]) => {
        setPlacements(placementData);
        setPosts(postData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p>Loading {slug}…</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="container py-5">
      <h1 className="display-4 text-capitalize">{slug}</h1>
      <p className="lead text-muted">
        Everything in the <strong>{slug}</strong> element — across{" "}
        <em>both</em> post types.
      </p>

      <div className="row mt-5">
        {/* LEFT: the placements (fiber 1) */}
        <div className="col-md-6">
          <h2 className="h3">Zodiac Placements</h2>
          <p className="text-muted small">
            {placements.length} placement{placements.length !== 1 ? "s" : ""}
          </p>
          {placements.length === 0 ? (
            <p className="text-muted">No placements in this element yet.</p>
          ) : (
            <ul className="list-group">
              {placements.map((p) => (
                <li key={p.id} className="list-group-item">
                  <Link to={`/placements/${p.id}`}>
                    {p.acf?.symbol && <span className="me-2">{p.acf.symbol}</span>}
                    <span dangerouslySetInnerHTML={{ __html: p.title.rendered }} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* RIGHT: the posts (fiber 2) */}
        <div className="col-md-6">
          <h2 className="h3">Blog Posts</h2>
          <p className="text-muted small">
            {posts.length} post{posts.length !== 1 ? "s" : ""}
          </p>
          {posts.length === 0 ? (
            <p className="text-muted">No posts in this element yet.</p>
          ) : (
            <ul className="list-group">
              {posts.map((p) => (
                <li key={p.id} className="list-group-item">
                  <Link to={`/posts/${p.id}`}>
                    <span dangerouslySetInnerHTML={{ __html: p.title.rendered }} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <hr className="my-5" />
      <p className="text-muted small">
        <strong>Why this page matters:</strong> the same taxonomy (<code>element</code>)
        projects onto two different post types. That's the fiber bundle — one base space,
        two fibers.
      </p>
    </div>
  );
}