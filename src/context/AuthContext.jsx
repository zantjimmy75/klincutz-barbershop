import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  apiService,
  clearAuth,
  getStoredUser,
  saveAuth,
} from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // On mount, if we have a token, refresh the profile from the server.
  useEffect(() => {
    const init = async () => {
      if (getStoredUser() && localStorage.getItem("klc_access")) {
        try {
          const { data } = await apiService.getProfile();
          setUser(data);
          localStorage.setItem("klc_user", JSON.stringify(data));
        } catch {
          clearAuth();
          setUser(null);
        }
      }
      setInitializing(false);
    };
    init();
  }, []);

  const login = async (payload) => {
    setLoading(true);
    try {
      const { data } = await apiService.login(payload);
      saveAuth({ access: data.access, refresh: data.refresh, user: data.user });
      setUser(data.user);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await apiService.register(payload);
      // Auto-login after successful registration.
      const loginRes = await apiService.login({
        username: payload.username,
        password: payload.password,
      });
      const ldata = loginRes.data;
      saveAuth({ access: ldata.access, refresh: ldata.refresh, user: ldata.user });
      setUser(ldata.user);
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearAuth();
    setUser(null);
  };

  const updateProfile = async (payload) => {
    setLoading(true);
    try {
      const { data } = await apiService.updateProfile(payload);
      setUser(data);
      localStorage.setItem("klc_user", JSON.stringify(data));
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin: !!user?.is_staff || !!user?.is_superuser,
      loading,
      initializing,
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, loading, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
