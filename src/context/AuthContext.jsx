
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  updateUserProfile,
  logoutUser,
} from "../services/auth.service";

import { auth } from "../config/firebase";

const AuthContext = createContext(null);

const getResponseData = (response) => response?.data ?? response;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    const result = getResponseData(response);

    if (!result?.user) {
      throw new Error("Invalid authentication response");
    }

    setUser(result.user);
    return result.user;
  };

  const register = async (userData) => {
    const result = await registerUser(userData);
    setUser(null);
    return result;
  };

  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) {
      setUser(null);
      return null;
    }

    try {
      const response = await getCurrentUser();
      const currentUser = getResponseData(response);

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      await logoutUser();
      setUser(null);
      return null;
    }
  }, []);

  const updateProfile = async (profileData) => {
    const response = await updateUserProfile(profileData);
    const updatedUser = getResponseData(response);

    setUser(updatedUser);
    return updatedUser;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        await auth.authStateReady();

        if (auth.currentUser) {
          const response = await getCurrentUser();
          const currentUser = getResponseData(response);

          if (mounted) setUser(currentUser);
        }
      } catch (error) {
        // Keep the session when the server is only asleep or unreachable.
        if ([401, 403].includes(error.response?.status)) await logoutUser();

        if (mounted) setUser(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
    }),
    [user, isLoading, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
