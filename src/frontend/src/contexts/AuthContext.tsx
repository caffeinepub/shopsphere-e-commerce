import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { createActorWithConfig } from "../config";
import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const STORAGE_KEY = "shopsphere_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setUser(JSON.parse(stored));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setIsLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string,
  ): Promise<string | null> => {
    try {
      const actor = await createActorWithConfig();
      const result = await actor.login(email, password);
      if (result.__kind__ === "ok") {
        const u: User = {
          id: result.ok.id.toString(),
          name: result.ok.name,
          email: result.ok.email,
          role: result.ok.role,
        };
        setUser(u);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
        return null;
      }
      return result.err;
    } catch {
      return "Login failed. Please try again.";
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<string | null> => {
    try {
      const actor = await createActorWithConfig();
      const result = await actor.register(name, email, password);
      if (result.__kind__ === "ok") {
        return await login(email, password);
      }
      return result.err;
    } catch {
      return "Registration failed. Please try again.";
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
