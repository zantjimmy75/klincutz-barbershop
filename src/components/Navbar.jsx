import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/barbers", label: "Barbers" },
  { to: "/gallery", label: "Gallery" },
  { to: "/products", label: "Products" },
  { to: "/booking", label: "Booking" },
  { to: "/contact", label: "Contact" },
];

const authLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/appointments", label: "My Appointments" },
  { to: "/profile", label: "Profile" },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { show } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    show("You have been logged out.", "info");
    navigate("/");
  };

  const close = () => setOpen(false);

  const NavLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={close}>
          <span className="logo-badge">K</span>
          KLINCUTZ
        </Link>

        <nav className="navbar-links">
          {publicLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={NavLinkClass} end={l.to === "/"}>
              {l.label}
            </NavLink>
          ))}
          {isAuthenticated &&
            authLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={NavLinkClass}>
                {l.label}
              </NavLink>
            ))}
          {isAdmin && (
            <NavLink to="/admin" className={NavLinkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="navbar-cta">
          <Link to="/products" className="cart-link" title="Cart">
            <span aria-hidden>🛒</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {isAuthenticated ? (
            <button className="btn btn-outline btn-sm cta-hide" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm cta-hide">
                Login
              </Link>
              <Link to="/booking" className="btn btn-gold btn-sm cta-hide">
                Book Now
              </Link>
            </>
          )}

          <button
            className={`navbar-burger ${open ? "open" : ""}`}
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      <nav className={`mobile-menu ${open ? "open" : ""}`}>
        {publicLinks.map((l) => (
          <NavLink key={l.to} to={l.to} className={NavLinkClass} onClick={close}>
            {l.label}
          </NavLink>
        ))}
        {isAuthenticated ? (
          <>
            {authLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={NavLinkClass} onClick={close}>
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className={NavLinkClass} onClick={close}>
                Admin
              </NavLink>
            )}
            <button
              onClick={handleLogout}
              style={{ textAlign: "left", padding: "14px 24px", color: "var(--danger)" }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={NavLinkClass} onClick={close}>
              Login
            </NavLink>
            <NavLink to="/register" className={NavLinkClass} onClick={close}>
              Register
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
