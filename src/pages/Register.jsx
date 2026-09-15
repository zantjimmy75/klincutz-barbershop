import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/format";

export default function Register() {
  const { register } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    password: "",
    password2: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = "Username is required.";
    else if (form.username.length < 4) errs.username = "Username must be at least 4 characters.";
    if (!form.email.trim()) errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email.";
    if (!form.first_name.trim()) errs.first_name = "First name is required.";
    if (!form.last_name.trim()) errs.last_name = "Last name is required.";
    if (form.password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (form.password !== form.password2) errs.password2 = "Passwords do not match.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setApiError(null);
    if (Object.keys(errs).length) {
      show("Please correct the errors in the form.", "error");
      return;
    }
    setSubmitting(true);
    const res = await register(form);
    setSubmitting(false);
    if (res.success) {
      show("Account created successfully! Welcome to KLINCUTZ.", "success");
      navigate("/");
    } else {
      const msg = getErrorMessage(res.error, "Registration failed. Please try again.");
      setApiError(msg);
      show(msg, "error");
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        <p className="sub">Join KLINCUTZ and start booking your appointments online.</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <div className="field">
          <label>Username *</label>
          <input className={`input ${errors.username ? "invalid" : ""}`} name="username" value={form.username} onChange={handleChange} placeholder="Choose a username" autoComplete="username" />
          {errors.username && <div className="field-error">{errors.username}</div>}
        </div>

        <div className="field">
          <label>Email *</label>
          <input className={`input ${errors.email ? "invalid" : ""}`} name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <div className="field-error">{errors.email}</div>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div className="field">
            <label>First Name *</label>
            <input className={`input ${errors.first_name ? "invalid" : ""}`} name="first_name" value={form.first_name} onChange={handleChange} placeholder="First" />
            {errors.first_name && <div className="field-error">{errors.first_name}</div>}
          </div>
          <div className="field">
            <label>Last Name *</label>
            <input className={`input ${errors.last_name ? "invalid" : ""}`} name="last_name" value={form.last_name} onChange={handleChange} placeholder="Last" />
            {errors.last_name && <div className="field-error">{errors.last_name}</div>}
          </div>
        </div>

        <div className="field">
          <label>Phone</label>
          <input className="input" name="phone" value={form.phone} onChange={handleChange} placeholder="+234..." />
        </div>

        <div className="field">
          <label>Password *</label>
          <input className={`input ${errors.password ? "invalid" : ""}`} name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min. 8 characters" autoComplete="new-password" />
          {errors.password && <div className="field-error">{errors.password}</div>}
        </div>

        <div className="field">
          <label>Confirm Password *</label>
          <input className={`input ${errors.password2 ? "invalid" : ""}`} name="password2" type="password" value={form.password2} onChange={handleChange} placeholder="Repeat password" autoComplete="new-password" />
          {errors.password2 && <div className="field-error">{errors.password2}</div>}
        </div>

        <button className="btn btn-gold btn-block" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>

        <p className="form-note text-center mt-20">
          Already have an account?{" "}
          <Link to="/login" className="btn-link">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
