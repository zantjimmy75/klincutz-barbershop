import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiService } from "../services/api";
import { formatCurrency, mediaUrl } from "../services/format";
import { Reveal, SectionHeading, Stars, Loading } from "../components/ui";

import heroImg from "../assets/images/hero.jpg";
import ctaImg from "../assets/images/cta.jpg";

const testimonials = [
  {
    name: "Adebayo Johnson",
    role: "Regular Client",
    quote:
      "Best fade I've ever had. The attention to detail is unreal and the atmosphere is top class. KLINCUTZ is my spot.",
  },
  {
    name: "Chidi Emeka",
    role: "First-time Visitor",
    quote:
      "Walked in for a haircut + beard and walked out feeling like a new man. Premium service from start to finish.",
  },
  {
    name: "Daniel Adeyemi",
    role: "VIP Member",
    quote:
      "The VIP grooming package is worth every kobo. Hot towel, massage, perfect cut — pure luxury.",
  },
  {
    name: "Ibrahim Musa",
    role: "Client",
    quote:
      "Booking online was so easy. Picked my barber, my time, showed up and got a killer skin fade. Highly recommend.",
  },
];

const hours = [
  { day: "Monday", time: "9:00 AM - 8:00 PM" },
  { day: "Tuesday", time: "9:00 AM - 8:00 PM" },
  { day: "Wednesday", time: "9:00 AM - 8:00 PM" },
  { day: "Thursday", time: "9:00 AM - 8:00 PM" },
  { day: "Friday", time: "9:00 AM - 9:00 PM" },
  { day: "Saturday", time: "9:00 AM - 9:00 PM" },
  { day: "Sunday", time: "Closed" },
];

const features = [
  { icon: "✂️", title: "Master Barbers", text: "Experienced, detail-obsessed barbers trained in the latest cuts and classics." },
  { icon: "🕐", title: "On-Time Service", text: "Your time is respected. Walk in, sit down, and get exactly the look you want." },
  { icon: "🧴", title: "Premium Products", text: "We use only top-shelf grooming products to keep your hair and beard healthy." },
  { icon: "🛋️", title: "Relaxing Atmosphere", text: "A premium, masculine space designed to help you unwind and look sharp." },
  { icon: "💈", title: "Precision Fades", text: "From skin fades to classic cuts, every detail is crafted to perfection." },
  { icon: "🤝", title: "Book Online", text: "Choose your barber, pick a time, and book in seconds — no calls needed." },
];

export default function Home() {
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [svc, bar, gal] = await Promise.all([
          apiService.getServices({ active: true }),
          apiService.getBarbers({ active: true }),
          apiService.getGallery(),
        ]);
        setServices(svc.data.results || svc.data || []);
        setBarbers(bar.data.results || bar.data || []);
        setGallery(gal.data.results || gal.data || []);
      } catch (e) {
        console.error("Failed to load home data", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="hero" style={{ backgroundImage: `url(${heroImg})` }}>
        <div className="container">
          <div className="hero-content">
            <span className="eyebrow">Premium Barbershop &amp; Grooming</span>
            <h1>
              LOOK SHARP. <span className="gold">FEEL CONFIDENT.</span>
            </h1>
            <p>
              Professional grooming and premium barbering services tailored to
              your style.
            </p>
            <div className="hero-buttons">
              <Link to="/booking" className="btn btn-gold">
                Book an Appointment
              </Link>
              <Link to="/services" className="btn btn-outline">
                Explore Services
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="num">15+</div>
                <div className="lbl">Years Exp.</div>
              </div>
              <div className="hero-stat">
                <div className="num">8</div>
                <div className="lbl">Barbers</div>
              </div>
              <div className="hero-stat">
                <div className="num">5000+</div>
                <div className="lbl">Cuts Done</div>
              </div>
              <div className="hero-stat">
                <div className="num">4.9</div>
                <div className="lbl">Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED SERVICES ================= */}
      <section className="section">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="What We Do Best"
              title="Featured Services"
              subtitle="From classic cuts to premium VIP grooming, we offer a full range of services designed for the modern man."
            />
          </Reveal>
          {loading ? (
            <Loading />
          ) : (
            <div className="grid grid-3">
              {services.slice(0, 6).map((s, i) => (
                <Reveal key={s.id} delay={i * 80}>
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
                      <Link to="/booking" className="btn btn-gold btn-sm btn-block">
                        Book Now
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
          <div className="text-center mt-20">
            <Link to="/services" className="btn btn-outline">
              View All Services
            </Link>
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="section section-alt">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="The KLINCUTZ Difference"
              title="Why Choose Us"
              subtitle="We're not just a barbershop — we're a grooming experience built around you."
            />
          </Reveal>
          <div className="grid grid-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 70}>
                <div className="feature">
                  <div className="icon">{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED BARBERS ================= */}
      <section className="section">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="Meet The Team"
              title="Featured Barbers"
              subtitle="Book your next look with one of our skilled, award-winning barbers."
            />
          </Reveal>
          {loading ? (
            <Loading />
          ) : (
            <div className="grid grid-3">
              {barbers.slice(0, 3).map((b, i) => (
                <Reveal key={b.id} delay={i * 80}>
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
                      <div className="stars">
                        <Stars rating={b.rating} /> <span>({b.rating})</span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
          <div className="text-center mt-20">
            <Link to="/barbers" className="btn btn-outline">
              Meet All Barbers
            </Link>
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="section section-alt">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="What Clients Say"
              title="Customer Testimonials"
              subtitle="Don't just take our word for it — hear it from the men who sit in our chairs."
            />
          </Reveal>
          <div className="grid grid-2">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 60}>
                <div className="testimonial">
                  <div className="stars">★★★★★</div>
                  <p>“{t.quote}”</p>
                  <div className="who">
                    <div className="avatar">{t.name.charAt(0)}</div>
                    <div>
                      <div className="name">{t.name}</div>
                      <div className="role">{t.role}</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= GALLERY PREVIEW ================= */}
      <section className="section">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="Our Work"
              title="Gallery Preview"
              subtitle="A look at some of our finest transformations."
            />
          </Reveal>
          {loading ? (
            <Loading />
          ) : (
            <div className="gallery-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
              {gallery.slice(0, 6).map((g, i) => (
                <div className="gallery-item" key={g.id}>
                  <img src={mediaUrl(g.image)} alt={g.title} />
                  <div className="overlay">
                    <span className="title">{g.title}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-20">
            <Link to="/gallery" className="btn btn-outline">
              View Full Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* ================= OPENING HOURS ================= */}
      <section className="section section-alt">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: "center" }}>
            <Reveal>
              <div>
                <span className="eyebrow">Visit Us</span>
                <h2 className="section-title">Opening Hours</h2>
                <p className="section-sub">
                  We're open six days a week. Book online or walk in — either
                  way, you'll get premium service.
                </p>
                <Link to="/booking" className="btn btn-gold">
                  Book an Appointment
                </Link>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="hours">
                {hours.map((h) => (
                  <div className="row" key={h.day}>
                    <span className="day">{h.day}</span>
                    <span className="time">{h.time}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section
        className="cta-band"
        style={{ backgroundImage: `url(${ctaImg})` }}
      >
        <div className="container">
          <h2>Ready to Look Your Best?</h2>
          <p>
            Book your appointment in seconds and step into the chair looking
            sharp and feeling confident.
          </p>
          <div className="hero-buttons" style={{ justifyContent: "center" }}>
            <Link to="/booking" className="btn btn-gold">
              Book an Appointment
            </Link>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
