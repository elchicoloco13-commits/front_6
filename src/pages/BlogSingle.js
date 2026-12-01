import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Seo, { getPostDescription } from "../components/Seo";
import { wordpressUrl } from "../services/wordpress";

function BlogSingle() {
  const { slug } = useParams();

  const [post, setPost] = useState();

  useEffect(() => {
    fetch(wordpressUrl("posts", { slug }))
      .then((res) => res.json())
      .then((data) => setPost(data[0]))
      .catch((err) => console.error(err));
  }, [slug]);

  if (!post) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container">
      <Seo
        title={post.yoast_head_json?.title || post.title?.rendered}
        description={getPostDescription(post)}
        yoast={post.yoast_head_json}
        type="article"
      />
      <h1>{post.title.rendered}</h1>
      <div className="row">
        <div
          className="col-md-8 m-auto"
          dangerouslySetInnerHTML={{ __html: post.content.rendered }}>
      </div>
    </div>
    </div>
  );
}

export default BlogSingle;
