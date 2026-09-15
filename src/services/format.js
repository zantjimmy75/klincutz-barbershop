/** Formatting + validation helpers used across the app. */

export const formatCurrency = (value) => {
  const n = Number(value || 0);
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(n);
};

export const formatDate = (dateString) => {
  if (!dateString) return "—";
  const d = new Date(dateString);
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatTime = (timeString) => {
  if (!timeString) return "—";
  const [h, m] = timeString.split(":");
  let hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${m} ${ampm}`;
};

export const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === "";

/** Lightweight email validation. */
export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const mediaUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const base = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace("/api", "")
    : "";
  return `${base}${path}`;
};

export const getErrorMessage = (error, fallback = "Something went wrong.") => {
  if (error?.response?.data) {
    const data = error.response.data;
    if (typeof data === "string") return data;
    if (data.detail) return data.detail;
    // Collect field errors into readable text.
    const keys = Object.keys(data);
    if (keys.length) {
      const first = data[keys[0]];
      const val = Array.isArray(first) ? first[0] : first;
      if (typeof val === "string") return val;
      return fallback;
    }
    return fallback;
  }
  if (error?.code === "ERR_NETWORK") {
    return "Network error. Please check that the server is running and try again.";
  }
  if (error?.message) return error.message;
  return fallback;
};
