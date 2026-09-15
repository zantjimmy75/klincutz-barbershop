import { useEffect, useMemo, useState } from "react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { apiService } from "../services/api";
import { formatCurrency, mediaUrl } from "../services/format";
import { EmptyState, Loading, Modal, PageBanner } from "../components/ui";

export default function Products() {
  const { items, subtotal, addItem, removeItem, updateQuantity, clearCart } = useCart();
  const { show } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await apiService.getProducts({ active: true });
        setProducts(data.results || data || []);
      } catch (e) {
        setError("Could not load products.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category))],
    [products]
  );
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? products : products.filter((p) => p.category === filter);

  const handleAdd = (p) => {
    if (p.stock <= 0) {
      show("Sorry, this item is out of stock.", "error");
      return;
    }
    addItem(p, 1);
    show(`${p.name} added to cart.`, "success");
  };

  return (
    <>
      <PageBanner
        title="Shop Products"
        subtitle="Premium grooming products used by our barbers — now available to take home."
      />

      <section className="section">
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 14 }}>
            <div className="gallery-filters" style={{ marginBottom: 0 }}>
              {categories.map((c) => (
                <button
                  key={c}
                  className={filter === c ? "active" : ""}
                  onClick={() => setFilter(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <button className="btn btn-gold btn-sm" onClick={() => setCartOpen(true)}>
              🛒 Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </button>
          </div>

          {loading ? (
            <Loading label="Loading products..." />
          ) : error ? (
            <EmptyState icon="⚠️" title="Couldn't load products" message={error} />
          ) : filtered.length === 0 ? (
            <EmptyState icon="🧴" title="No products found" message="Check back soon!" />
          ) : (
            <div className="grid grid-4">
              {filtered.map((p, i) => (
                <div className="card product-card" key={p.id}>
                  <div className="img-wrap">
                    {p.image ? (
                      <img src={mediaUrl(p.image)} alt={p.name} />
                    ) : (
                      <div style={{ height: "100%", background: "var(--charcoal-light)", display: "grid", placeItems: "center", fontSize: "2.5rem" }}>
                        🧴
                      </div>
                    )}
                  </div>
                  <div className="body">
                    <div className="cat">{p.category}</div>
                    <h3>{p.name}</h3>
                    <p className="desc">{p.description}</p>
                    <div className="row" style={{ marginBottom: 12 }}>
                      <span className="price">{formatCurrency(p.price)}</span>
                      <span className="stock" style={{ color: p.stock <= 5 ? "var(--danger)" : "var(--gray-dark)" }}>
                        {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                      </span>
                    </div>
                    <button
                      className="btn btn-gold btn-sm btn-block"
                      onClick={() => handleAdd(p)}
                      disabled={p.stock <= 0}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= CART MODAL ================= */}
      <Modal open={cartOpen} onClose={() => setCartOpen(false)} size="lg">
        <h2 style={{ marginBottom: 20 }}>Your Cart</h2>
        {items.length === 0 ? (
          <EmptyState
            icon="🛒"
            title="Your cart is empty"
            message="Add some products to get started."
          />
        ) : (
          <>
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.name}</td>
                    <td>{formatCurrency(it.price)}</td>
                    <td>
                      <div className="cart-qty">
                        <button onClick={() => updateQuantity(it.id, it.quantity - 1)}>−</button>
                        <span className="qty">{it.quantity}</span>
                        <button onClick={() => updateQuantity(it.id, it.quantity + 1)}>+</button>
                      </div>
                    </td>
                    <td>{formatCurrency(it.quantity * Number(it.price))}</td>
                    <td>
                      <button
                        style={{ color: "var(--danger)" }}
                        onClick={() => removeItem(it.id)}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, flexWrap: "wrap", gap: 14 }}>
              <button className="btn btn-dark btn-sm" onClick={clearCart}>
                Clear Cart
              </button>
              <div className="cart-summary" style={{ flex: 1, maxWidth: 320 }}>
                <div className="summary-row">
                  <span className="k">Subtotal</span>
                  <span className="v">{formatCurrency(subtotal)}</span>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <span className="amount">{formatCurrency(subtotal)}</span>
                </div>
                <p className="form-note" style={{ marginTop: 8 }}>
                  Checkout is completed at the shop. Items are reserved for pickup.
                </p>
              </div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
