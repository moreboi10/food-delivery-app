import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { authService } from "../features/auth/services/authService";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => authService.getToken());
  const [email, setEmail] = useState(() => authService.getUserEmail());
  const [role, setRole] = useState(null);
  const [roleLoading, setRoleLoading] = useState(
    () => Boolean(authService.getToken()),
  );
  const verifiedToken = useRef(null);

  useEffect(() => {
    if (!token || verifiedToken.current === token) {
      return undefined;
    }

    let active = true;
    apiRequest("/users/me")
      .then((user) => {
        if (!active) return;
        if (user?.role !== "ADMIN") {
          verifiedToken.current = null;
          authService.logout();
          setToken(null);
          setEmail(null);
          setRole(null);
          return;
        }
        verifiedToken.current = token;
        setRole(user.role);
      })
      .catch(() => {
        if (!active) return;
        verifiedToken.current = null;
        authService.logout();
        setToken(null);
        setEmail(null);
        setRole(null);
      })
      .finally(() => {
        if (active) setRoleLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (userEmail, password) => {
    const data = await authService.login(userEmail, password);
    let user;
    try {
      user = await apiRequest("/users/me");
    } catch (error) {
      authService.logout();
      throw error;
    }
    if (user?.role !== "ADMIN") {
      verifiedToken.current = null;
      authService.logout();
      throw new Error("This portal is restricted to Admin accounts.");
    }
    verifiedToken.current = data.token;
    setToken(data.token);
    setEmail(data.email || authService.getUserEmail());
    setRole(user.role);
    setRoleLoading(false);
    return data;
  }, []);

  const logout = useCallback(() => {
    verifiedToken.current = null;
    authService.logout();
    setToken(null);
    setEmail(null);
    setRole(null);
    setRoleLoading(false);
  }, []);

  const value = useMemo(
    () => ({
      token,
      email,
      role,
      roleLoading,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, email, role, roleLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
