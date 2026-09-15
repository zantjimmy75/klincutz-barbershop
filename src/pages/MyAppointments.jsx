import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiService } from "../services/api";
import {
  formatCurrency,
  formatDate,
  formatTime,
  getErrorMessage,
} from "../services/format";
import { EmptyState, Loading, Modal, PageBanner } from "../components/ui";

const statusMap = {
  PENDING: "badge-pending",
  APPROVED: "badge-approved",
  COMPLETED: "badge-completed",
  CANCELLED: "badge-cancelled",
};
const statusLabel = {
  PENDING: "Pending",
  APPROVED: "Approved",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};
const badge = (s) => <span className={`badge ${statusMap[s]}`}>{statusLabel[s] || s}</span>;

export default function MyAppointments() {
  const { user } = useAuth();
  const { show } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rsDate, setRsDate] = useState("");
  const [rsTime, setRsTime] = useState("");
  const [rsTimes, setRsTimes] = useState([]);
  const [rsLoadingTimes, setRsLoadingTimes] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await apiService.getMyAppointments();
      setAppointments(data.results || data || []);
    } catch (e) {
      show("Could not load appointments.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  const todayISO = new Date().toISOString().split("T")[0];

  const handleCancel = async (a) => {
    if (!window.confirm(`Cancel appointment ${a.reference_number}?`)) return;
    setActionLoading(true);
    try {
      await apiService.cancelAppointment(a.id);
      show("Appointment cancelled.", "success");
      load();
    } catch (e) {
      show(getErrorMessage(e, "Could not cancel appointment."), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const openReschedule = (a) => {
    setRescheduleTarget(a);
    setRsDate(a.appointment_date);
    setRsTime("");
    setRsTimes([]);
    fetchTimes(a, a.appointment_date);
  };

  const fetchTimes = (a, date) => {
    setRsLoadingTimes(true);
    apiService
      .getAvailability({
        service_id: a.service,
        barber_id: a.barber,
        date,
      })
      .then((res) => setRsTimes(res.data.available_times || []))
      .catch(() => setRsTimes([]))
      .finally(() => setRsLoadingTimes(false));
  };

  const handleRsDateChange = (date) => {
    setRsDate(date);
    setRsTime("");
    if (rescheduleTarget) fetchTimes(rescheduleTarget, date);
  };

  const confirmReschedule = async () => {
    if (!rsDate || !rsTime) {
      show("Please select a new date and time.", "error");
      return;
    }
    setActionLoading(true);
    try {
      await apiService.rescheduleAppointment(rescheduleTarget.id, {
        appointment_date: rsDate,
        appointment_time: rsTime,
      });
      show("Appointment rescheduled successfully.", "success");
      setRescheduleTarget(null);
      load();
    } catch (e) {
      show(getErrorMessage(e, "Could not reschedule."), "error");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <PageBanner
        title="My Appointments"
        subtitle={`Manage all your bookings as ${user?.first_name || user?.username}.`}
      />
      <section className="section">
        <div className="container">
          {loading ? (
            <Loading label="Loading appointments..." />
          ) : appointments.length === 0 ? (
            <EmptyState
              icon="📅"
              title="No appointments yet"
              message="Book your first appointment and we'll show it here."
              action={<Link to="/booking" className="btn btn-gold btn-sm">Book Now</Link>}
            />
          ) : (
            appointments.map((a) => (
              <div className="appointment-card" key={a.id}>
                <div className="top">
                  <span className="ref">{a.reference_number}</span>
                  {badge(a.status)}
                </div>
                <div className="details">
                  <div className="item"><div className="k">Service</div><div className="v">{a.service_detail?.name}</div></div>
                  <div className="item"><div className="k">Barber</div><div className="v">{a.barber_detail?.name}</div></div>
                  <div className="item"><div className="k">Date</div><div className="v">{formatDate(a.appointment_date)}</div></div>
                  <div className="item"><div className="k">Time</div><div className="v">{formatTime(a.appointment_time)}</div></div>
                  <div className="item"><div className="k">Price</div><div className="v">{formatCurrency(a.service_detail?.price)}</div></div>
                  {a.notes && <div className="item"><div className="k">Notes</div><div className="v">{a.notes}</div></div>}
                </div>
                {a.status !== "CANCELLED" && a.status !== "COMPLETED" && (
                  <div className="actions">
                    <button
                      className="btn btn-dark btn-sm"
                      onClick={() => openReschedule(a)}
                      disabled={actionLoading}
                    >
                      Reschedule
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(a)}
                      disabled={actionLoading}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Reschedule modal */}
      <Modal
        open={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
      >
        {rescheduleTarget && (
          <>
            <h2 style={{ marginBottom: 6 }}>Reschedule Appointment</h2>
            <p className="sub" style={{ color: "var(--gray-dark)", marginBottom: 16 }}>
              {rescheduleTarget.service_detail?.name} with {rescheduleTarget.barber_detail?.name}
            </p>
            <div className="field">
              <label>New Date</label>
              <input
                type="date"
                className="input"
                min={todayISO}
                value={rsDate}
                onChange={(e) => handleRsDateChange(e.target.value)}
              />
            </div>
            <div className="field">
              <label>New Time</label>
              {rsLoadingTimes ? (
                <Loading label="Checking..." />
              ) : rsTimes.length ? (
                <div className="time-grid">
                  {rsTimes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`time-slot ${rsTime === t ? "selected" : ""}`}
                      onClick={() => setRsTime(t)}
                    >
                      {formatTime(t)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="form-note">No available times for this date.</p>
              )}
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
              <button className="btn btn-gold" onClick={confirmReschedule} disabled={actionLoading}>
                {actionLoading ? "Saving..." : "Confirm Reschedule"}
              </button>
              <button className="btn btn-dark" onClick={() => setRescheduleTarget(null)}>
                Cancel
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
