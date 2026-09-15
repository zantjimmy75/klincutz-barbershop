import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Only lets staff/superusers access the admin dashboard. */
export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="page-loader">
        <div className="spinner"></div>
        <span>Loading...</span>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return children;
}
