import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Seo, { getPostDescription } from "../components/Seo";
import {
  getWordPressTerm,
  getWordPressTermsByTaxonomy,
  wordpressUrl,
} from "../services/wordpress";

export default function PlacementSingle() {
  const { id } = useParams();
  const [placement, setPlacement] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(wordpressUrl(`zodiac_placement/${id}`, { _embed: true }))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setPlacement(data);
        const elementTerm = getWordPressTerm(data, "element");

        // Try tag lookup by slug
        return fetch(wordpressUrl("tags", { slug: data.slug }))
          .then((res) => res.json())
          .then((tagResults) => {
            if (tagResults.length > 0) {
              // Tag exists — fetch posts with its ID
              return fetch(
                wordpressUrl("posts", {
                  tags: tagResults[0].id,
                  per_page: 10,
                  _embed: true,
                })
              )
                .then((res) => res.json())
                .then((posts) => {
                  if (posts.length > 0) {
                    setRelatedPosts(posts);
                    return;
                  }
                  // Tag exists but no posts — fall back to element
                  return fetchByElement(elementTerm);
                });
            }
            // No tag with this slug — fall back to element
            return fetchByElement(elementTerm);
          });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    function fetchByElement(elementTerm) {
      if (!elementTerm) {
        setRelatedPosts([]);
        return;
      }
      return fetch(
        wordpressUrl("posts", {
          element: elementTerm.id,
          per_page: 10,
          _embed: true,
        })
      )
        .then((res) => res.json())
        .then(setRelatedPosts);
    }
  }, [id]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p>Error: {error}</p>;
  if (!placement) return <p>Not found.</p>;

  const { title, content } = placement;
  const elements = getWordPressTermsByTaxonomy(placement, "element");
  const modalities = getWordPressTermsByTaxonomy(placement, "modality");
  const purity = getWordPressTerm(placement, "purity");

  return (
    <div className="container py-5">
      <Seo
        title={placement.yoast_head_json?.title || title?.rendered}
        description={getPostDescription(placement)}
        yoast={placement.yoast_head_json}
        type="article"
      />
      <Link to="/placements">&larr; Back to all placements</Link>

      <h1
        className="display-4 mt-3"
        dangerouslySetInnerHTML={{ __html: title.rendered }}
      />

      {purity && <p className="lead text-muted">{purity.name}</p>}

      <div className="mb-3">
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
      </div>

      <div
        className="placement-content"
        dangerouslySetInnerHTML={{ __html: content.rendered }}
      />

      <hr className="my-5" />
      <h3>Mentioned in these posts</h3>
      {relatedPosts.length === 0 ? (
        <p className="text-muted">No related posts found.</p>
      ) : (
        <ul>
          {relatedPosts.map((p) => (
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