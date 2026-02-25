import { createContext, useContext, useState, useEffect } from "react";
import { authService } from "@/services/auth.service";

const AuthContext = createContext();

function parseJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodeURIComponent(escape(decoded)));
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const initialToken = authService.getToken();
  const [token, setToken] = useState(initialToken);
  const [user, setUser] = useState(() => {
    if (!initialToken) return null;
    const payload = parseJwt(initialToken);
    return payload ? { email: payload.user || payload.sub } : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedToken = authService.getToken();
    if (storedToken && storedToken !== token) {
      setToken(storedToken);
      const payload = parseJwt(storedToken);
      setUser(payload ? { email: payload.user || payload.sub } : null);
    }
  }, [token]);

  const login = (userObj, newToken) => {
    setToken(newToken || authService.getToken());
    if (newToken) {
      const payload = parseJwt(newToken);
      setUser(payload ? { email: payload.user || payload.sub } : userObj || null);
    } else {
      setUser(userObj || null);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
