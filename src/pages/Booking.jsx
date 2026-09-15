import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiService } from "../services/api";
import {
  formatCurrency,
  formatDate,
  formatTime,
  getErrorMessage,
} from "../services/format";
import { Loading, PageBanner } from "../components/ui";

export default function Booking() {
  const { user, isAuthenticated } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [serviceId, setServiceId] = useState(searchParams.get("service") || "");
  const [barberId, setBarberId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [notes, setNotes] = useState("");

  // Customer info (prefilled if logged in)
  const [customerInfo, setCustomerInfo] = useState({
    name: isAuthenticated ? user?.first_name + " " + user?.last_name : "",
    email: isAuthenticated ? user?.email : "",
    phone: isAuthenticated ? user?.phone : "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [validation, setValidation] = useState({});

  // Min date = today
  const today = new Date();
  const todayISO = today.toISOString().split("T")[0];

  useEffect(() => {
    const load = async () => {
      try {
        const [svc, bar] = await Promise.all([
          apiService.getServices({ active: true }),
          apiService.getBarbers({ active: true }),
        ]);
        setServices(svc.data.results || svc.data || []);
        setBarbers(bar.data.results || bar.data || []);
      } catch (e) {
        setError("Could not load booking options. Is the backend running?");
      } finally {
        setLoadingData(false);
      }
    };
    load();
  }, []);

  // Fetch available times whenever service/barber/date change.
  useEffect(() => {
    if (!serviceId || !barberId || !date) {
      setAvailableTimes([]);
      setTime("");
      return;
    }
    let active = true;
    setLoadingTimes(true);
    apiService
      .getAvailability({ service_id: serviceId, barber_id: barberId, date })
      .then((res) => {
        if (!active) return;
        setAvailableTimes(res.data.available_times || []);
        setTime("");
      })
      .catch(() => {
        if (active) {
          setAvailableTimes([]);
          setTime("");
        }
      })
      .finally(() => active && setLoadingTimes(false));
    return () => {
      active = false;
    };
  }, [serviceId, barberId, date]);

  const selectedService = useMemo(
    () => services.find((s) => String(s.id) === String(serviceId)),
    [services, serviceId]
  );
  const selectedBarber = useMemo(
    () => barbers.find((b) => String(b.id) === String(barberId)),
    [barbers, barberId]
  );

  const validate = () => {
    const errors = {};
    if (!serviceId) errors.service = "Please select a service.";
    if (!barberId) errors.barber = "Please select a barber.";
    if (!date) errors.date = "Please select a date.";
    if (!time) errors.time = "Please select a time.";
    if (!customerInfo.name) errors.name = "Please enter your name.";
    if (!customerInfo.email) errors.email = "Please enter your email.";
    if (!customerInfo.phone) errors.phone = "Please enter your phone number.";
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const errors = validate();
    setValidation(errors);
    if (Object.keys(errors).length) {
      show("Please fill in all required fields.", "error");
      return;
    }
    setSubmitting(true);
    try {
      // If not logged in, we still need an account to store the appointment.
      // We ask them to log in / register during booking via a prompt.
      if (!isAuthenticated) {
        show("Please log in or register to complete your booking.", "info");
        navigate("/login", { state: { from: `/booking?service=${serviceId}` } });
        setSubmitting(false);
        return;
      }
      const payload = {
        service: serviceId,
        barber: barberId,
        appointment_date: date,
        appointment_time: time,
        notes,
      };
      const { data } = await apiService.createAppointment(payload);
      setSuccess(data);
      show("Appointment booked successfully!", "success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const msg = getErrorMessage(err, "Booking failed. Please try again.");
      setError(msg);
      show(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return <Loading label="Loading booking options..." />;
  }

  // Success screen
  if (success) {
    return (
      <section className="section">
        <div className="container">
          <div className="card" style={{ maxWidth: 640, margin: "0 auto", padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>✅</div>
            <h2 style={{ color: "var(--success)", marginBottom: 8 }}>Appointment Booked Successfully</h2>
            <p style={{ color: "var(--gray-dark)", marginBottom: 20 }}>
              Your booking reference is:
            </p>
            <div
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "1.8rem",
                color: "var(--gold)",
                letterSpacing: 2,
                marginBottom: 20,
              }}
            >
              {success.reference_number}
            </div>
            <div className="card" style={{ background: "var(--charcoal)", padding: 20, textAlign: "left", marginBottom: 24 }}>
              <div className="summary-row"><span className="k">Service</span><span className="v">{success.service_detail?.name}</span></div>
              <div className="summary-row"><span className="k">Barber</span><span className="v">{success.barber_detail?.name}</span></div>
              <div className="summary-row"><span className="k">Date</span><span className="v">{formatDate(success.appointment_date)}</span></div>
              <div className="summary-row"><span className="k">Time</span><span className="v">{formatTime(success.appointment_time)}</span></div>
              <div className="summary-row"><span className="k">Price</span><span className="v">{formatCurrency(success.service_detail?.price)}</span></div>
              <div className="summary-row"><span className="k">Status</span><span className="v"><span className="badge badge-pending">Pending</span></span></div>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/appointments" className="btn btn-gold">View My Appointments</Link>
              <Link to="/" className="btn btn-outline">Back to Home</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageBanner
        title="Book an Appointment"
        subtitle="Choose your service, barber, and time. Only available slots are shown."
      />

      <section className="section">
        <div className="container">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="booking-layout">
            {/* ============ LEFT: selection steps ============ */}
            <div className="booking-steps">
              <h3>Booking Details</h3>

              <label className="step-label">1. Choose Service</label>
              <select
                className="select"
                value={serviceId}
                onChange={(e) => {
                  setServiceId(e.target.value);
                  setTime("");
                }}
              >
                <option value="">Select a service...</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {formatCurrency(s.price)} ({s.duration} min)
                  </option>
                ))}
              </select>
              {validation.service && <div className="field-error">{validation.service}</div>}

              <label className="step-label">2. Choose Barber</label>
              <select
                className="select"
                value={barberId}
                onChange={(e) => {
                  setBarberId(e.target.value);
                  setTime("");
                }}
              >
                <option value="">Select a barber...</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.specialty}
                  </option>
                ))}
              </select>
              {validation.barber && <div className="field-error">{validation.barber}</div>}

              <label className="step-label">3. Choose Date</label>
              <input
                type="date"
                className="input"
                min={todayISO}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime("");
                }}
              />
              {validation.date && <div className="field-error">{validation.date}</div>}

              <label className="step-label">4. Choose Time</label>
              {loadingTimes ? (
                <Loading label="Checking availability..." />
              ) : serviceId && barberId && date ? (
                availableTimes.length ? (
                  <div className="time-grid">
                    {availableTimes.map((t) => (
                      <button
                        type="button"
                        key={t}
                        className={`time-slot ${time === t ? "selected" : ""}`}
                        onClick={() => setTime(t)}
                      >
                        {formatTime(t)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="form-note">No available times for this selection. Try another date.</p>
                )
              ) : (
                <p className="form-note">Select a service, barber and date to see available times.</p>
              )}
              {validation.time && <div className="field-error">{validation.time}</div>}

              <label className="step-label">5. Contact Information</label>
              {isAuthenticated ? (
                <p className="form-note" style={{ marginBottom: 10 }}>
                  Booking as <strong>{user.first_name} {user.last_name}</strong> ({user.email})
                </p>
              ) : (
                <div className="alert alert-error">
                  You need to <Link to="/login" className="text-gold">log in</Link> or{" "}
                  <Link to="/register" className="text-gold">register</Link> to book.
                </div>
              )}

              <label className="step-label">6. Additional Notes (optional)</label>
              <textarea
                className="textarea"
                placeholder="Any preferences or special requests..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <button
                type="submit"
                className="btn btn-gold btn-block"
                disabled={submitting}
                style={{ marginTop: 20 }}
              >
                {submitting ? "Booking..." : "Confirm Booking"}
              </button>
            </div>

            {/* ============ RIGHT: summary ============ */}
            <div className="booking-summary">
              <h3>Booking Summary</h3>
              <div className="summary-row">
                <span className="k">Service</span>
                <span className="v">{selectedService?.name || "—"}</span>
              </div>
              <div className="summary-row">
                <span className="k">Duration</span>
                <span className="v">{selectedService ? `${selectedService.duration} min` : "—"}</span>
              </div>
              <div className="summary-row">
                <span className="k">Barber</span>
                <span className="v">{selectedBarber?.name || "—"}</span>
              </div>
              <div className="summary-row">
                <span className="k">Date</span>
                <span className="v">{date ? formatDate(date) : "—"}</span>
              </div>
              <div className="summary-row">
                <span className="k">Time</span>
                <span className="v">{time ? formatTime(time) : "—"}</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <span className="amount">{selectedService ? formatCurrency(selectedService.price) : "—"}</span>
              </div>
              <p className="form-note" style={{ marginTop: 14 }}>
                You'll receive a booking reference number after confirmation.
              </p>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
