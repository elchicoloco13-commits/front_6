import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";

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

  return (
    <div className="container py-5">
      <h1 className="display-4 mb-4">Blog</h1>

      <div className="row g-3 mb-4 align-items-end">
        <div className="col-md-4">
          <label className="form-label small text-muted">Category</label>
          <select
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

        <div className="col-md-4">
          <label className="form-label small text-muted">Tag</label>
          <TagCombobox tags={tags} value={tagId} onChange={setTagId} />
        </div>

        <div className="col-md-4">
          {(categoryId || tagId) && (
            <button className="btn btn-outline-secondary" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {(categoryId || tagId) && (
        <div className="mb-3">
          <small className="text-muted me-2">Filtering by:</small>
          {categoryId && (
            <span className="badge bg-primary me-1">
              {categories.find((c) => String(c.id) === categoryId)?.name}
            </span>
          )}
          {tagId && (
            <span className="badge bg-secondary me-1">
              #{tags.find((t) => String(t.id) === tagId)?.name}
            </span>
          )}
        </div>
      )}

      {loading ? (
        <p>Loading posts…</p>
      ) : error ? (
        <p className="text-danger">Error: {error}</p>
      ) : posts.length === 0 ? (
        <p className="text-muted">No posts match these filters.</p>
      ) : (
        <div className="row">
          {posts.map((post) => {
            const terms = (post._embedded?.["wp:term"] || []).flat();
            const postCategories = terms.filter((t) => t.taxonomy === "category");
            const postTags = terms.filter((t) => t.taxonomy === "post_tag");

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
                      className="card-text small text-muted mb-2"
                      dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                    />
                    <div>
                      {postCategories.map((c) => (
                        <span key={c.id} className="badge bg-primary me-1">
                          {c.name}
                        </span>
                      ))}
                      {postTags.map((t) => (
                        <span
                          key={t.id}
                          className="badge bg-light text-dark border me-1"
                        >
                          #{t.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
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
      )}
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