import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Seo, { getPostDescription } from "../components/Seo";
import { wordpressUrl } from "../services/wordpress";

function Page() {
  const { slug } = useParams(); // e.g. "privacy-policy"
  const [page, setPage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch page by slug — no hardcoded ID
    fetch(wordpressUrl("pages", { slug }))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!data.length) throw new Error("Page not found");
        setPage(data[0]);
      })
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) return <h3>Error: {error}</h3>;
  if (!page) return <h3>Učitavanje…</h3>;

  return (
    <div className="container">
      <Seo
        title={page.yoast_head_json?.title || page.title?.rendered}
        description={getPostDescription(page)}
        yoast={page.yoast_head_json}
      />
      <h1
        className="display-4 text-center py-5"
        dangerouslySetInnerHTML={{ __html: page.title.rendered }}
      />
      <div className="row">
        <div
          className="col-md-8 m-auto"
          dangerouslySetInnerHTML={{ __html: page.content.rendered }}
        />
      </div>
    </div>
  );
}

export default Page;