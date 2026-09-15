import { Link } from "react-router-dom";
import { Reveal, SectionHeading } from "../components/ui";
import aboutImg from "../assets/images/about.jpg";

const values = [
  {
    icon: "🎯",
    title: "Precision",
    text: "Every line, every fade, every detail matters. We sweat the small stuff so you look your best.",
  },
  {
    icon: "🤝",
    title: "Respect",
    text: "You're not just a customer — you're part of the KLINCUTZ family. We listen and we deliver.",
  },
  {
    icon: "🚀",
    title: "Excellence",
    text: "We never stop learning. Our barbers train constantly on the latest techniques and styles.",
  },
  {
    icon: "⏱️",
    title: "Reliability",
    text: "On-time appointments, consistent quality, and a shop that runs like a well-oiled machine.",
  },
  {
    icon: "💎",
    title: "Premium",
    text: "From the products we use to the coffee we serve, everything is held to a premium standard.",
  },
  {
    icon: "❤️",
    title: "Passion",
    text: "We love what we do, and it shows in every cut that leaves our chairs.",
  },
];

export default function About() {
  return (
    <>
      <section
        className="page-banner"
        style={{ backgroundImage: `url(${aboutImg})` }}
      >
        <div className="container banner-content">
          <h1>About KLINCUTZ</h1>
          <p>Where tradition meets modern barbering excellence.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-grid">
            <Reveal>
              <div className="img-side">
                <img src={aboutImg} alt="Inside KLINCUTZ Barbershop" />
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div>
                <span className="eyebrow">Our Story</span>
                <h2 className="section-title">More Than A Barber Shop</h2>
                <p style={{ color: "var(--gray-dark)", marginBottom: 16 }}>
                  Founded in 2019 in the heart of Lagos, KLINCUTZ was born from
                  a simple belief: every man deserves to look sharp and feel
                  confident. What started as a single chair has grown into a
                  premium grooming destination serving thousands of clients.
                </p>
                <p style={{ color: "var(--gray-dark)", marginBottom: 16 }}>
                  Our barbers are masters of their craft — skilled in classic
                  cuts, modern fades, precise beard work, and luxury grooming.
                  We combine old-school barbering techniques with contemporary
                  style to give you a cut that's uniquely yours.
                </p>
                <p style={{ color: "var(--gray-dark)", marginBottom: 24 }}>
                  From the moment you walk in, you'll experience the KLINCUTZ
                  difference: warm hospitality, a premium atmosphere, and a
                  result that speaks for itself.
                </p>
                <Link to="/booking" className="btn btn-gold">
                  Book an Appointment
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="What We Stand For"
              title="Our Values"
              subtitle="The principles that guide everything we do."
            />
          </Reveal>
          <div className="values-grid">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 60}>
                <div className="feature">
                  <div className="icon">{v.icon}</div>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
