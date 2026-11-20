import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./TextCarousel.css";

const API = "https://front6.edukacija.online/backend/wp-json/wp/v2";

export default function TextCarousel() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/posts?per_page=6&_embed`)
      .then((res) => res.json())
      .then((data) => setPosts(Array.isArray(data) ? data : []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-carousel">
        <div className="text-carousel-loading">Loading essays…</div>
      </div>
    );
  }

  if (posts.length === 0) return null;

  return (
    <div className="text-carousel">
      <header className="text-carousel-header">
        <div className="text-carousel-kicker">From the notebook</div>
        <h2 className="text-carousel-title">Recent Essays</h2>
      </header>

      <Swiper
        modules={[Navigation, Pagination]}
        spaceBetween={24}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        breakpoints={{
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
      >
        {posts.map((post) => {
          const terms = (post._embedded?.["wp:term"] || []).flat();
          const category = terms.find((t) => t.taxonomy === "category");

          return (
            <SwiperSlide key={post.id}>
              <article className="text-slide">
                {category && (
                  <div className="text-slide-category">{category.name}</div>
                )}
                <h3
                  className="text-slide-title"
                  dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                />
                <div
                  className="text-slide-excerpt"
                  dangerouslySetInnerHTML={{
                    __html: post.excerpt.rendered,
                  }}
                />
                <Link to={`/articles/${post.id}`} className="text-slide-link">
                  Read more →
                </Link>
              </article>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}