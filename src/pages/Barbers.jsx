import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiService } from "../services/api";
import { mediaUrl } from "../services/format";
import { EmptyState, Loading, PageBanner, Reveal, Stars } from "../components/ui";

export default function Barbers() {
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await apiService.getBarbers({ active: true });
        setBarbers(data.results || data || []);
      } catch (e) {
        setError("Could not load our team. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      <PageBanner
        title="Our Barbers"
        subtitle="Skilled, professional and passionate — meet the team that keeps you looking sharp."
      />
      <section className="section">
        <div className="container">
          {loading ? (
            <Loading label="Loading our team..." />
          ) : error ? (
            <EmptyState icon="⚠️" title="Couldn't load barbers" message={error} />
          ) : barbers.length === 0 ? (
            <EmptyState
              icon="🧔"
              title="No barbers yet"
              message="Our team will be added by the admin."
            />
          ) : (
            <div className="grid grid-3">
              {barbers.map((b, i) => (
                <Reveal key={b.id} delay={(i % 3) * 80}>
                  <div className="card barber-card">
                    <div className="img-wrap">
                      {b.image ? (
                        <img src={mediaUrl(b.image)} alt={b.name} />
                      ) : (
                        <div
                          style={{
                            height: "100%",
                            background: "var(--charcoal-light)",
                            display: "grid",
                            placeItems: "center",
                            fontSize: "3rem",
                          }}
                        >
                          🧔
                        </div>
                      )}
                    </div>
                    <div className="body">
                      <h3>{b.name}</h3>
                      <div className="specialty">{b.specialty}</div>
                      <div className="exp">{b.experience} years experience</div>
                      <div className="stars" style={{ marginBottom: 12 }}>
                        <Stars rating={b.rating} /> <span>({b.rating})</span>
                      </div>
                      <p
                        className="desc"
                        style={{ color: "var(--gray-dark)", fontSize: "0.9rem", marginBottom: 12 }}
                      >
                        {b.bio}
                      </p>
                      <Link to="/booking" className="btn btn-outline btn-sm btn-block">
                        Book {b.name.split(" ")[0]}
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
