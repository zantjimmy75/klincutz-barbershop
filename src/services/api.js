/**
 * Centralized Axios configuration for KLINCUTZ BARBERSHOP.
 * All API communication goes through this module.
 * Do NOT scatter API URLs throughout components.
 */
import axios from "axios";

// Base URL for all API calls.
// Uses relative "/api" which the Vite dev server proxies to Django.
// For production, set VITE_API_URL (e.g. https://your-domain.com/api).
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

export const TOKEN_KEYS = {
  access: "klc_access",
  refresh: "klc_refresh",
  user: "klc_user",
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// --- Request interceptor: attach JWT access token automatically ----------
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEYS.access);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Response interceptor: refresh token on 401 and retry ---------------
let refreshPromise = null;

const tryRefresh = async () => {
  const refresh = localStorage.getItem(TOKEN_KEYS.refresh);
  if (!refresh) return null;
  try {
    const { data } = await axios.post(`${BASE_URL}/auth/refresh/`, {
      refresh,
    });
    localStorage.setItem(TOKEN_KEYS.access, data.access);
    return data.access;
  } catch (e) {
    clearAuth();
    return null;
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthRequest =
      original?.url?.includes("/auth/login/") ||
      original?.url?.includes("/auth/refresh/") ||
      original?.url?.includes("/auth/register/");

    if (error.response?.status === 401 && !original._retry && !isAuthRequest) {
      original._retry = true;
      refreshPromise = refreshPromise || tryRefresh();
      const newToken = await refreshPromise;
      refreshPromise = null;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth helpers ----------------------------------------------------------
export const getAccessToken = () => localStorage.getItem(TOKEN_KEYS.access);
export const getRefreshToken = () => localStorage.getItem(TOKEN_KEYS.refresh);

export const saveAuth = ({ access, refresh, user }) => {
  localStorage.setItem(TOKEN_KEYS.access, access);
  localStorage.setItem(TOKEN_KEYS.refresh, refresh);
  localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(user));
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(TOKEN_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEYS.access);
  localStorage.removeItem(TOKEN_KEYS.refresh);
  localStorage.removeItem(TOKEN_KEYS.user);
};

// --- Reusable API functions -------------------------------------------------
export const apiService = {
  // Auth
  register: (payload) => api.post("/auth/register/", payload),
  login: (payload) => api.post("/auth/login/", payload),
  getProfile: () => api.get("/auth/profile/"),
  updateProfile: (payload) => api.patch("/auth/profile/", payload),
  changePassword: (payload) => api.post("/auth/change-password/", payload),

  // Services
  getServices: (params) => api.get("/services/", { params }),
  getService: (id) => api.get(`/services/${id}/`),
  createService: (payload) => api.post("/services/", payload),
  updateService: (id, payload) => api.patch(`/services/${id}/`, payload),
  deleteService: (id) => api.delete(`/services/${id}/`),

  // Barbers
  getBarbers: (params) => api.get("/barbers/", { params }),
  getBarber: (id) => api.get(`/barbers/${id}/`),
  createBarber: (payload) => api.post("/barbers/", payload),
  updateBarber: (id, payload) => api.patch(`/barbers/${id}/`, payload),
  deleteBarber: (id) => api.delete(`/barbers/${id}/`),

  // Appointments
  getMyAppointments: (params) => api.get("/appointments/", { params }),
  createAppointment: (payload) => api.post("/appointments/", payload),
  cancelAppointment: (id) => api.post(`/appointments/${id}/cancel/`),
  rescheduleAppointment: (id, payload) => api.post(`/appointments/${id}/reschedule/`, payload),
  getAvailability: (params) => api.get("/appointments/availability/", { params }),

  // Admin appointments
  getAdminAppointments: (params) => api.get("/appointments/admin/", { params }),
  setAppointmentStatus: (id, payload) => api.post(`/appointments/admin/${id}/set_status/`, payload),
  getAdminStats: () => api.get("/appointments/admin/stats/"),

  // Products
  getProducts: (params) => api.get("/products/", { params }),
  createProduct: (payload) => api.post("/products/", payload),
  updateProduct: (id, payload) => api.patch(`/products/${id}/`, payload),
  deleteProduct: (id) => api.delete(`/products/${id}/`),

  // Gallery
  getGallery: (params) => api.get("/gallery/", { params }),
  createGalleryItem: (payload) => api.post("/gallery/", payload),
  deleteGalleryItem: (id) => api.delete(`/gallery/${id}/`),

  // Contact
  submitContact: (payload) => api.post("/contact/", payload),

  // Admin users
  getUsers: (params) => api.get("/auth/users/", { params }),
};

export default api;
