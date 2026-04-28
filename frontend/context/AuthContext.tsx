"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { User, AuthResponse } from "@/types";
import {
  saveToken,
  saveUser,
  getToken,
  getStoredUser,
  clearAuth,
  isTokenValid,
} from "@/lib/auth";
import api, { getErrorMessage } from "@/lib/api";

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  role?: "USER" | "RECRUITER";
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Fournit le contexte d'authentification à toute l'application */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  /** Initialise l'état depuis le localStorage au chargement */
  useEffect(() => {
    const token = getToken();
    const storedUser = getStoredUser();
    if (token && storedUser && isTokenValid(token)) {
      setUser(storedUser);
    } else {
      clearAuth();
    }
    setIsLoading(false);
  }, []);

  /** Connecte l'utilisateur et redirige selon son rôle */
  const login = useCallback(
    async (data: LoginData): Promise<void> => {
      const response = await api.post<AuthResponse>("/auth/login", data);
      const { accessToken, user: authUser } = response.data;
      saveToken(accessToken);
      saveUser(authUser);
      setUser(authUser);
      router.push(authUser.role === "RECRUITER" ? "/recruiter" : "/dashboard");
    },
    [router]
  );

  /** Inscrit l'utilisateur et redirige selon son rôle */
  const register = useCallback(
    async (data: RegisterData): Promise<void> => {
      const response = await api.post<AuthResponse>("/auth/register", data);
      const { accessToken, user: authUser } = response.data;
      saveToken(accessToken);
      saveUser(authUser);
      setUser(authUser);
      router.push(authUser.role === "RECRUITER" ? "/recruiter" : "/dashboard");
    },
    [router]
  );

  /** Déconnecte l'utilisateur */
  const logout = useCallback((): void => {
    clearAuth();
    setUser(null);
    router.push("/");
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook pour accéder au contexte d'authentification */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  }
  return context;
}

export { getErrorMessage };
