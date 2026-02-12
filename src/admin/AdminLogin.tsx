// src/admin/AdminLogin.tsx - VERSION CORRIGÉE
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiLogIn, FiShoppingBag, FiArrowLeft } from "react-icons/fi";

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!email || !password) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    try {
      setLoading(true);
      const success = await login(email, password);
      
      if (success) {
        navigate("/admin/dashboard");
      } else {
        setError("Email ou mot de passe incorrect");
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError("Erreur de connexion. Vérifiez que Laravel est démarré (php artisan serve)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex flex-col items-center justify-center p-4">
      {/* Bouton Retour à la Boutique */}
      <div className="absolute top-6 left-6">
        <Link
          to="/"
          className="flex items-center gap-2 px-4 py-2 bg-white border border-emerald-200 text-emerald-700 rounded-lg hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-sm hover:shadow"
        >
          <FiArrowLeft className="text-emerald-600" />
          <span className="font-medium">Retour à la boutique</span>
        </Link>
      </div>

      {/* Header */}
      <div className="text-center mb-10">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center">
              <span className="text-emerald-600 font-bold text-2xl">AO</span>
            </div>
          </div>
        </div>
        
        {/* Titre - SIMPLIFIÉ (sans bg-clip-text qui cause problème) */}
        <h1 className="text-4xl font-bold text-emerald-700">
          AGRO OREMI
        </h1>
        <p className="text-gray-600 mt-3 text-lg">Administration</p>
        
        {/* Badge Sécurité */}
        <div className="inline-flex items-center gap-2 mt-5 px-5 py-2 bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-full">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">Accès sécurisé</span>
        </div>
      </div>

      {/* Carte de connexion */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden">
          {/* Header carte */}
          <div className="bg-gradient-to-r from-emerald-500 to-green-600 p-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiLogIn className="text-white text-2xl" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Connexion Admin</h2>
            <p className="text-emerald-100">Accès au tableau de bord</p>
          </div>

          {/* Formulaire */}
          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-600 text-sm text-center font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <FiMail className="text-emerald-500" />
                  Adresse email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@agrooremi.com"
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all"
                    required
                    disabled={loading}
                  />
                  <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              {/* Mot de passe */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <FiLock className="text-emerald-500" />
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-300 transition-all"
                    required
                    disabled={loading}
                  />
                  <FiLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition-colors text-sm"
                  >
                    {showPassword ? "Masquer" : "Afficher"}
                  </button>
                </div>
              </div>

              {/* Bouton de connexion */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-xl font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center group"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    <FiLogIn className="mr-2 text-lg" />
                    Se connecter
                  </>
                )}
              </button>
            </form>

            {/* Bouton Accès Boutique */}
            <div className="mt-8">
              <Link
                to="/"
                className="flex items-center justify-center gap-3 w-full py-3.5 border-2 border-emerald-200 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 hover:border-emerald-300 transition-all"
              >
                <FiShoppingBag className="text-emerald-600" />
                <span className="font-medium">Accéder à la boutique publique</span>
              </Link>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-500">
                © {new Date().getFullYear()} Agro Oremi • Administration
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Message d'erreur serveur */}
      {error.includes("Laravel") && (
        <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-xl max-w-md">
          <p className="text-amber-800 font-medium mb-2">⚠️ Serveur Laravel non détecté</p>
          <p className="text-amber-700 text-sm">
            Lancez dans un terminal : <code className="bg-amber-100 px-2 py-1 rounded">php artisan serve --port=8000</code>
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminLogin;