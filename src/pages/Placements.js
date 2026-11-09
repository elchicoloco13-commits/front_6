import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";
const PER_PAGE = 12;

export default function Placements() {
  const [placements, setPlacements] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${API}/zodiac_placement?per_page=${PER_PAGE}&page=${page}&_embed`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const total = parseInt(res.headers.get("X-WP-TotalPages") || "1", 10);
        setTotalPages(total);
        return res.json();
      })
      .then((data) => setPlacements(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <p>Loading placements…</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="container py-5">
      <h1 className="display-4 text-center mb-4">Zodiac Placements</h1>

      <div className="row">
        {placements.map((p) => {
          const terms = (p._embedded?.["wp:term"] || []).flat();
          const elements = terms.filter((t) => t.taxonomy === "element");
          const modalities = terms.filter((t) => t.taxonomy === "modality");
          const purity = terms.find((t) => t.taxonomy === "purity");

          return (
            <div className="col-md-4 mb-4" key={p.id}>
              <Link to={`/placements/${p.id}`} className="text-decoration-none">
                <div className="card h-100">
                  <div className="card-body">
                    <h2
                      className="card-title h4"
                      dangerouslySetInnerHTML={{ __html: p.title.rendered }}
                    />
                    {purity && (
                      <p className="text-muted small mb-1">{purity.name}</p>
                    )}
                    <p className="small">
                      {elements.map((t) => (
                        <span key={t.id} className="badge bg-success me-1">
                          {t.name}
                        </span>
                      ))}
                      {modalities.map((t) => (
                        <span key={t.id} className="badge bg-warning text-dark me-1">
                          {t.name}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <nav className="d-flex justify-content-center align-items-center gap-3 mt-4">
        <button
          className="btn btn-outline-primary"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          ← Previous
        </button>
        <span>
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>
        <button
          className="btn btn-outline-primary"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next →
        </button>
      </nav>
    </div>
  );
}