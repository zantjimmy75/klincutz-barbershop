import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiService } from "../services/api";
import { getErrorMessage } from "../services/format";
import { PageBanner } from "../components/ui";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { show } = useToast();

  const [info, setInfo] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    username: user?.username || "",
  });
  const [infoErrors, setInfoErrors] = useState({});
  const [infoSaving, setInfoSaving] = useState(false);

  const [pw, setPw] = useState({ old_password: "", new_password: "", new_password2: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);

  const handleInfo = (e) => setInfo((f) => ({ ...f, [e.target.name]: e.target.value }));
  const handlePw = (e) => setPw((f) => ({ ...f, [e.target.name]: e.target.value }));

  const saveInfo = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!info.first_name.trim()) errs.first_name = "First name is required.";
    if (!info.last_name.trim()) errs.last_name = "Last name is required.";
    if (!info.email.trim()) errs.email = "Email is required.";
    setInfoErrors(errs);
    if (Object.keys(errs).length) return;
    setInfoSaving(true);
    const res = await updateProfile({
      first_name: info.first_name,
      last_name: info.last_name,
      email: info.email,
      phone: info.phone,
    });
    setInfoSaving(false);
    if (res.success) show("Profile updated successfully!", "success");
    else show(getErrorMessage(res.error, "Could not update profile."), "error");
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pw.old_password) errs.old_password = "Current password is required.";
    if (pw.new_password.length < 8) errs.new_password = "New password must be at least 8 characters.";
    if (pw.new_password !== pw.new_password2) errs.new_password2 = "Passwords do not match.";
    setPwErrors(errs);
    if (Object.keys(errs).length) return;
    setPwSaving(true);
    try {
      const { data } = await apiService.changePassword(pw);
      show(data.message || "Password changed successfully!", "success");
      setPw({ old_password: "", new_password: "", new_password2: "" });
    } catch (err) {
      show(getErrorMessage(err, "Could not change password."), "error");
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <>
      <PageBanner title="My Profile" subtitle="Update your personal information and password." />
      <section className="section">
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="card" style={{ padding: 30, marginBottom: 30 }}>
            <h2 style={{ marginBottom: 6 }}>Personal Information</h2>
            <p style={{ color: "var(--gray-dark)", marginBottom: 20 }}>Username: {info.username}</p>

            <form onSubmit={saveInfo}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div className="field">
                  <label>First Name *</label>
                  <input className={`input ${infoErrors.first_name ? "invalid" : ""}`} name="first_name" value={info.first_name} onChange={handleInfo} />
                  {infoErrors.first_name && <div className="field-error">{infoErrors.first_name}</div>}
                </div>
                <div className="field">
                  <label>Last Name *</label>
                  <input className={`input ${infoErrors.last_name ? "invalid" : ""}`} name="last_name" value={info.last_name} onChange={handleInfo} />
                  {infoErrors.last_name && <div className="field-error">{infoErrors.last_name}</div>}
                </div>
              </div>
              <div className="field">
                <label>Email *</label>
                <input className={`input ${infoErrors.email ? "invalid" : ""}`} name="email" type="email" value={info.email} onChange={handleInfo} />
                {infoErrors.email && <div className="field-error">{infoErrors.email}</div>}
              </div>
              <div className="field">
                <label>Phone</label>
                <input className="input" name="phone" value={info.phone} onChange={handleInfo} placeholder="+234..." />
              </div>
              <button className="btn btn-gold" disabled={infoSaving}>
                {infoSaving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>

          <div className="card" style={{ padding: 30 }}>
            <h2 style={{ marginBottom: 20 }}>Change Password</h2>
            <form onSubmit={savePassword}>
              <div className="field">
                <label>Current Password *</label>
                <input className={`input ${pwErrors.old_password ? "invalid" : ""}`} name="old_password" type="password" value={pw.old_password} onChange={handlePw} autoComplete="current-password" />
                {pwErrors.old_password && <div className="field-error">{pwErrors.old_password}</div>}
              </div>
              <div className="field">
                <label>New Password *</label>
                <input className={`input ${pwErrors.new_password ? "invalid" : ""}`} name="new_password" type="password" value={pw.new_password} onChange={handlePw} autoComplete="new-password" />
                {pwErrors.new_password && <div className="field-error">{pwErrors.new_password}</div>}
              </div>
              <div className="field">
                <label>Confirm New Password *</label>
                <input className={`input ${pwErrors.new_password2 ? "invalid" : ""}`} name="new_password2" type="password" value={pw.new_password2} onChange={handlePw} autoComplete="new-password" />
                {pwErrors.new_password2 && <div className="field-error">{pwErrors.new_password2}</div>}
              </div>
              <button className="btn btn-gold" disabled={pwSaving}>
                {pwSaving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
