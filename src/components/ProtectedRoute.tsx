// src/components/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  children: JSX.Element;
}

const ProtectedRoute = ({ children }: Props) => {
  const { admin, isLoading } = useAuth(); // ← Récupère isLoading

  if (isLoading) {
    // Affiche un loader pendant la vérification du token
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!admin) {
    // Redirige vers le login si non connecté
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default ProtectedRoute;