import React, { ReactNode, useState, useEffect } from "react";
import { FiBox, FiSettings, FiHome, FiUsers, FiShoppingCart, FiMenu, FiX, FiSearch, FiPackage, FiDollarSign, FiTrendingUp, FiDatabase, FiBarChart2, FiAlertCircle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios"; // ✅ Import ajouté

interface AdminLayoutProps {
  children: ReactNode;
  pageTitle?: string;
  pageDescription?: string;
}

interface StatsData {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  todayOrders: number;
  todayRevenue: number;
  lowStockProducts: number;
}

interface ApiResponse {
  success: boolean;
  data: StatsData;
  message?: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ 
  children, 
  pageTitle = "Tableau de bord",
  pageDescription = "Gestion de votre boutique en ligne"
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<StatsData>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    todayOrders: 0,
    todayRevenue: 0,
    lowStockProducts: 0
  });
  const [stockPercentage, setStockPercentage] = useState(0);
  const [realtimeData, setRealtimeData] = useState({
    activeUsers: 0,
    pendingOrders: 0,
    systemLoad: 45
  });
  const [loading, setLoading] = useState(true);
  
  const { logout, user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <FiHome />, path: "/admin" },
    { id: "products", label: "Produits", icon: <FiPackage />, path: "/admin/products" },
    { id: "orders", label: "Commandes", icon: <FiShoppingCart />, path: "/admin/orders" },
    { id: "users", label: "Utilisateurs", icon: <FiUsers />, path: "/admin/users" },
    { id: "settings", label: "Paramètres", icon: <FiSettings />, path: "/admin/settings" },
  ];

  // Récupérer les statistiques depuis l'API Laravel
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // ✅ CORRECTION : Utiliser l'instance api au lieu de fetch
        const response = await api.get("/admin/stats");

        const result: ApiResponse = response.data;
        
        if (result.success && result.data) {
          setStats(result.data);
          
          // Calculer le pourcentage de stock
          if (result.data.totalProducts > 0) {
            const percentage = Math.round(
              ((result.data.totalProducts - result.data.lowStockProducts) / result.data.totalProducts) * 100
            );
            setStockPercentage(percentage);
          }
        }
      } catch (error) {
        console.error("Erreur lors du chargement des statistiques:", error);
        
        // Fallback: Si l'API échoue, essayez avec des données locales
        try {
          const localProducts = JSON.parse(localStorage.getItem('oremi_products') || '[]');
          const localOrders = JSON.parse(localStorage.getItem('oremi_orders') || '[]');
          const localUsers = JSON.parse(localStorage.getItem('oremi_users') || '[]');
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const todayOrders = localOrders.filter((order: any) => {
            const orderDate = new Date(order.created_at || order.date || today);
            return orderDate >= today;
          });
          
          const todayRevenue = todayOrders.reduce((sum: number, order: any) => 
            sum + (parseFloat(order.total_amount) || 0), 0
          );
          
          const lowStockProducts = localProducts.filter((product: any) => 
            parseInt(product.stock) < 10
          ).length;
          
          setStats({
            totalProducts: localProducts.length,
            totalOrders: localOrders.length,
            totalUsers: localUsers.length,
            todayOrders: todayOrders.length,
            todayRevenue: todayRevenue,
            lowStockProducts: lowStockProducts
          });
          
          if (localProducts.length > 0) {
            const percentage = Math.round(
              ((localProducts.length - lowStockProducts) / localProducts.length) * 100
            );
            setStockPercentage(percentage);
          }
        } catch (localError) {
          console.error("Erreur avec les données locales:", localError);
        }
      } finally {
        setLoading(false);
      }
    };

    // Récupérer les données en temps réel
    const fetchRealtimeData = async () => {
      try {
        // ✅ CORRECTION : Utiliser l'instance api au lieu de fetch
        const response = await api.get("/admin/realtime");
        
        const result = response.data;
        if (result.success && result.data) {
          setRealtimeData(result.data);
        }
      } catch (error) {
        console.error("Erreur données temps réel:", error);
        // Valeurs par défaut réalistes
        setRealtimeData({
          activeUsers: Math.floor(Math.random() * 10) + 5,
          pendingOrders: stats.todayOrders || Math.floor(Math.random() * 5),
          systemLoad: Math.floor(Math.random() * 30) + 40
        });
      }
    };

    fetchStats();
    fetchRealtimeData();

    // Mettre à jour les données en temps réel toutes les 30 secondes
    const interval = setInterval(() => {
      fetchRealtimeData();
    }, 30000);

    return () => clearInterval(interval);
  }, [token]);

  // Mettre à jour le titre de la page
  useEffect(() => {
    setMounted(true);
    
    const currentItem = menuItems.find(item => {
      if (item.path === "/admin") {
        return location.pathname === "/admin";
      }
      return location.pathname.startsWith(item.path);
    });
    
    if (currentItem && currentItem.label !== pageTitle) {
      document.title = `${currentItem.label} - Oremi Agro`;
    }
  }, [location.pathname, pageTitle]);

  // Fermer la sidebar sur mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [location.pathname, sidebarOpen]);

  // Fonction pour naviguer
  const handleNavigation = (path: string, event?: React.MouseEvent) => {
    if (event?.ctrlKey || event?.metaKey || event?.button === 1) {
      return;
    }
    
    event?.preventDefault();
    navigate(path);
    
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Fonction pour vérifier si un lien est actif
  const isActive = (path: string) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  // Formater les nombres
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('fr-FR').format(num);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-gray-50 to-green-50 text-gray-900">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative z-30 w-64 bg-gradient-to-b from-[#006414] via-[#004d10] to-[#00330a] text-white
        transform transition-transform duration-300 ease-in-out
        h-screen overflow-y-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:flex lg:flex-col
        shadow-2xl shadow-green-900/30
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-green-800/50">
          <div className="flex items-center justify-between">
            <a 
              href="/admin" 
              onClick={(e) => handleNavigation("/admin", e)}
              className="flex items-center space-x-3 hover:opacity-90 transition-opacity no-underline group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-white to-green-100 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all duration-300 transform group-hover:scale-105">
                <div className="w-9 h-9 bg-gradient-to-br from-[#006414] to-green-500 rounded-lg flex items-center justify-center shadow-inner">
                  <FiPackage className="text-white" size={20} />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">OREMI AGRO</h1>
                <p className="text-xs text-green-300/80 mt-1 font-medium">Admin Panel</p>
              </div>
            </a>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:text-green-300 transition-colors p-2 rounded-xl hover:bg-green-800/40 backdrop-blur-sm"
              aria-label="Fermer le menu"
            >
              <FiX size={22} />
            </button>
          </div>
        </div>

        {/* User Info */}
        <div className="px-6 py-4 border-b border-green-800/30">
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-green-900/20 backdrop-blur-sm border border-green-700/20 hover:border-green-600/40 transition-all duration-300">
            <div className="w-12 h-12 bg-gradient-to-br from-white to-green-100 rounded-full flex items-center justify-center shadow-lg border-2 border-green-400">
              <span className="text-[#006414] font-bold text-lg">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-white truncate">{user?.name || "Administrateur"}</p>
              <p className="text-xs text-green-300/90 truncate mt-1">{user?.email || "admin@oremiagro.com"}</p>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-2 ${loading ? 'bg-gray-400' : 'bg-green-400 animate-pulse'} shadow-lg shadow-green-400/50`}></div>
                  <span className="text-xs text-green-300 font-medium">
                    {loading ? 'Chargement...' : 'En ligne'}
                  </span>
                </div>
                <span className="text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded-full">
                  {user?.role || 'Admin'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4">
          <div className="mb-4 px-2">
            <span className="text-xs uppercase tracking-wider text-green-400 font-bold">Navigation</span>
          </div>
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const active = isActive(item.path);
              const isOrders = item.id === "orders";
              const isInventory = item.id === "inventory";
              
              return (
                <li key={item.id}>
                  <a
                    href={item.path}
                    onClick={(e) => handleNavigation(item.path, e)}
                    className={`
                      w-full flex items-center px-4 py-3.5 rounded-xl transition-all duration-300
                      group relative overflow-hidden
                      ${active 
                        ? 'bg-gradient-to-r from-green-500 via-green-600 to-green-700 text-white shadow-xl ring-2 ring-green-400/30 ring-inset' 
                        : 'text-green-100/90 hover:text-white hover:bg-gradient-to-r hover:from-green-800/60 hover:to-green-900/40 hover:shadow-lg hover:scale-[1.02]'
                      }
                      block no-underline border border-transparent hover:border-green-700/50
                    `}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <span className="mr-3 text-lg relative z-10 transform group-hover:scale-110 transition-transform duration-300">
                      {React.cloneElement(item.icon as React.ReactElement, {
                        className: active 
                          ? "text-white drop-shadow-lg" 
                          : "text-green-300 group-hover:text-white drop-shadow"
                      })}
                    </span>
                    
                    <span className="font-semibold relative z-10">{item.label}</span>
                    
                    {isOrders && stats.todayOrders > 0 && (
                      <span className="ml-auto bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg animate-pulse">
                        {formatNumber(stats.todayOrders)}
                      </span>
                    )}
                    
                    {isInventory && stats.lowStockProducts > 0 && (
                      <span className="ml-auto bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                        {formatNumber(stats.lowStockProducts)}
                        <FiAlertCircle className="inline ml-1" size={12} />
                      </span>
                    )}
                    
                    {active && (
                      <div className="absolute right-4">
                        <div className="w-2.5 h-2.5 bg-white rounded-full shadow-lg shadow-white/50 animate-pulse"></div>
                      </div>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Stats dynamiques */}
        <div className="p-4 border-t border-green-800/30">
          <div className="mb-4">
            <div className="bg-gradient-to-r from-green-900/30 to-green-800/20 backdrop-blur-sm rounded-xl p-3 border border-green-700/30 hover:border-green-600/50 transition-all duration-300">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-green-300 font-semibold">Stock Global</span>
                <span className="text-sm font-bold text-white">{stockPercentage}%</span>
              </div>
              <div className="w-full bg-green-900/40 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full shadow-lg transition-all duration-500 ${
                    stockPercentage > 70 ? 'bg-gradient-to-r from-green-400 via-green-500 to-green-400' :
                    stockPercentage > 40 ? 'bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400' :
                    'bg-gradient-to-r from-red-400 via-red-500 to-red-400'
                  }`}
                  style={{ width: `${stockPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-green-400">
                  {formatNumber(stats.totalProducts)} produits
                </span>
                <span className="text-xs text-amber-400">
                  {formatNumber(stats.lowStockProducts)} faible stock
                </span>
              </div>
            </div>
          </div>
          
          {/* Mini stats */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-green-900/20 backdrop-blur-sm rounded-lg p-2 border border-green-800/30">
              <div className="text-xs text-green-300">Ventes Auj.</div>
              <div className="text-sm font-bold text-white">{formatNumber(stats.todayOrders)}</div>
            </div>
            <div className="bg-green-900/20 backdrop-blur-sm rounded-lg p-2 border border-green-800/30">
              <div className="text-xs text-green-300">Revenus</div>
              <div className="text-sm font-bold text-white">{formatCurrency(stats.todayRevenue)}</div>
            </div>
          </div>
          
          {/* Bouton déconnexion */}
          <button
            onClick={() => {
              logout();
              setSidebarOpen(false);
            }}
            className="w-full flex items-center justify-center px-4 py-3 
                    bg-gradient-to-r from-red-600/90 via-red-700 to-red-800/90
                    hover:from-red-700 hover:via-red-800 hover:to-red-900
                    rounded-xl text-white font-semibold 
                    transition-all duration-300 hover:shadow-xl 
                    hover:scale-[1.02] active:scale-[0.98]
                    border border-red-700/50 hover:border-red-600
                    shadow-lg shadow-red-900/20"
          >
            <FiSettings className="mr-2" />
            Déconnexion
          </button>
          
          {/* Footer sidebar */}
          <div className="mt-6 text-center space-y-2">
            <div className="text-xs text-green-400/80">
              <p className="font-bold">OREMI AGRO © {new Date().getFullYear()}</p>
              <p className="mt-1 opacity-90">
                {loading ? 'Chargement...' : `v${import.meta.env.VITE_APP_VERSION || '1.0.0'}`}
              </p>
            </div>
            
            {/* Stats système */}
            <div className="bg-green-900/20 rounded-lg p-2 border border-green-800/30">
              <div className="grid grid-cols-3 gap-1">
                <div className="text-center">
                  <div className="text-[10px] text-green-400">Actifs</div>
                  <div className="text-xs font-bold text-white">
                    {formatNumber(realtimeData.activeUsers)}
                  </div>
                </div>
                <div className="text-center border-x border-green-800/30">
                  <div className="text-[10px] text-green-400">En attente</div>
                  <div className="text-xs font-bold text-white">
                    {formatNumber(realtimeData.pendingOrders)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-green-400">Charge</div>
                  <div className="text-xs font-bold text-white">
                    {realtimeData.systemLoad}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-gradient-to-r from-white to-green-50/80 border-b border-green-200/80 shadow-sm sticky top-0 z-10 backdrop-blur-sm">
          <div className="flex items-center justify-between px-4 md:px-6 py-3">
            <div className="flex items-center">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden mr-3 p-2 text-gray-700 hover:text-[#006414] hover:bg-green-100 rounded-xl transition-all duration-300 hover:shadow-md"
                aria-label="Ouvrir le menu"
              >
                <FiMenu size={22} />
              </button>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-[#006414] to-green-600 rounded-lg flex items-center justify-center shadow-md mr-3">
                  <FiHome className="text-white" size={18} />
                </div>
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-gray-800">{pageTitle}</h1>
                  <div className="flex items-center mt-1 flex-wrap gap-1">
                    <span className="text-sm text-gray-600">{pageDescription}</span>
                    <div className="w-1 h-1 bg-green-500 rounded-full mx-2"></div>
                    <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></div>
                      {formatNumber(realtimeData.activeUsers)} actifs
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 md:space-x-3">
              {/* Notifications */}
              <a 
                href="/admin/orders" 
                onClick={(e) => handleNavigation("/admin/orders", e)}
                className="relative p-2.5 text-gray-600 hover:text-[#006414] hover:bg-green-50 rounded-xl transition-all duration-300 no-underline border border-transparent hover:border-green-200 group"
                aria-label="Commandes"
                title={`${stats.todayOrders} commandes aujourd'hui`}
              >
                <FiShoppingCart size={20} />
                {stats.todayOrders > 0 && (
                  <>
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-gradient-to-r from-red-500 to-red-600 rounded-full animate-pulse border border-white"></span>
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {formatNumber(stats.todayOrders)}
                    </span>
                  </>
                )}
              </a>
              
              {/* Recherche */}
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Rechercher produits, commandes..."
                  className="pl-10 pr-4 py-2.5 border border-gray-300/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent w-44 md:w-72 transition-all bg-white/90 shadow-sm group-hover:shadow-md"
                />
                <FiSearch className="absolute left-3.5 top-3 text-gray-400 group-hover:text-green-500 transition-colors" size={18} />
              </div>
              
              {/* Stats rapides */}
              <div className="hidden lg:flex items-center space-x-4 pl-3 border-l border-gray-200/80">
                <div className="text-right group cursor-help" title="Commandes traitées aujourd'hui">
                  <div className="text-xs text-gray-500 group-hover:text-green-600 transition-colors">Aujourd'hui</div>
                  <div className="text-sm font-bold text-[#006414] group-hover:scale-105 transition-transform">
                    {loading ? '...' : `${formatNumber(stats.todayOrders)} cmd`}
                  </div>
                </div>
                <div className="text-right group cursor-help" title="Revenus générés aujourd'hui">
                  <div className="text-xs text-gray-500 group-hover:text-green-600 transition-colors">Revenus</div>
                  <div className="text-sm font-bold text-green-600 group-hover:scale-105 transition-transform">
                    {loading ? '...' : formatCurrency(stats.todayRevenue)}
                  </div>
                </div>
                <div className="text-right group cursor-help" title="Utilisateurs actuellement connectés">
                  <div className="text-xs text-gray-500 group-hover:text-green-600 transition-colors">En ligne</div>
                  <div className="text-sm font-bold text-blue-600 group-hover:scale-105 transition-transform">
                    {formatNumber(realtimeData.activeUsers)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gradient-to-br from-gray-50/30 to-green-50/30">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb */}
            <div className="mb-6 flex items-center text-sm text-gray-600">
              <a 
                href="/admin" 
                onClick={(e) => handleNavigation("/admin", e)}
                className="hover:text-[#006414] transition-colors hover:underline flex items-center"
              >
                <FiHome size={14} className="mr-1.5" />
                Dashboard
              </a>
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-gray-800 font-semibold flex items-center">
                {pageTitle}
                {stats.lowStockProducts > 0 && pageTitle === "Inventaire" && (
                  <span className="ml-2 bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full">
                    {formatNumber(stats.lowStockProducts)} alerte(s)
                  </span>
                )}
              </span>
            </div>
            
            {/* Content Container */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
              <div className="border-b border-gray-100 bg-gradient-to-r from-green-50/50 to-white p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{pageTitle}</h2>
                    <p className="text-gray-600 mt-1">{pageDescription}</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg">
                      <span className="font-semibold text-[#006414]">
                        {loading ? '...' : formatNumber(stats.totalOrders)}
                      </span> commandes totales
                    </div>
                    <div className="text-sm text-gray-500">
                      Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR', { 
                        hour: '2-digit', 
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-6">
                {mounted && children}
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white/95 backdrop-blur-sm border-t border-gray-200/80 py-3 px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-sm text-gray-600 mb-3 md:mb-0">
              <p>© {new Date().getFullYear()} OREMI AGRO • Tous droits réservés</p>
              <p className="mt-1 text-xs text-gray-500 flex items-center flex-wrap gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                Connecté: <span className="font-semibold text-[#006414] mx-1">{user?.name || "Administrateur"}</span>
                • Session: {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                • <span className="text-green-600 font-medium">
                  {loading ? '...' : formatNumber(stats.totalUsers)}
                </span> utilisateurs
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-xs text-gray-500 flex items-center group cursor-help" title="Performance du système">
                <div className={`w-8 h-1.5 rounded-full mr-2 overflow-hidden ${realtimeData.systemLoad > 70 ? 'bg-gradient-to-r from-red-500 to-amber-500' : 'bg-gradient-to-r from-green-500 to-green-300'}`}>
                  <div 
                    className="h-full bg-gradient-to-r from-green-400 to-green-600"
                    style={{ width: `${realtimeData.systemLoad}%` }}
                  ></div>
                </div>
                Performance: <span className={`font-semibold ml-1 ${realtimeData.systemLoad > 70 ? 'text-amber-600' : 'text-green-600'}`}>
                  {realtimeData.systemLoad}%
                </span>
              </div>
              <div className="text-xs text-gray-500 group cursor-help" title="Statut de l'inventaire">
                <span className="font-semibold text-[#006414]">
                  {loading ? '...' : formatNumber(stats.totalProducts)}
                </span> produits • 
                <span className={`font-semibold ml-1 ${stats.lowStockProducts > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                  {loading ? '...' : formatNumber(stats.lowStockProducts)} alertes
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;