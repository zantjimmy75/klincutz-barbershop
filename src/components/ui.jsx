import { useEffect, useRef, useState } from "react";

/** Section heading block with eyebrow, title and subtitle. */
export function SectionHeading({ eyebrow, title, subtitle, light }) {
  return (
    <div className={`section-head ${light ? "" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-sub">{subtitle}</p>}
    </div>
  );
}

/** Loading spinner block. */
export function Loading({ label = "Loading..." }) {
  return (
    <div className="loader-wrap">
      <div className="spinner"></div>
      <span style={{ marginLeft: 12, color: "var(--gray-dark)" }}>{label}</span>
    </div>
  );
}

/** Empty state placeholder. */
export function EmptyState({ icon = "🗒", title = "Nothing here yet", message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && <div className="mt-20">{action}</div>}
    </div>
  );
}

/** Scroll-reveal wrapper. */
export function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "visible" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/** Star rating renderer. */
export function Stars({ rating }) {
  const r = Number(rating) || 0;
  return (
    <span className="stars" aria-label={`${r} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(r) ? "star filled" : "star"}>
          ★
        </span>
      ))}
    </span>
  );
}

/** Page hero banner used on inner pages. */
export function PageBanner({ title, subtitle, image }) {
  return (
    <div
      className="page-banner"
      style={
        image
          ? { backgroundImage: `url(${image})` }
          : {
              backgroundImage:
                "linear-gradient(rgba(0,0,0,0.7),rgba(0,0,0,0.7)), url('')",
            }
      }
    >
      <div className="container banner-content">
        <span className="eyebrow">KLINCUTZ Barbershop</span>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}

/** Modal component. */
export function Modal({ open, onClose, children, size }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal ${size === "lg" ? "modal-lg" : ""}`} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}
