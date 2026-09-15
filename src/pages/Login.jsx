import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/format";

export default function Login() {
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.username) errs.username = "Username is required.";
    if (!form.password) errs.password = "Password is required.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    setApiError(null);
    const res = await login(form);
    setSubmitting(false);
    if (res.success) {
      show("Welcome back! You're logged in.", "success");
      navigate(from);
    } else {
      const msg = getErrorMessage(res.error, "Invalid login. Please try again.");
      setApiError(msg);
      show(msg, "error");
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Welcome Back</h2>
        <p className="sub">Log in to manage your appointments and profile.</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <div className="field">
          <label>Username</label>
          <input
            className={`input ${errors.username ? "invalid" : ""}`}
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Enter your username"
            autoComplete="username"
          />
          {errors.username && <div className="field-error">{errors.username}</div>}
        </div>

        <div className="field">
          <label>Password</label>
          <input
            className={`input ${errors.password ? "invalid" : ""}`}
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          {errors.password && <div className="field-error">{errors.password}</div>}
        </div>

        <button className="btn btn-gold btn-block" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p className="form-note text-center mt-20">
          Don't have an account?{" "}
          <Link to="/register" className="btn-link">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
