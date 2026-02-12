// src/context/AuthContext.tsx - VERSION SANS PROFILE
import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

// Interface pour l'admin
interface AdminUser {
  id: string;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  is_admin: boolean;
}

interface AuthContextType {
  admin: boolean;
  user: AdminUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<boolean>(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Vérifier l'authentification au chargement
  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    
    if (token) {
      setAdmin(true);
      // On ne fetch plus le profil, on utilise les données du login
    }
    
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log("🔍 Tentative de login avec:", email);
      
      const res = await api.post<{ 
        message: string;
        admin: AdminUser;
        token: string;
      }>("/admin/login", { email, password });

      console.log("✅ Réponse API:", {
        status: res.status,
        hasToken: !!res.data.token,
        hasAdmin: !!res.data.admin,
        adminData: res.data.admin
      });

      if (res.data.token && res.data.admin) {
        localStorage.setItem("admin_token", res.data.token);
        setAdmin(true);
        setUser(res.data.admin); // Stocke les données du login
        setIsLoading(false);
        navigate("/admin/dashboard");
        return true;
      }
      
      setIsLoading(false);
      return false;
      
    } catch (err: any) {
      console.error("❌ Erreur de login:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    setAdmin(false);
    setUser(null);
    navigate("/admin/login");
  };

  return (
    <AuthContext.Provider value={{ 
      admin, 
      user,
      isLoading, 
      login, 
      logout
      // fetchUserProfile retiré
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}