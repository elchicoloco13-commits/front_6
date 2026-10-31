import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function Placements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/zodiac_placement?per_page=100`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setPlacements(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading placements…</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="container">
      <h1 className="display-4 text-center py-5">Zodiac Placements</h1>
      <div className="row">
        {placements.map((p) => (
          <div className="col-md-4 mb-4" key={p.id}>
            <Link to={`/placements/${p.id}`} className="text-decoration-none">
              <div className="card h-100">
                <div className="card-body">
                  <h2 className="card-title h4">
                    {p.title.rendered}
                  </h2>
                  <p className="card-text text-muted small">
                    {p.acf?.symbol || "—"} &nbsp;
                    {p.acf?.placement_type
                      ? p.acf.placement_type.label ||
                        p.acf.placement_type
                      : "—"}
                  </p>
                  {/* Element and modality taxonomies — the projections */}
                  {p._embedded?.["wp:term"] && (
                    <p className="small">
                      {p._embedded["wp:term"]
                        .flat()
                        .filter((t) => t.taxonomy === "element" || t.taxonomy === "modality")
                        .map((t) => (
                          <span key={t.id} className="badge bg-secondary me-1">
                            {t.name}
                          </span>
                        ))}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}