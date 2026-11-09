import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";
const PER_PAGE = 6;

export default function ElementArchive() {
  const { slug } = useParams();

  const [elementId, setElementId] = useState(null);
  const [error, setError] = useState(null);

  const [placements, setPlacements] = useState([]);
  const [placementPage, setPlacementPage] = useState(1);
  const [placementTotalPages, setPlacementTotalPages] = useState(1);

  const [posts, setPosts] = useState([]);
  const [postPage, setPostPage] = useState(1);
  const [postTotalPages, setPostTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);

  // Step 1 — resolve the element slug to its ID
  useEffect(() => {
    setLoading(true);
    setError(null);
    setPlacements([]);
    setPosts([]);
    setPlacementPage(1);
    setPostPage(1);

    fetch(`${API}/element?slug=${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Element fetch failed: ${res.status}`);
        return res.json();
      })
      .then((terms) => {
        if (!terms.length) throw new Error(`No element with slug "${slug}"`);
        setElementId(terms[0].id);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [slug]);

  // Step 2 — fetch placements for current placement page
  useEffect(() => {
    if (!elementId) return;
    fetch(
      `${API}/zodiac_placement?element=${elementId}&per_page=${PER_PAGE}&page=${placementPage}&_embed`
    )
      .then((res) => {
        if (!res.ok) throw new Error(`Placements: ${res.status}`);
        setPlacementTotalPages(
          parseInt(res.headers.get("X-WP-TotalPages") || "1", 10)
        );
        return res.json();
      })
      .then(setPlacements)
      .catch((err) => setError(err.message));
  }, [elementId, placementPage]);

  // Step 3 — fetch posts for current post page
  useEffect(() => {
    if (!elementId) return;
    fetch(
      `${API}/posts?element=${elementId}&per_page=${PER_PAGE}&page=${postPage}&_embed`
    )
      .then((res) => {
        if (!res.ok) throw new Error(`Posts: ${res.status}`);
        setPostTotalPages(
          parseInt(res.headers.get("X-WP-TotalPages") || "1", 10)
        );
        return res.json();
      })
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [elementId, postPage]);

  if (error) return <p className="container py-5">Error: {error}</p>;
  if (loading && !elementId) return <p className="container py-5">Loading…</p>;

  return (
    <div className="container py-5">
      <h1 className="display-4 text-capitalize">{slug}</h1>
      <p className="lead text-muted">
        Everything in the <strong>{slug}</strong> element — across both post types.
      </p>

      <div className="row mt-5">
        {/* Placements column */}
        <div className="col-md-6">
          <h2 className="h3">Zodiac Placements</h2>
          {placements.length === 0 ? (
            <p className="text-muted">No placements in this element.</p>
          ) : (
            <ul className="list-group mb-3">
              {placements.map((p) => (
                <li key={p.id} className="list-group-item">
                  <Link to={`/placements/${p.id}`}>
                    <span dangerouslySetInnerHTML={{ __html: p.title.rendered }} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            page={placementPage}
            totalPages={placementTotalPages}
            onChange={setPlacementPage}
          />
        </div>

        {/* Posts column */}
        <div className="col-md-6">
          <h2 className="h3">Blog Posts</h2>
          {posts.length === 0 ? (
            <p className="text-muted">No posts in this element.</p>
          ) : (
            <ul className="list-group mb-3">
              {posts.map((p) => (
                <li key={p.id} className="list-group-item">
                  <Link to={`/articles/${p.id}`}>
                    <span dangerouslySetInnerHTML={{ __html: p.title.rendered }} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pagination
            page={postPage}
            totalPages={postTotalPages}
            onChange={setPostPage}
          />
        </div>
      </div>
    </div>
  );
}

// Small reusable pagination control
function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="d-flex align-items-center gap-2">
      <button
        className="btn btn-sm btn-outline-primary"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ←
      </button>
      <span className="small">
        Page {page} / {totalPages}
      </span>
      <button
        className="btn btn-sm btn-outline-primary"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        →
      </button>
    </nav>
  );
}