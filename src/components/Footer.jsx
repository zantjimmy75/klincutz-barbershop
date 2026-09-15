import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 className="navbar-logo" style={{ marginBottom: 12 }}>
              <span className="logo-badge">K</span> KLINCUTZ
            </h3>
            <p>
              Premium barbering and grooming tailored to your style. Look sharp.
              Feel confident.
            </p>
            <div className="social-links">
              <a href="#" aria-label="Instagram">IG</a>
              <a href="#" aria-label="Facebook">FB</a>
              <a href="#" aria-label="X">X</a>
              <a href="#" aria-label="WhatsApp">WA</a>
            </div>
          </div>

          <div>
            <h4>Quick Links</h4>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/about">About</Link>
              <Link to="/services">Services</Link>
              <Link to="/barbers">Barbers</Link>
            </div>
          </div>

          <div>
            <h4>More</h4>
            <div className="footer-links">
              <Link to="/gallery">Gallery</Link>
              <Link to="/products">Products</Link>
              <Link to="/booking">Book Now</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>

          <div>
            <h4>Contact</h4>
            <p>12 Yandoka Street, Bauchi State</p>
            <p>Bauchi, Nigeria</p>
            <p style={{ marginTop: 8 }}>+234 800 000 0000</p>
            <p>hello@klincutz.com</p>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} KLINCUTZ BARBERSHOP. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
