import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "../components/common/Loader.jsx";

export default function RoleRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, role, roleError, roleLoading } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roleLoading) return <Loader label="Checking your account..." />;
  if (roleError) {
    return (
      <main className="container py-5">
        <p role="alert">{roleError}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Retry
        </button>
      </main>
    );
  }
  if (allowedRoles.includes(role)) return children;
  if (role === "RESTAURANT") {
    return <Navigate to="/restaurant/dashboard" replace />;
  }
  return <Navigate to="/" replace />;
}
