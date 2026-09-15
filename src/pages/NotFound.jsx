import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="notfound">
      <div>
        <div className="code">404</div>
        <h2>Page Not Found</h2>
        <p style={{ color: "var(--gray-dark)", marginBottom: 24 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="hero-buttons" style={{ justifyContent: "center" }}>
          <Link to="/" className="btn btn-gold">
            Back to Home
          </Link>
          <Link to="/booking" className="btn btn-outline">
            Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
