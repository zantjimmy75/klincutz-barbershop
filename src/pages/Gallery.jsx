import { useEffect, useState } from "react";
import { apiService } from "../services/api";
import { mediaUrl } from "../services/format";
import { EmptyState, Loading, PageBanner } from "../components/ui";

const categories = ["All", "Haircuts", "Beard", "Shop", "Team", "Transformations"];

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const params = category === "All" ? {} : { category };
        const { data } = await apiService.getGallery(params);
        setItems(data.results || data || []);
      } catch (e) {
        setError("Could not load the gallery.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [category]);

  const openLightbox = (index) => setLightbox(index);
  const closeLightbox = () => setLightbox(null);
  const prev = () => setLightbox((i) => (i - 1 + items.length) % items.length);
  const next = () => setLightbox((i) => (i + 1) % items.length);

  return (
    <>
      <PageBanner
        title="Our Gallery"
        subtitle="Browse our latest work — from clean fades to complete transformations."
      />

      <section className="section">
        <div className="container">
          <div className="gallery-filters">
            {categories.map((c) => (
              <button
                key={c}
                className={category === c ? "active" : ""}
                onClick={() => {
                  setCategory(c);
                  setLoading(true);
                }}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <Loading label="Loading gallery..." />
          ) : error ? (
            <EmptyState icon="⚠️" title="Couldn't load gallery" message={error} />
          ) : items.length === 0 ? (
            <EmptyState
              icon="🖼️"
              title="No photos in this category"
              message="Check back soon — we're always adding new work."
            />
          ) : (
            <div className="gallery-grid">
              {items.map((g, idx) => (
                <div className="gallery-item" key={g.id} onClick={() => openLightbox(idx)}>
                  <img src={mediaUrl(g.image)} alt={g.title} />
                  <div className="overlay">
                    <span className="title">{g.title}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightbox !== null && items[lightbox] && (
        <div className="lightbox" onClick={closeLightbox}>
          <button className="close" onClick={closeLightbox}>
            ✕
          </button>
          <button
            className="nav prev"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
          >
            ‹
          </button>
          <img
            src={mediaUrl(items[lightbox].image)}
            alt={items[lightbox].title}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="nav next"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
          >
            ›
          </button>
          <div className="caption">{items[lightbox].title}</div>
        </div>
      )}
    </>
  );
}
