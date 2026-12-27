import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../features/auth/services/authService.js";
import { getCurrentUser } from "../services/userService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => authService.getToken() || "");
  const [email, setEmail] = useState(() => authService.getUserEmail() || "");
  const [restaurantId, setRestaurantId] = useState(
    () => localStorage.getItem("restaurantId") || "",
  );
  const [roleSession, setRoleSession] = useState(() => {
    const storedToken = authService.getToken() || "";
    return {
      token: storedToken,
      role: null,
      error: null,
      resolved: !storedToken,
    };
  });

  const updateRestaurantId = useCallback((id) => {
    const value = id || "";
    if (value) {
      localStorage.setItem("restaurantId", value);
    } else {
      localStorage.removeItem("restaurantId");
    }
    setRestaurantId(value);
  }, []);

  const login = useCallback(async (userEmail, password) => {
    const data = await authService.login(userEmail, password);
    let role = data.role;
    if (!role) {
      try {
        const user = await getCurrentUser();
        role = user.role;
      } catch (error) {
        authService.logout();
        updateRestaurantId("");
        throw error;
      }
    }
    if (!role) {
      authService.logout();
      updateRestaurantId("");
      throw new Error("Unable to determine your account role.");
    }
    authService.setRole(role);
    setToken(data.token);
    setEmail(data.email || userEmail);
    setRoleSession({
      token: data.token,
      role,
      error: null,
      resolved: true,
    });
    return { ...data, role };
  }, [updateRestaurantId]);

  const logout = useCallback(() => {
    authService.logout();
    updateRestaurantId("");
    setToken("");
    setEmail("");
    setRoleSession({ token: "", role: null, error: null, resolved: true });
    window.dispatchEvent(new Event("foodies:logout"));
  }, [updateRestaurantId]);

  useEffect(() => {
    if (!token || (roleSession.token === token && roleSession.resolved)) {
      return undefined;
    }

    let active = true;
    getCurrentUser()
      .then((user) => {
        if (!user?.role) {
          throw new Error("Your account could not be verified.");
        }
        if (active) {
          authService.setRole(user.role);
          const role = authService.getRole();
          if (!role) {
            throw new Error("Your account role could not be verified.");
          }
          setRoleSession({ token, role, error: null, resolved: true });
        }
      })
      .catch(() => {
        if (active) {
          logout();
          navigate("/login", { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [token, roleSession.token, roleSession.resolved, logout, navigate]);

  const updateSession = useCallback((session) => {
    if (session.token) {
      localStorage.setItem("token", session.token);
      setToken(session.token);
    }
    if (session.email) {
      localStorage.setItem("userEmail", session.email);
      setEmail(session.email);
    }
    if (session.role) {
      authService.setRole(session.role);
      setRoleSession({
        token: session.token || token,
        role: session.role,
        error: null,
        resolved: true,
      });
    }
    if (session.restaurantId) {
      updateRestaurantId(session.restaurantId);
    }
  }, [token, updateRestaurantId]);

  const value = useMemo(
    () => ({
      token,
      email,
      restaurantId,
      setRestaurantId: updateRestaurantId,
      role: roleSession.token === token ? roleSession.role : null,
      roleError: roleSession.token === token ? roleSession.error : null,
      roleLoading:
        Boolean(token) &&
        (roleSession.token !== token || !roleSession.resolved),
      isAuthenticated: Boolean(token),
      login,
      logout,
      updateSession,
    }),
    [token, email, restaurantId, roleSession, login, logout, updateSession, updateRestaurantId],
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
