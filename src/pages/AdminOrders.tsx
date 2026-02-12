import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import api from "../api/axios";
import { 
  FiSearch, FiFilter, FiChevronLeft, FiChevronRight, 
  FiEye, FiCheckCircle, FiXCircle, FiClock, FiTruck,
  FiPackage, FiCheck, FiRefreshCw
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface OrderItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  total: number;
  unit: string;
}

interface Order {
  id: number;
  invoice_id: string;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  amount: number;
  status: 'pending' | 'processing' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  payment_method: string;
  items: OrderItem[];
  payment_payload: any;
  created_at: string;
  updated_at: string;
}

interface PaginationData {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  data: Order[];
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

  const statusOptions = [
    { value: "all", label: "Tous les statuts", icon: FiFilter, color: "gray" },
    { value: "pending", label: "En attente", icon: FiClock, color: "yellow" },
    { value: "processing", label: "En traitement", icon: FiRefreshCw, color: "blue" },
    { value: "paid", label: "Payé", icon: FiCheckCircle, color: "green" },
    { value: "shipped", label: "Expédié", icon: FiTruck, color: "purple" },
    { value: "delivered", label: "Livré", icon: FiPackage, color: "indigo" },
    { value: "cancelled", label: "Annulé", icon: FiXCircle, color: "red" },
  ];

