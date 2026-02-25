import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "access_token";

export function RoleProtectedRoute({ children, requiredRole = "admin" }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has the required role
  // For now, we'll check if token contains admin role info
  // In a real app, you'd decode the JWT and check the role claim
  const token = localStorage.getItem(TOKEN_KEY);
  let userRole = "user"; // default

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userRole = payload.role || "user";
    } catch (e) {
      console.error("Failed to decode token:", e);
    }
  }

  if (userRole !== requiredRole) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="text-7xl mb-6">🔒</div>
        <p className="text-gray-900 text-3xl font-bold mb-3">Access Denied</p>
        <p className="text-gray-600 text-lg mb-10">You do not have permission to access this page.</p>
        <a href="#/" className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-8 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl text-lg uppercase">
          Back to Home
        </a>
      </div>
    );
  }

  return children;
}
