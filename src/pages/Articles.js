import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function Articles() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/posts?author=3&per_page=100&_embed`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setPosts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading posts…</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="container py-5">
      <h1 className="display-4">Blog</h1>
      <p className="lead text-muted">
        {posts.length} post{posts.length !== 1 ? "s" : ""}
      </p>

      <div className="row mt-4">
        {posts.map((post) => {
          const terms = (post._embedded?.["wp:term"] || []).flat();
          const categories = terms.filter((t) => t.taxonomy === "category");
          const tags = terms.filter((t) => t.taxonomy === "post_tag");
          const elements = terms.filter((t) => t.taxonomy === "element");
          const modalities = terms.filter((t) => t.taxonomy === "modality");

          return (
            <div className="col-md-6 mb-4" key={post.id}>
              <div className="card h-100">
                <div className="card-body">
                  <Link to={`/articles/${post.id}`} className="text-decoration-none">
                    <h2
                      className="card-title h4"
                      dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                    />
                  </Link>
                  <div
                    className="card-text small text-muted"
                    dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                  />

                  {/* Categories (structural layer) */}
                  {categories.length > 0 && (
                    <div className="mt-2">
                      {categories.map((c) => (
                        <span key={c.id} className="badge bg-primary me-1">
                          {c.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Elements + Modalities (the shared taxonomies) */}
                  {(elements.length > 0 || modalities.length > 0) && (
                    <div className="mt-2">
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

                  {/* Tags (concepts / connections) */}
                  {tags.length > 0 && (
                    <div className="mt-2">
                      {tags.map((t) => (
                        <span key={t.id} className="badge bg-light text-dark border me-1">
                          #{t.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}