  useEffect(() => {
    console.log("📱 AdminOrders monté - Chargement initial");
    fetchOrders();
  }, [currentPage, searchTerm, selectedStatus]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log("🔄 Chargement commandes...");
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        per_page: "10"
      });
      
      if (searchTerm) params.append("search", searchTerm);
      if (selectedStatus !== "all") params.append("status", selectedStatus);
      
      const response = await api.get(`/admin/orders?${params.toString()}`);
      
      console.log("✅ Réponse commandes:", response.data);
      
      if (response.data && response.data.data) {
        setOrders(response.data.data);
        setPagination(response.data);
      } else if (response.data && Array.isArray(response.data)) {
        setOrders(response.data);
        setPagination({
          current_page: 1,
          last_page: 1,
          per_page: response.data.length,
          total: response.data.length,
          data: response.data
        });
      } else {
        setOrders([]);
        console.warn("⚠️ Format de réponse inattendu:", response.data);
      }
      
      setError(null);
    } catch (err: any) {
      console.error("❌ Erreur chargement commandes:", err);
      
      if (err.response?.status === 401) {
        setError("Session expirée. Veuillez vous reconnecter.");
        toast.error("Session expirée");
      } else {
        setError(err.response?.data?.message || "Erreur de chargement");
        toast.error("Erreur lors du chargement des commandes");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("🔍 Recherche:", searchTerm);
    setCurrentPage(1);
    fetchOrders();
  };

  const handleStatusUpdate = async (orderId: number, newStatus: Order['status']) => {
    try {
      setUpdatingStatus(orderId);
      console.log(`🔄 Mise à jour statut commande ${orderId} vers ${newStatus}`);
      
      const response = await api.put(`/admin/orders/${orderId}/status`, {
        status: newStatus
      });
      
      console.log("✅ Réponse mise à jour:", response.data);
      
      if (response.data?.success || response.status === 200) {
        toast.success(`✅ Statut mis à jour: ${getStatusLabel(newStatus)}`);
        
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderId ? { 
              ...order, 
              status: newStatus, 
              updated_at: new Date().toISOString() 
            } : order
          )
        );
        
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(prev => prev ? { 
            ...prev, 
            status: newStatus,
            updated_at: new Date().toISOString()
          } : null);
        }
      } else {
        throw new Error(response.data?.message || "Échec de la mise à jour");
      }
    } catch (err: any) {
      console.error("❌ Erreur mise à jour statut:", err);
      
      const errorMsg = err.response?.data?.message || 
                      err.response?.data?.errors?.status?.[0] || 
                      "Erreur lors de la mise à jour";
      
      toast.error(`❌ ${errorMsg}`);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const openOrderDetails = (order: Order) => {
    console.log("🔍 Ouverture détails commande:", order.id);
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const getStatusLabel = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option ? option.label : status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'paid': return 'bg-green-100 text-green-800 border border-green-200';
      case 'shipped': return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'delivered': return 'bg-indigo-100 text-indigo-800 border border-indigo-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border border-red-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    const Icon = statusOptions.find(opt => opt.value === status)?.icon || FiFilter;
    return <Icon className="inline mr-1" />;
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const calculateTotalItems = (items: OrderItem[]) => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  if (loading && orders.length === 0) {
    return (
      <AdminLayout pageTitle="Commandes" pageDescription="Gestion des commandes">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des commandes...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Commandes" pageDescription="Gestion des commandes">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Gestion des commandes</h1>
            <p className="text-gray-600">
              {pagination?.total || 0} commande{pagination?.total !== 1 ? 's' : ''} au total
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                console.log("🔄 Bouton actualisation cliqué");
                fetchOrders();
              }}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FiRefreshCw className="mr-2" />
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <FiSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par numéro ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </form>
          
          <div className="flex gap-4">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedStatus("all");
                setCurrentPage(1);
              }}
              className="flex items-center px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <FiFilter className="mr-2" />
              Réinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statusOptions.slice(1).map((status) => {
          const count = orders.filter(order => order.status === status.value).length;
          return (
            <div key={status.value} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg mr-3 ${
                  status.color === 'yellow' ? 'bg-yellow-100 text-yellow-600' :
                  status.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  status.color === 'green' ? 'bg-green-100 text-green-600' :
                  status.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                  status.color === 'indigo' ? 'bg-indigo-100 text-indigo-600' :
                  status.color === 'red' ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {getStatusIcon(status.value)}
                </div>
                <div>
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-sm text-gray-600">{status.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tableau des commandes */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Articles
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{order.invoice_id}</div>
                    <div className="text-sm text-gray-500">
                      {order.payment_method === 'mtn' ? 'MTN Money' : 
                       order.payment_method === 'moov' ? 'Moov Money' : 
                       'Carte'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{order.customer_name || 'Non renseigné'}</div>
                    <div className="text-sm text-gray-500">{order.customer_email}</div>
                    <div className="text-sm text-gray-500">{order.customer_phone}</div>
                  </td>
                  <td className="px-6 py-4 font-bold text-lg">
                    {order.amount.toLocaleString()} FCFA
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <FiPackage className="mr-2 text-gray-400" />
                      {calculateTotalItems(order.items || [])} article(s)
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      {/* Bouton Voir les détails */}
                      <button
                        onClick={() => openOrderDetails(order)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Voir les détails"
                      >
                        <FiEye />
                      </button>
                      
                      {/* Menu déroulant pour changer le statut */}
                      <div className="relative group">
                        <button
                          disabled={updatingStatus === order.id}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Changer le statut"
                        >
                          {updatingStatus === order.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                          ) : (
                            <FiRefreshCw />
                          )}
                        </button>
                        
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-10 border border-gray-200 hidden group-hover:block">
                          <div className="py-1">
                            {statusOptions.slice(1).map((status) => (
                              <button
                                key={status.value}
                                onClick={() => handleStatusUpdate(order.id, status.value as Order['status'])}
                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors disabled:opacity-50"
                                disabled={order.status === status.value || updatingStatus === order.id}
                              >
                                <div className="flex items-center">
                                  <span className={`mr-2 ${getStatusColor(status.value)}`}>
                                    {getStatusIcon(status.value)}
                                  </span>
                                  {status.label}
                                  {order.status === status.value && (
                                    <FiCheck className="ml-auto text-green-500" />
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && !loading && (
          <div className="text-center py-12">
            <FiPackage className="mx-auto text-gray-400 text-4xl mb-4" />
            <p className="text-gray-500 text-lg">Aucune commande trouvée</p>
            <p className="text-gray-400 mt-2">
              {searchTerm || selectedStatus !== "all" 
                ? "Essayez de modifier vos filtres de recherche" 
                : "Aucune commande n'a été passée pour le moment"}
            </p>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Page <span className="font-medium">{pagination.current_page}</span> sur{" "}
                <span className="font-medium">{pagination.last_page}</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={pagination.current_page === 1}
                  className="flex items-center px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  <FiChevronLeft className="mr-1" />
                  Précédent
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(pagination.last_page, prev + 1))}
                  disabled={pagination.current_page === pagination.last_page}
                  className="flex items-center px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Suivant
                  <FiChevronRight className="ml-1" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal détails de commande */}
      {showDetailsModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Commande #{selectedOrder.invoice_id}</h2>
                  <p className="text-gray-600">{formatDate(selectedOrder.created_at)}</p>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Informations client */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="font-bold text-lg mb-3">Informations client</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Nom:</span> {selectedOrder.customer_name || 'Non renseigné'}</p>
                    <p><span className="font-medium">Email:</span> {selectedOrder.customer_email}</p>
                    <p><span className="font-medium">Téléphone:</span> {selectedOrder.customer_phone}</p>
                    <p><span className="font-medium">Moyen de paiement:</span> {
                      selectedOrder.payment_method === 'mtn' ? 'MTN Money' : 
                      selectedOrder.payment_method === 'moov' ? 'Moov Money' : 
                      'Carte de crédit'
                    }</p>
                  </div>
                </div>

                {/* Résumé de la commande */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="font-bold text-lg mb-3">Résumé</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Sous-total:</span>
                      <span>{selectedOrder.amount.toLocaleString()} FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Frais de livraison:</span>
                      <span>0 FCFA</span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span>{selectedOrder.amount.toLocaleString()} FCFA</span>
                    </div>
                  </div>
                </div>

                {/* Statut */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="font-bold text-lg mb-3">Statut</h3>
                  <div className="mb-4">
                    <span className={`inline-flex items-center px-4 py-2 rounded-full text-lg font-medium ${getStatusColor(selectedOrder.status)}`}>
                      {getStatusIcon(selectedOrder.status)}
                      {getStatusLabel(selectedOrder.status)}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Changer le statut:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {statusOptions.slice(1).map((status) => (
                        <button
                          key={status.value}
                          onClick={() => handleStatusUpdate(selectedOrder.id, status.value as Order['status'])}
                          disabled={selectedOrder.status === status.value || updatingStatus === selectedOrder.id}
                          className={`
                            flex items-center justify-center px-3 py-2 rounded-lg border transition-all
                            ${selectedOrder.status === status.value 
                              ? 'bg-green-100 border-green-300 text-green-800 font-bold' 
                              : 'bg-white border-gray-300 hover:bg-gray-50'}
                            ${updatingStatus === selectedOrder.id ? 'opacity-50 cursor-not-allowed' : ''}
                          `}
                        >
                          <span className={`mr-2 ${getStatusColor(status.value)}`}>
                            {getStatusIcon(status.value)}
                          </span>
                          {status.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Articles de la commande */}
              <div className="mb-8">
                <h3 className="font-bold text-lg mb-4">Articles commandés</h3>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Produit
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Prix unitaire
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Quantité
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {(selectedOrder.items || []).map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-gray-500">Unité: {item.unit}</div>
                          </td>
                          <td className="px-6 py-4">
                            {item.price.toLocaleString()} FCFA
                          </td>
                          <td className="px-6 py-4">
                            {item.quantity}
                          </td>
                          <td className="px-6 py-4 font-medium">
                            {item.total.toLocaleString()} FCFA
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={3} className="px-6 py-4 text-right font-bold">
                          Total général:
                        </td>
                        <td className="px-6 py-4 font-bold text-lg">
                          {selectedOrder.amount.toLocaleString()} FCFA
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    console.log("🖨️ Impression commande:", selectedOrder.id);
                    window.print();
                  }}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Imprimer la commande
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;