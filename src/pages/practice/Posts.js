import { useState, useEffect } from "react";

function Posts() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch("https://dummyjson.com/posts")
      .then((res) => res.json())
      .then((data) => setPosts(data.posts))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="container">
      <h1>Posts</h1>
      <div className="row">
        {posts.map((post) => (
          <div className="col-md-3 mb-3" key={post.id}>
            <h2>{post.title}</h2>
            <p>
              <strong>{post.body}</strong>
            </p>
            <p>
              {post.tags.map((tag) => (
                <span className="badge bg-primary me-1" key={tag}>
                  {tag}
                </span>
              ))}
            </p>
            <p>Broj lajkova: {post.reactions.likes}</p>
            <p>Broj dislajkova: {post.reactions.dislikes}</p>
            <p>Broj pregleda: {post.views}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Posts;
