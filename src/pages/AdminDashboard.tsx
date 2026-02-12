import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import api from "../api/axios";
import { 
  FiBox, FiPackage, FiShoppingCart, FiUsers, 
  FiDollarSign, FiTrendingUp, FiAlertCircle,
  FiRefreshCw
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface Product {
  id: number;
  name: string;
  price: number;
  in_stock: number;
  category: string;
  created_at: string;
}

interface Order {
  id: number;
  invoice_id: string;
  customer_email: string;
  amount: number;
  status: string;
  created_at: string;
}

interface DashboardStats {
  total_products: number;
  total_orders: number;
  total_revenue: number;
  pending_orders: number;
  low_stock_products: number;
  total_customers: number;
  recent_products: Product[];
  recent_orders: Order[];
}

const AdminDashboard: React.FC = () => {
  // État initial avec des valeurs par défaut
  const [stats, setStats] = useState<DashboardStats>({
    total_products: 0,
    total_orders: 0,
    total_revenue: 0,
    pending_orders: 0,
    low_stock_products: 0,
    total_customers: 0,
    recent_products: [],
    recent_orders: []
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("admin_token");
      
      if (!token) {
        setError("Token non trouvé. Veuillez vous reconnecter.");
        setLoading(false);
        return;
      }
      
      console.log("📡 Envoi requête dashboard...");
      console.log("URL:", api.defaults.baseURL + "/admin/dashboard-stats");
      
      const response = await api.get("/admin/dashboard-stats", {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Accept': 'application/json'
        },
        withCredentials: true,
      });
      
      console.log("✅ Réponse dashboard:", response.data);
      
      // S'assurer que toutes les propriétés existent
      setStats({
        total_products: response.data.total_products || 0,
        total_orders: response.data.total_orders || 0,
        total_revenue: response.data.total_revenue || 0,
        pending_orders: response.data.pending_orders || 0,
        low_stock_products: response.data.low_stock_products || 0,
        total_customers: response.data.total_customers || 0,
        recent_products: response.data.recent_products || [],
        recent_orders: response.data.recent_orders || []
      });
      
      setError(null);
    } catch (err: any) {
      console.error("❌ Erreur détaillée:", {
        message: err.message,
        code: err.code,
        status: err.response?.status,
        data: err.response?.data
      });
      
      setError(err.response?.data?.message || "Erreur de connexion au serveur. Vérifiez que Laravel est démarré.");
      toast.error("Impossible de charger les données du dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardStats();
  };

  const statCards = [
    {
      title: "Produits Totaux",
      value: stats.total_products,
      icon: <FiBox className="text-3xl" />,
      color: "bg-gradient-to-r from-blue-500 to-blue-600",
    },
    {
      title: "Commandes",
      value: stats.total_orders,
      icon: <FiShoppingCart className="text-3xl" />,
      color: "bg-gradient-to-r from-green-500 to-green-600",
    },
    {
      title: "Revenu Total",
      value: `${stats.total_revenue.toLocaleString()} FCFA`,
      icon: <FiDollarSign className="text-3xl" />,
      color: "bg-gradient-to-r from-purple-500 to-purple-600",
    },
    {
      title: "Stock Faible",
      value: stats.low_stock_products,
      icon: <FiAlertCircle className="text-3xl" />,
      color: "bg-gradient-to-r from-red-500 to-red-600",
    },
  ];

  // ⭐⭐⭐ CORRECTION 1 ⭐⭐⭐
  if (loading) {
    return (
      <AdminLayout 
        pageTitle="Tableau de bord" 
        pageDescription="Chargement..."
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement du dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // ⭐⭐⭐ CORRECTION 2 ⭐⭐⭐
  if (error) {
    return (
      <AdminLayout 
        pageTitle="Erreur" 
        pageDescription="Problème de chargement du dashboard"
      >
        <ToastContainer />
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <div className="flex items-center">
              <FiAlertCircle className="text-red-500 mr-3" size={24} />
              <div>
                <p className="text-red-700 font-bold">Erreur de chargement</p>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <FiAlertCircle className="text-gray-400 text-5xl mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Impossible de charger le dashboard</h2>
            <p className="text-gray-600 mb-6">
              Vérifiez que votre serveur Laravel est en cours d'exécution.
            </p>
            
            <div className="space-y-4 max-w-md mx-auto">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center justify-center w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {refreshing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Vérification...
                  </>
                ) : (
                  <>
                    <FiRefreshCw className="mr-2" />
                    Réessayer
                  </>
                )}
              </button>
              
              <div className="text-sm text-gray-500">
                <p className="font-medium mb-2">Vérifiez :</p>
                <ol className="list-decimal list-inside text-left space-y-1">
                  <li>Le serveur Laravel est démarré (php artisan serve)</li>
                  <li>Vous êtes connecté en tant qu'admin</li>
                  <li>L'URL API est correcte</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout 
      pageTitle="Tableau de bord" 
      pageDescription="Vue d'ensemble de votre boutique"
    >
      <ToastContainer />
      
      {/* En-tête avec bouton d'actualisation */}
      <div className="flex justify-between items-center mb-8">
      
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          {refreshing ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
          ) : (
            <FiRefreshCw className="mr-2" />
          )}
          Actualiser
        </button>
      </div>

      {/* Statistiques en haut */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div 
            key={index}
            className={`${card.color} text-white rounded-xl shadow-lg p-6`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm opacity-90">{card.title}</p>
                <p className="text-3xl font-bold mt-2">{card.value}</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Produits récents */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-xl font-bold flex items-center">
              <FiBox className="mr-2" />
              Produits récemment ajoutés
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Produit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prix
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.recent_products && stats.recent_products.length > 0 ? (
                  stats.recent_products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.category}</div>
                      </td>
                      <td className="px-6 py-4">
                        {product.price.toLocaleString()} FCFA
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          product.in_stock > 10 
                            ? 'bg-green-100 text-green-800' 
                            : product.in_stock > 0 
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                        }`}>
                          {product.in_stock} unités
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      Aucun produit récent
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Commandes récentes */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-xl font-bold flex items-center">
              <FiShoppingCart className="mr-2" />
              Commandes récentes
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Commande
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Montant
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.recent_orders && stats.recent_orders.length > 0 ? (
                  stats.recent_orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{order.invoice_id}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(order.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {order.customer_email}
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {order.amount.toLocaleString()} FCFA
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      Aucune commande récente
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Résumé */}
      <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <FiTrendingUp className="mr-2" />
          Résumé des performances
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 border rounded-lg">
            <p className="text-sm text-gray-600">Commandes en attente</p>
            <p className="text-3xl font-bold text-yellow-600">{stats.pending_orders}</p>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <p className="text-sm text-gray-600">Total clients</p>
            <p className="text-3xl font-bold text-blue-600">{stats.total_customers}</p>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <p className="text-sm text-gray-600">Produits en stock faible</p>
            <p className="text-3xl font-bold text-red-600">{stats.low_stock_products}</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;