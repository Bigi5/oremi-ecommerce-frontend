// src/pages/AdminDashboard.tsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { FiBox, FiSettings, FiHome, FiUsers, FiShoppingCart, FiPackage, FiDollarSign, FiUserPlus, FiEdit, FiTrash2, FiCheck, FiX } from "react-icons/fi";

// Interfaces
interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  unit: string;
  origin: string;
  image: string;
  in_stock: number;
  created_at: string;
  updated_at: string;
}

interface Order {
  id: number;
  order_number: string;
  customer_email: string;
  total_amount: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

const AdminDashboard: React.FC = () => {
  // États pour le dashboard
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [lowStockProducts, setLowStockProducts] = useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // États pour les autres pages
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    category: "",
    price: 0,
    unit: "kg",
    origin: "",
    image: "",
    in_stock: 1
  });
  
  const { logout } = useAuth();

  // 🔴 FONCTION POUR CHARGER LES DONNÉES SELON L'ONGLET
  const loadData = async (tab: string) => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      setError("Token non trouvé, veuillez vous reconnecter.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      switch(tab) {
        case "dashboard":
          const statsRes = await api.get("/admin/dashboard-stats", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setTotalProducts(statsRes.data?.total_products ?? 0);
          setLowStockProducts(statsRes.data?.products_low_stock ?? 0);
          setTotalOrders(statsRes.data?.total_orders ?? 0);
          setRecentProducts(statsRes.data?.recent_products ?? []);
          break;

        case "products":
          const productsRes = await api.get("/admin/products", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setAllProducts(productsRes.data?.products ?? []);
          break;

        case "orders":
          const ordersRes = await api.get("/admin/orders", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setAllOrders(ordersRes.data?.orders ?? []);
          break;

        case "users":
          const usersRes = await api.get("/admin/users", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setAllUsers(usersRes.data?.users ?? []);
          break;
      }
    } catch (err: any) {
      console.error(`Erreur chargement ${tab}:`, err);
      setError(err.response?.data?.message || `Erreur serveur ${tab}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeTab);
  }, [activeTab]);

  // 🔴 FONCTIONS CRUD POUR LES PRODUITS
  const handleCreateProduct = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const res = await api.post("/admin/products", newProduct, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Recharger la liste
      loadData("products");
      // Réinitialiser le formulaire
      setNewProduct({
        name: "", description: "", category: "", price: 0,
        unit: "kg", origin: "", image: "", in_stock: 1
      });
    } catch (err) {
      console.error("Erreur création produit:", err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: Order['status']) => {
    try {
      const token = localStorage.getItem("admin_token");
      await api.put(`/admin/orders/${orderId}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      loadData("orders"); // Recharger
    } catch (err) {
      console.error("Erreur mise à jour commande:", err);
    }
  };

  if (loading && activeTab === "dashboard") {
    return <div className="p-4 text-center">Chargement...</div>;
  }
  if (error) return <div className="p-4 text-center text-red-600">{error}</div>;

  return (
    <div className="flex min-h-screen bg-[#dad9dc] text-[#1a1a1a]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#145fad] text-white flex flex-col">
        <div className="p-6 text-2xl font-bold border-b border-[#042888]">
          Admin OREMI
        </div>
        <nav className="flex-1 mt-6">
          <ul>
            {[
              { key: "dashboard", label: "Dashboard", icon: <FiHome className="mr-3" /> },
              { key: "products", label: "Produits", icon: <FiBox className="mr-3" /> },
              { key: "orders", label: "Commandes", icon: <FiShoppingCart className="mr-3" /> },
              { key: "users", label: "Utilisateurs", icon: <FiUsers className="mr-3" /> },
              { key: "settings", label: "Paramètres", icon: <FiSettings className="mr-3" /> }
            ].map(item => (
              <li
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`px-6 py-3 hover:bg-[#042888] flex items-center cursor-pointer ${
                  activeTab === item.key ? "bg-[#042888]" : ""
                }`}
              >
                {item.icon} {item.label}
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* Header */}
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">
            {activeTab === "dashboard" && "Tableau de bord"}
            {activeTab === "products" && "Gestion des Produits"}
            {activeTab === "orders" && "Commandes"}
            {activeTab === "users" && "Utilisateurs"}
            {activeTab === "settings" && "Paramètres"}
          </h1>
          <button
            onClick={logout}
            className="bg-[#e64614] hover:bg-[#c73e12] text-white px-4 py-2 rounded shadow"
          >
            Déconnexion
          </button>
        </header>

        {/* 🔴 CONTENU DYNAMIQUE */}
        {activeTab === "dashboard" && (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="bg-green-600 text-white p-6 rounded-lg shadow-lg flex flex-col items-center">
                <FiPackage className="text-3xl mb-2" />
                <h2 className="text-lg font-semibold">Total Produits</h2>
                <p className="text-4xl font-bold">{totalProducts}</p>
              </div>
              <div className="bg-red-600 text-white p-6 rounded-lg shadow-lg flex flex-col items-center">
                <FiBox className="text-3xl mb-2" />
                <h2 className="text-lg font-semibold">Stock faible</h2>
                <p className="text-4xl font-bold">{lowStockProducts}</p>
              </div>
              <div className="bg-blue-600 text-white p-6 rounded-lg shadow-lg flex flex-col items-center">
                <FiShoppingCart className="text-3xl mb-2" />
                <h2 className="text-lg font-semibold">Commandes</h2>
                <p className="text-4xl font-bold">{totalOrders}</p>
              </div>
              <div className="bg-purple-600 text-white p-6 rounded-lg shadow-lg flex flex-col items-center">
                <FiDollarSign className="text-3xl mb-2" />
                <h2 className="text-lg font-semibold">Revenus</h2>
                <p className="text-4xl font-bold">
                  {allOrders
                    .filter(o => o.status === 'paid')
                    .reduce((sum, o) => sum + o.total_amount, 0)
                    .toLocaleString()} FCFA
                </p>
              </div>
            </div>

            {/* Derniers produits */}
            <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
              <h2 className="text-xl font-bold p-4 border-b border-gray-200">
                5 Derniers Produits
              </h2>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-[#145fad] text-white">
                  <tr>
                    <th className="px-6 py-3 text-left">ID</th>
                    <th className="px-6 py-3 text-left">Nom</th>
                    <th className="px-6 py-3 text-left">Prix</th>
                    <th className="px-6 py-3 text-left">Stock</th>
                    <th className="px-6 py-3 text-left">Créé le</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-100">
                      <td className="px-6 py-3">{product.id}</td>
                      <td className="px-6 py-3">{product.name}</td>
                      <td className="px-6 py-3">{product.price} FCFA</td>
                      <td className={`px-6 py-3 ${product.in_stock < 10 ? "text-red-600 font-bold" : ""}`}>
                        {product.in_stock}
                      </td>
                      <td className="px-6 py-3">
                        {new Date(product.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* 🔴 PAGE PRODUITS */}
        {activeTab === "products" && (
          <div className="space-y-6">
            {/* Formulaire d'ajout */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Ajouter un produit</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nom du produit"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="p-2 border rounded"
                />
                <input
                  type="text"
                  placeholder="Catégorie"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  className="p-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="Prix"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: +e.target.value})}
                  className="p-2 border rounded"
                />
                <select
                  value={newProduct.unit}
                  onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                  className="p-2 border rounded"
                >
                  <option value="kg">kg</option>
                  <option value="sac">sac</option>
                  <option value="tricycle">tricycle</option>
                  <option value="unité">unité</option>
                </select>
                <input
                  type="text"
                  placeholder="Image URL"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                  className="p-2 border rounded"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={newProduct.in_stock}
                  onChange={(e) => setNewProduct({...newProduct, in_stock: +e.target.value})}
                  className="p-2 border rounded"
                />
              </div>
              <textarea
                placeholder="Description"
                value={newProduct.description}
                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                className="w-full p-2 border rounded mt-4"
                rows={3}
              />
              <button
                onClick={handleCreateProduct}
                className="mt-4 bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
              >
                <FiUserPlus className="inline mr-2" /> Ajouter le produit
              </button>
            </div>

            {/* Liste des produits */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <h2 className="text-xl font-bold p-4 border-b border-gray-200">
                Tous les Produits ({allProducts.length})
              </h2>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-[#145fad] text-white">
                  <tr>
                    <th className="px-4 py-2 text-left">ID</th>
                    <th className="px-4 py-2 text-left">Nom</th>
                    <th className="px-4 py-2 text-left">Catégorie</th>
                    <th className="px-4 py-2 text-left">Prix</th>
                    <th className="px-4 py-2 text-left">Stock</th>
                    <th className="px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {allProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-100">
                      <td className="px-4 py-2">{product.id}</td>
                      <td className="px-4 py-2">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.unit}</div>
                      </td>
                      <td className="px-4 py-2">{product.category}</td>
                      <td className="px-4 py-2">{product.price.toLocaleString()} FCFA</td>
                      <td className={`px-4 py-2 font-bold ${
                        product.in_stock < 10 ? "text-red-600" : 
                        product.in_stock < 20 ? "text-orange-500" : "text-green-600"
                      }`}>
                        {product.in_stock}
                      </td>
                      <td className="px-4 py-2">
                        <button className="text-blue-600 hover:text-blue-800 mr-2">
                          <FiEdit />
                        </button>
                        <button className="text-red-600 hover:text-red-800">
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 🔴 PAGE COMMANDES */}
        {activeTab === "orders" && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h2 className="text-xl font-bold p-4 border-b border-gray-200">
              Commandes ({allOrders.length})
            </h2>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#145fad] text-white">
                <tr>
                  <th className="px-4 py-2 text-left">N° Commande</th>
                  <th className="px-4 py-2 text-left">Client</th>
                  <th className="px-4 py-2 text-left">Montant</th>
                  <th className="px-4 py-2 text-left">Statut</th>
                  <th className="px-4 py-2 text-left">Date</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {allOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-100">
                    <td className="px-4 py-2 font-medium">{order.order_number}</td>
                    <td className="px-4 py-2">{order.customer_email}</td>
                    <td className="px-4 py-2">{order.total_amount.toLocaleString()} FCFA</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        order.status === 'paid' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status === 'paid' ? 'Payée' :
                         order.status === 'pending' ? 'En attente' :
                         order.status === 'shipped' ? 'Expédiée' : 'Livrée'}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2 space-x-2">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'paid')}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          <FiCheck className="inline mr-1" /> Valider
                        </button>
                      )}
                      <button className="text-blue-600 hover:text-blue-800">
                        Détails
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 🔴 PAGE UTILISATEURS */}
        {activeTab === "users" && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h2 className="text-xl font-bold p-4 border-b border-gray-200">
              Utilisateurs ({allUsers.length})
            </h2>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-[#145fad] text-white">
                <tr>
                  <th className="px-4 py-2 text-left">ID</th>
                  <th className="px-4 py-2 text-left">Nom</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Inscrit le</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {allUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-100">
                    <td className="px-4 py-2">{user.id}</td>
                    <td className="px-4 py-2">{user.name}</td>
                    <td className="px-4 py-2">{user.email}</td>
                    <td className="px-4 py-2">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2">
                      <button className="text-red-600 hover:text-red-800">
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 🔴 PAGE PARAMÈTRES */}
        {activeTab === "settings" && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Paramètres du site</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-medium mb-2">Nom du site</label>
                <input type="text" className="w-full p-2 border rounded" defaultValue="Agro OREMI" />
              </div>
              <div>
                <label className="block font-medium mb-2">Email de contact</label>
                <input type="email" className="w-full p-2 border rounded" defaultValue="contact@oremi.com" />
              </div>
              <div>
                <label className="block font-medium mb-2">Téléphone</label>
                <input type="tel" className="w-full p-2 border rounded" defaultValue="+225 XX XX XX XX" />
              </div>
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Sauvegarder les paramètres
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;