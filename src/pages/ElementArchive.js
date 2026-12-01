import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Pagination from "../components/shared/Pagination";
import Seo from "../components/Seo";
import { wordpressUrl } from "../services/wordpress";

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

    fetch(wordpressUrl("element", { slug }))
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
      wordpressUrl("zodiac_placement", {
        element: elementId,
        per_page: PER_PAGE,
        page: placementPage,
        _embed: true,
      })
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
      wordpressUrl("posts", {
        element: elementId,
        per_page: PER_PAGE,
        page: postPage,
        _embed: true,
      })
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
      <Seo
        title={`${slug.charAt(0).toUpperCase()}${slug.slice(1)} Element`}
        description={`Explore zodiac placements and articles associated with the ${slug} element.`}
      />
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
            className="d-flex align-items-center gap-2"
            buttonClassName="btn btn-sm btn-outline-primary"
            previousLabel="←"
            nextLabel="→"
            pageInfoClassName="small"
            renderPageInfo={({ page, totalPages }) => (
              <>Page {page} / {totalPages}</>
            )}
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
            className="d-flex align-items-center gap-2"
            buttonClassName="btn btn-sm btn-outline-primary"
            previousLabel="←"
            nextLabel="→"
            pageInfoClassName="small"
            renderPageInfo={({ page, totalPages }) => (
              <>Page {page} / {totalPages}</>
            )}
          />
        </div>
      </div>
    </div>
  );
}
