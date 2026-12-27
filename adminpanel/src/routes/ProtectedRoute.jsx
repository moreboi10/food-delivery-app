import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, role, roleLoading } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (roleLoading) {
    return (
      <div className="p-6 text-center" role="status">
        Verifying admin access...
      </div>
    );
  }
  if (role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }

  return children || <Outlet />;
}