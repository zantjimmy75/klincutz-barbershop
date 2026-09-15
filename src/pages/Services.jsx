import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiService } from "../services/api";
import { formatCurrency, mediaUrl } from "../services/format";
import { EmptyState, Loading, PageBanner, Reveal } from "../components/ui";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await apiService.getServices({ active: true });
        setServices(data.results || data || []);
      } catch (e) {
        setError("Could not load services. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      <PageBanner
        title="Our Services"
        subtitle="Premium grooming services at transparent prices. Pick one and book instantly."
      />
      <section className="section">
        <div className="container">
          {loading ? (
            <Loading label="Loading services..." />
          ) : error ? (
            <EmptyState
              icon="⚠️"
              title="Couldn't load services"
              message={error}
            />
          ) : services.length === 0 ? (
            <EmptyState
              icon="✂️"
              title="No services yet"
              message="Services will appear here once the admin adds them."
            />
          ) : (
            <div className="grid grid-3">
              {services.map((s, i) => (
                <Reveal key={s.id} delay={(i % 3) * 80}>
                  <div className="card service-card">
                    <div className="img-wrap">
                      {s.image ? (
                        <img src={mediaUrl(s.image)} alt={s.name} />
                      ) : (
                        <div
                          style={{
                            height: "100%",
                            background: "var(--charcoal-light)",
                            display: "grid",
                            placeItems: "center",
                            fontSize: "2.5rem",
                          }}
                        >
                          💈
                        </div>
                      )}
                    </div>
                    <div className="body">
                      <h3>{s.name}</h3>
                      <p className="desc">{s.description}</p>
                      <div className="meta">
                        <span className="price">{formatCurrency(s.price)}</span>
                        <span className="duration">{s.duration} min</span>
                      </div>
                      <Link
                        to={`/booking?service=${s.id}`}
                        className="btn btn-gold btn-sm btn-block"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
