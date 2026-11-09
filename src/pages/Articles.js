import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import "./Articles.css";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";
const PER_PAGE = 10;

export default function Articles() {
  const [categoryId, setCategoryId] = useState("");
  const [tagId, setTagId] = useState("");

  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/categories?per_page=100`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API}/tags?per_page=100`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([cats, tgs]) => {
        setCategories(Array.isArray(cats) ? cats : []);
        setTags(Array.isArray(tgs) ? tgs : []);
      })
      .catch((err) => console.error("Filter options load failed:", err));
  }, []);

  useEffect(() => {
    setPage(1);
  }, [categoryId, tagId]);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set("per_page", PER_PAGE);
    params.set("page", page);
    params.set("_embed", "true");
    if (categoryId) params.set("categories", categoryId);
    if (tagId) params.set("tags", tagId);

    fetch(`${API}/posts?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setTotalPages(parseInt(res.headers.get("X-WP-TotalPages") || "1", 10));
        return res.json();
      })
      .then(setPosts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [categoryId, tagId, page]);

  const clearFilters = () => {
    setCategoryId("");
    setTagId("");
  };

  const activeCategory = categories.find((c) => String(c.id) === categoryId);
  const activeTag = tags.find((t) => String(t.id) === tagId);

  return (
    <div className="articles-page">
      <div className="articles-container">
        {/* HEADER */}
        <header className="articles-header">
          <div className="kicker">Astropersonality</div>
          <h1>The Blog</h1>
          <p>Essays on astrology, cognition, and the structure of personality.</p>
        </header>

        {/* FILTER TOOLBAR */}
        <div className="articles-toolbar">
          <div>
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              className="form-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tag-filter">Tag</label>
            <TagCombobox tags={tags} value={tagId} onChange={setTagId} />
          </div>

          <div style={{ display: "flex", alignItems: "flex-end" }}>
            {(categoryId || tagId) && (
              <button
                type="button"
                className="btn btn-outline-secondary w-100"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* ACTIVE FILTER CHIPS */}
        {(activeCategory || activeTag) && (
          <div className="articles-chips">
            <span className="label">Filtering by:</span>
            {activeCategory && (
              <span className="chip">{activeCategory.name}</span>
            )}
            {activeTag && <span className="chip">#{activeTag.name}</span>}
          </div>
        )}

        {/* RESULTS */}
        {loading ? (
          <div className="articles-state">Loading posts…</div>
        ) : error ? (
          <div className="articles-state error">Error: {error}</div>
        ) : posts.length === 0 ? (
          <div className="articles-state">No posts match these filters.</div>
        ) : (
          <div className="articles-grid">
            {posts.map((post, index) => {
              const terms = (post._embedded?.["wp:term"] || []).flat();
              const postCategories = terms.filter(
                (t) => t.taxonomy === "category"
              );
              const postTags = terms.filter((t) => t.taxonomy === "post_tag");
              const isFeatured = index === 0 && page === 1;

              return (
                <article
                  key={post.id}
                  className={`article-card${isFeatured ? " featured" : ""}`}
                >
                  <div className="article-card-inner">
                    <div className="meta">
                      <span>
                        {new Date(post.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                      {postCategories.length > 0 && (
                        <>
                          <span className="dot">·</span>
                          <span>{postCategories[0].name}</span>
                        </>
                      )}
                    </div>

                    <h2>
                      <Link
                        to={`/articles/${post.id}`}
                        dangerouslySetInnerHTML={{
                          __html: post.title.rendered,
                        }}
                      />
                    </h2>

                    <div
                      className="excerpt"
                      dangerouslySetInnerHTML={{
                        __html: post.excerpt.rendered,
                      }}
                    />

                    <div className="taxonomies">
                      {postCategories.map((c) => (
                        <span key={c.id} className="tag-badge tag-category">
                          {c.name}
                        </span>
                      ))}
                      {postTags.map((t) => (
                        <span key={t.id} className="tag-badge tag-tag">
                          #{t.name}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={`/articles/${post.id}`}
                      className="read-more"
                    >
                      Read more <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <nav className="articles-pagination">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Previous
            </button>
            <span className="page-info">
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}

function TagCombobox({ tags, value, onChange, placeholder = "Search..." }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedTag = tags.find((t) => String(t.id) === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((t) => t.name.toLowerCase().includes(q));
  }, [tags, query]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const commit = (tag) => {
    onChange(String(tag.id));
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
  };

  const clear = (e) => {
    e.stopPropagation();
    onChange("");
    setQuery("");
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[highlight]) commit(filtered[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="position-relative">
      <div
        className="form-select d-flex align-items-center"
        style={{ cursor: "text" }}
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
      >
        {selectedTag && !open ? (
          <>
            <span className="badge bg-secondary me-2">#{selectedTag.name}</span>
            <button
              type="button"
              className="btn-close ms-auto"
              aria-label="Clear"
              onClick={clear}
            />
          </>
        ) : (
          <input
            ref={inputRef}
            type="text"
            className="border-0 flex-grow-1 bg-transparent"
            style={{ outline: "none" }}
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setHighlight(0);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
        )}
      </div>

      {open && (
        <ul
          className="list-group position-absolute w-100 shadow-sm"
          style={{ zIndex: 1000, maxHeight: 260, overflowY: "auto" }}
        >
          <li
            className="list-group-item list-group-item-action text-muted"
            style={{ cursor: "pointer" }}
            onClick={() => {
              onChange("");
              setOpen(false);
              setQuery("");
            }}
          >
            All tags
          </li>
          {filtered.length === 0 ? (
            <li className="list-group-item text-muted small">No tags match</li>
          ) : (
            filtered.map((t, i) => (
              <li
                key={t.id}
                className={`list-group-item list-group-item-action ${
                  i === highlight ? "active" : ""
                }`}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHighlight(i)}
                onClick={() => commit(t)}
              >
                #{t.name} <span className="text-muted small">({t.count})</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}