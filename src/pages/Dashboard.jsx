import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiService } from "../services/api";
import { formatCurrency, formatDate, formatTime } from "../services/format";
import { EmptyState, Loading } from "../components/ui";

function statusBadge(status) {
  const map = {
    PENDING: "badge-pending",
    APPROVED: "badge-approved",
    COMPLETED: "badge-completed",
    CANCELLED: "badge-cancelled",
  };
  const label = { PENDING: "Pending", APPROVED: "Approved", COMPLETED: "Completed", CANCELLED: "Cancelled" };
  return <span className={`badge ${map[status]}`}>{label[status] || status}</span>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await apiService.getMyAppointments();
        setAppointments(data.results || data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = new Date();
  const upcoming = appointments
    .filter((a) => a.status !== "CANCELLED")
    .filter((a) => new Date(a.appointment_date) >= today)
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
  const previous = appointments
    .filter((a) => a.status === "CANCELLED" || new Date(a.appointment_date) < today)
    .slice(0, 3);
  const nextAppointment = upcoming[0];
  const completedCount = appointments.filter((a) => a.status === "COMPLETED").length;

  return (
    <div className="container dash-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-user">
          <div className="dash-avatar">
            {user?.first_name?.charAt(0) || user?.username?.charAt(0)?.toUpperCase()}
          </div>
          <h3>{user?.first_name || user?.username}</h3>
          <p style={{ color: "var(--gray-dark)", fontSize: "0.85rem" }}>{user?.email}</p>
        </div>
        <nav className="dash-nav">
          <Link to="/dashboard" className="active">Dashboard</Link>
          <Link to="/appointments">My Appointments</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/booking">Book New</Link>
          {user?.is_staff && <Link to="/admin">Admin Dashboard</Link>}
        </nav>
      </aside>

      {/* Main content */}
      <div>
        <h1 style={{ fontSize: "1.8rem", marginBottom: 8 }}>
          Welcome back, {user?.first_name || user?.username}! 👋
        </h1>
        <p style={{ color: "var(--gray-dark)", marginBottom: 24 }}>
          Here's a quick overview of your barbershop activity.
        </p>

        {loading ? (
          <Loading />
        ) : (
          <>
            <div className="stat-cards">
              <div className="stat-card">
                <div className="stat-num">{appointments.length}</div>
                <div className="stat-lbl">Total Appointments</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">{upcoming.length}</div>
                <div className="stat-lbl">Upcoming</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">{completedCount}</div>
                <div className="stat-lbl">Completed</div>
              </div>
            </div>

            {/* Next appointment */}
            <h2 className="section-title" style={{ fontSize: "1.3rem", marginBottom: 16 }}>
              Next Appointment
            </h2>
            {nextAppointment ? (
              <div className="appointment-card">
                <div className="top">
                  <span className="ref">{nextAppointment.reference_number}</span>
                  {statusBadge(nextAppointment.status)}
                </div>
                <div className="details">
                  <div className="item"><div className="k">Service</div><div className="v">{nextAppointment.service_detail?.name}</div></div>
                  <div className="item"><div className="k">Barber</div><div className="v">{nextAppointment.barber_detail?.name}</div></div>
                  <div className="item"><div className="k">Date</div><div className="v">{formatDate(nextAppointment.appointment_date)}</div></div>
                  <div className="item"><div className="k">Time</div><div className="v">{formatTime(nextAppointment.appointment_time)}</div></div>
                  <div className="item"><div className="k">Price</div><div className="v">{formatCurrency(nextAppointment.service_detail?.price)}</div></div>
                </div>
                <div className="actions">
                  <Link to="/appointments" className="btn btn-outline btn-sm">Manage</Link>
                  <Link to="/booking" className="btn btn-gold btn-sm">Book Another</Link>
                </div>
              </div>
            ) : (
              <EmptyState
                icon="📅"
                title="No upcoming appointments"
                message="Book your next visit to keep looking sharp."
                action={<Link to="/booking" className="btn btn-gold btn-sm">Book Now</Link>}
              />
            )}

            {/* Previous appointments */}
            <h2 className="section-title" style={{ fontSize: "1.3rem", marginBottom: 16, marginTop: 30 }}>
              Previous Appointments
            </h2>
            {previous.length ? (
              previous.map((a) => (
                <div className="appointment-card" key={a.id}>
                  <div className="top">
                    <span className="ref">{a.reference_number}</span>
                    {statusBadge(a.status)}
                  </div>
                  <div className="details">
                    <div className="item"><div className="k">Service</div><div className="v">{a.service_detail?.name}</div></div>
                    <div className="item"><div className="k">Barber</div><div className="v">{a.barber_detail?.name}</div></div>
                    <div className="item"><div className="k">Date</div><div className="v">{formatDate(a.appointment_date)}</div></div>
                    <div className="item"><div className="k">Time</div><div className="v">{formatTime(a.appointment_time)}</div></div>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: "var(--gray-dark)" }}>No previous appointments yet.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
