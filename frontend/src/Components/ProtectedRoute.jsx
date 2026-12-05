import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  // Login check
  if (!user || !user._id) {
    return <Navigate to="/login" replace />;
  }

  // Role check
  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin-dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;