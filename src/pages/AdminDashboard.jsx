import { useCallback, useEffect, useState } from "react";
import { useToast } from "../context/ToastContext";
import { apiService } from "../services/api";
import {
  formatCurrency,
  formatDate,
  formatTime,
  getErrorMessage,
} from "../services/format";
import { EmptyState, Loading, Modal, PageBanner } from "../components/ui";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "appointments", label: "Appointments" },
  { id: "services", label: "Services" },
  { id: "barbers", label: "Barbers" },
  { id: "customers", label: "Customers" },
];

const statusOptions = [
  { value: "PENDING", label: "Pending", cls: "badge-pending" },
  { value: "APPROVED", label: "Approved", cls: "badge-approved" },
  { value: "COMPLETED", label: "Completed", cls: "badge-completed" },
  { value: "CANCELLED", label: "Cancelled", cls: "badge-cancelled" },
];
const badgeFor = (s) => {
  const o = statusOptions.find((x) => x.value === s);
  return <span className={`badge ${o?.cls || "badge-pending"}`}>{o?.label || s}</span>;
};

export default function AdminDashboard() {
  const { show } = useToast();
  const [tab, setTab] = useState("overview");

  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [serviceModal, setServiceModal] = useState(null);
  const [barberModal, setBarberModal] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, appt, svc, bar, cust] = await Promise.all([
        apiService.getAdminStats(),
        apiService.getAdminAppointments(),
        apiService.getServices(),
        apiService.getBarbers(),
        apiService.getUsers(),
      ]);
      setStats(st.data);
      setAppointments(appt.data.results || appt.data || []);
      setServices(svc.data.results || svc.data || []);
      setBarbers(bar.data.results || bar.data || []);
      setCustomers(cust.data.results || cust.data || []);
    } catch (e) {
      show(getErrorMessage(e, "Could not load admin data."), "error");
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const setStatus = async (id, status) => {
    try {
      await apiService.setAppointmentStatus(id, { status });
      show(`Appointment marked as ${status.toLowerCase()}.`, "success");
      loadAll();
    } catch (e) {
      show(getErrorMessage(e, "Could not update status."), "error");
    }
  };

  // ---- Service CRUD ----
  const saveService = async (e) => {
    e.preventDefault();
    try {
      if (serviceModal.id) {
        await apiService.updateService(serviceModal.id, serviceModal);
        show("Service updated.", "success");
      } else {
        await apiService.createService(serviceModal);
        show("Service created.", "success");
      }
      setServiceModal(null);
      loadAll();
    } catch (err) {
      show(getErrorMessage(err, "Could not save service."), "error");
    }
  };

  const deleteService = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await apiService.deleteService(id);
      show("Service deleted.", "success");
      loadAll();
    } catch (e) {
      show(getErrorMessage(e, "Could not delete service."), "error");
    }
  };

  // ---- Barber CRUD ----
  const saveBarber = async (e) => {
    e.preventDefault();
    try {
      if (barberModal.id) {
        await apiService.updateBarber(barberModal.id, barberModal);
        show("Barber updated.", "success");
      } else {
        await apiService.createBarber(barberModal);
        show("Barber created.", "success");
      }
      setBarberModal(null);
      loadAll();
    } catch (err) {
      show(getErrorMessage(err, "Could not save barber."), "error");
    }
  };

  const deleteBarber = async (id) => {
    if (!window.confirm("Delete this barber?")) return;
    try {
      await apiService.deleteBarber(id);
      show("Barber deleted.", "success");
      loadAll();
    } catch (e) {
      show(getErrorMessage(e, "Could not delete barber."), "error");
    }
  };

  const maxPopular = stats?.popular_services?.length
    ? Math.max(...stats.popular_services.map((s) => s.count), 1)
    : 1;

  return (
    <>
      <PageBanner title="Admin Dashboard" subtitle="Manage your barbershop: services, barbers, appointments and customers." />
      <section className="section">
        <div className="container">
          <div className="admin-tabs">
            {tabs.map((t) => (
              <button
                key={t.id}
                className={tab === t.id ? "active" : ""}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <Loading label="Loading admin dashboard..." />
          ) : (
            <>
              {/* ================= OVERVIEW ================= */}
              {tab === "overview" && stats && (
                <>
                  <div className="admin-stats">
                    <div className="admin-stat"><div className="num">{stats.total_appointments}</div><div className="lbl">Total Appointments</div></div>
                    <div className="admin-stat"><div className="num">{stats.pending}</div><div className="lbl">Pending</div></div>
                    <div className="admin-stat"><div className="num">{stats.completed}</div><div className="lbl">Completed</div></div>
                    <div className="admin-stat"><div className="num">{formatCurrency(stats.revenue).replace("₦", "₦ ")}</div><div className="lbl">Revenue</div></div>
                    <div className="admin-stat"><div className="num">{stats.customers}</div><div className="lbl">Customers</div></div>
                    <div className="admin-stat"><div className="num">{stats.barbers}</div><div className="lbl">Barbers</div></div>
                  </div>

                  <div className="grid grid-2" style={{ marginTop: 10 }}>
                    <div className="card" style={{ padding: 24 }}>
                      <h3 style={{ marginBottom: 16 }}>Popular Services</h3>
                      {stats.popular_services?.length ? (
                        stats.popular_services.map((s) => (
                          <div className="chart-bar-row" key={s.id}>
                            <span className="label">{s.name}</span>
                            <div className="track">
                              <div
                                className="fill"
                                style={{ width: `${(s.count / maxPopular) * 100}%` }}
                              />
                            </div>
                            <span style={{ color: "var(--gold)", fontSize: "0.85rem" }}>{s.count}</span>
                          </div>
                        ))
                      ) : (
                        <p style={{ color: "var(--gray-dark)" }}>No bookings yet.</p>
                      )}
                    </div>

                    <div className="card" style={{ padding: 24 }}>
                      <h3 style={{ marginBottom: 16 }}>Appointment Status</h3>
                      {[
                        ["Pending", stats.pending, "badge-pending"],
                        ["Approved", stats.approved, "badge-approved"],
                        ["Completed", stats.completed, "badge-completed"],
                        ["Cancelled", stats.cancelled, "badge-cancelled"],
                      ].map(([lbl, val, cls]) => (
                        <div className="chart-bar-row" key={lbl}>
                          <span className="label">{lbl}</span>
                          <div className="track">
                            <div className="fill" style={{ width: `${(val / Math.max(stats.total_appointments, 1)) * 100}%`, background: "linear-gradient(90deg,#555,#888)" }} />
                          </div>
                          <span style={{ fontSize: "0.85rem", color: "var(--gray)" }}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* ================= APPOINTMENTS ================= */}
              {tab === "appointments" && (
                <div style={{ overflowX: "auto" }}>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ref</th><th>Customer</th><th>Service</th><th>Barber</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.length === 0 ? (
                        <tr><td colSpan={8}><EmptyState icon="📅" title="No appointments" message="Appointments will appear here." /></td></tr>
                      ) : (
                        appointments.map((a) => (
                          <tr key={a.id}>
                            <td style={{ color: "var(--gold)", fontWeight: 600 }}>{a.reference_number}</td>
                            <td>{a.customer?.first_name || a.customer?.username}</td>
                            <td>{a.service_detail?.name}</td>
                            <td>{a.barber_detail?.name}</td>
                            <td>{formatDate(a.appointment_date)}</td>
                            <td>{formatTime(a.appointment_time)}</td>
                            <td>{badgeFor(a.status)}</td>
                            <td>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button className="btn btn-sm btn-gold" onClick={() => setStatus(a.id, "APPROVED")}>Approve</button>
                                <button className="btn btn-sm btn-dark" onClick={() => setStatus(a.id, "COMPLETED")}>Done</button>
                                <button className="btn btn-sm btn-danger" onClick={() => setStatus(a.id, "CANCELLED")}>Cancel</button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ================= SERVICES ================= */}
              {tab === "services" && (
                <>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
                    <button className="btn btn-gold btn-sm" onClick={() => setServiceModal({ name: "", description: "", price: "", duration: "", is_active: true })}>
                      + Add Service
                    </button>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table className="admin-table">
                      <thead>
                        <tr><th>Name</th><th>Price</th><th>Duration</th><th>Active</th><th>Bookings</th><th>Actions</th></tr>
                      </thead>
                      <tbody>
                        {services.map((s) => (
                          <tr key={s.id}>
                            <td>{s.name}</td>
                            <td>{formatCurrency(s.price)}</td>
                            <td>{s.duration} min</td>
                            <td>{s.is_active ? "Yes" : "No"}</td>
                            <td>{s.booking_count || 0}</td>
                            <td>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button className="btn btn-sm btn-dark" onClick={() => setServiceModal(s)}>Edit</button>
                                <button className="btn btn-sm btn-danger" onClick={() => deleteService(s.id)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* ================= BARBERS ================= */}
              {tab === "barbers" && (
                <>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
                    <button className="btn btn-gold btn-sm" onClick={() => setBarberModal({ name: "", bio: "", specialty: "", experience: 0, rating: 5, is_active: true })}>
                      + Add Barber
                    </button>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table className="admin-table">
                      <thead>
                        <tr><th>Name</th><th>Specialty</th><th>Experience</th><th>Rating</th><th>Available</th><th>Appts</th><th>Actions</th></tr>
                      </thead>
                      <tbody>
                        {barbers.map((b) => (
                          <tr key={b.id}>
                            <td>{b.name}</td>
                            <td>{b.specialty}</td>
                            <td>{b.experience} yrs</td>
                            <td>{b.rating}</td>
                            <td>{b.is_active ? "Yes" : "No"}</td>
                            <td>{b.appointment_count || 0}</td>
                            <td>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button className="btn btn-sm btn-dark" onClick={() => setBarberModal(b)}>Edit</button>
                                <button className="btn btn-sm btn-danger" onClick={() => deleteBarber(b.id)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* ================= CUSTOMERS ================= */}
              {tab === "customers" && (
                <div style={{ overflowX: "auto" }}>
                  <table className="admin-table">
                    <thead>
                      <tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td>{c.full_name}</td>
                          <td>{c.username}</td>
                          <td>{c.email}</td>
                          <td>{c.phone || "—"}</td>
                          <td>{formatDate(c.date_joined)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ============ Service modal ============ */}
      <Modal open={!!serviceModal} onClose={() => setServiceModal(null)}>
        {serviceModal && (
          <>
            <h2 style={{ marginBottom: 20 }}>{serviceModal.id ? "Edit Service" : "Add Service"}</h2>
            <form onSubmit={saveService}>
              <div className="field"><label>Name</label><input className="input" value={serviceModal.name} onChange={(e) => setServiceModal({ ...serviceModal, name: e.target.value })} required /></div>
              <div className="field"><label>Description</label><textarea className="textarea" value={serviceModal.description} onChange={(e) => setServiceModal({ ...serviceModal, description: e.target.value })} /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div className="field"><label>Price (₦)</label><input className="input" type="number" step="0.01" value={serviceModal.price} onChange={(e) => setServiceModal({ ...serviceModal, price: e.target.value })} required /></div>
                <div className="field"><label>Duration (min)</label><input className="input" type="number" value={serviceModal.duration} onChange={(e) => setServiceModal({ ...serviceModal, duration: e.target.value })} required /></div>
              </div>
              <div className="field">
                <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input type="checkbox" checked={serviceModal.is_active} onChange={(e) => setServiceModal({ ...serviceModal, is_active: e.target.checked })} /> Active
                </label>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn btn-gold" type="submit">Save</button>
                <button type="button" className="btn btn-dark" onClick={() => setServiceModal(null)}>Cancel</button>
              </div>
            </form>
          </>
        )}
      </Modal>

      {/* ============ Barber modal ============ */}
      <Modal open={!!barberModal} onClose={() => setBarberModal(null)}>
        {barberModal && (
          <>
            <h2 style={{ marginBottom: 20 }}>{barberModal.id ? "Edit Barber" : "Add Barber"}</h2>
            <form onSubmit={saveBarber}>
              <div className="field"><label>Name</label><input className="input" value={barberModal.name} onChange={(e) => setBarberModal({ ...barberModal, name: e.target.value })} required /></div>
              <div className="field"><label>Specialty</label><input className="input" value={barberModal.specialty} onChange={(e) => setBarberModal({ ...barberModal, specialty: e.target.value })} /></div>
              <div className="field"><label>Bio</label><textarea className="textarea" value={barberModal.bio} onChange={(e) => setBarberModal({ ...barberModal, bio: e.target.value })} /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div className="field"><label>Experience (yrs)</label><input className="input" type="number" value={barberModal.experience} onChange={(e) => setBarberModal({ ...barberModal, experience: e.target.value })} /></div>
                <div className="field"><label>Rating</label><input className="input" type="number" step="0.1" min="0" max="5" value={barberModal.rating} onChange={(e) => setBarberModal({ ...barberModal, rating: e.target.value })} /></div>
              </div>
              <div className="field">
                <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input type="checkbox" checked={barberModal.is_active} onChange={(e) => setBarberModal({ ...barberModal, is_active: e.target.checked })} /> Available for booking
                </label>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button className="btn btn-gold" type="submit">Save</button>
                <button type="button" className="btn btn-dark" onClick={() => setBarberModal(null)}>Cancel</button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </>
  );
}
