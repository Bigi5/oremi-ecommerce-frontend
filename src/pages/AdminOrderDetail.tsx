// src/pages/AdminOrderDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface OrderItem {
  id?: number;
  product_id?: number;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  invoice_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  amount: number;
  status: string;
  payment_method: string;
  notes: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

const AdminOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/admin/orders/${id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        }
      );
      
      console.log('API Response:', response.data);
      
      if (response.data.success) {
        setOrder(response.data.data);
      } else {
        setError(response.data.message || 'Erreur lors du chargement des données');
      }
    } catch (err: any) {
      console.error('Error fetching order:', err);
      setError(
        err.response?.data?.message || 
        err.message || 
        'Erreur de connexion au serveur'
      );
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (newStatus: string) => {
    if (!confirm(`Voulez-vous vraiment changer le statut en "${getStatusText(newStatus)}" ?`)) {
      return;
    }

    try {
      setUpdating(true);
      const token = localStorage.getItem('admin_token');
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/admin/orders/${id}/status`,
        { status: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        setOrder(prev => prev ? { ...prev, status: newStatus } : null);
        alert('✅ Statut mis à jour avec succès');
      }
    } catch (err: any) {
      console.error('Error updating status:', err);
      alert('❌ Erreur lors de la mise à jour du statut');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      'pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'processing': 'bg-blue-100 text-blue-800 border-blue-300',
      'paid': 'bg-indigo-100 text-indigo-800 border-indigo-300',
      'shipped': 'bg-purple-100 text-purple-800 border-purple-300',
      'delivered': 'bg-green-100 text-green-800 border-green-300',
      'cancelled': 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      'pending': 'En attente',
      'processing': 'En traitement',
      'paid': 'Payée',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };
    return statusMap[status] || status;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateItemTotal = (item: OrderItem): number => {
    return item.quantity * item.price;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des détails de la commande...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-red-800 font-bold text-lg mb-2">Erreur</h2>
          <p className="text-red-700 mb-4">{error}</p>
          <div className="flex space-x-4">
            <button 
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
              onClick={() => navigate('/admin/orders')}
            >
              ← Retour à la liste
            </button>
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              onClick={fetchOrder}
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h2 className="text-yellow-800 font-bold text-lg mb-2">Commande non trouvée</h2>
          <p className="text-yellow-700 mb-4">La commande demandée n'existe pas ou a été supprimée.</p>
          <button 
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            onClick={() => navigate('/admin/orders')}
          >
            Retour à la liste des commandes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div className="flex items-center mb-4 md:mb-0">
          <button 
            className="flex items-center text-gray-600 hover:text-gray-900 mr-4"
            onClick={() => navigate('/admin/orders')}
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Commande #{order.invoice_id || order.id}
            </h1>
            <p className="text-gray-600">
              Créée le {formatDate(order.created_at)}
            </p>
          </div>
        </div>

        {/* Sélecteur de statut */}
        <div className="relative">
          <div className={`inline-flex items-center px-4 py-2 rounded-full border ${getStatusColor(order.status)}`}>
            <span className="font-medium">{getStatusText(order.status)}</span>
            <div className="ml-2 relative">
              <select
                value={order.status}
                onChange={(e) => updateOrderStatus(e.target.value)}
                disabled={updating}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                <option value="pending">En attente</option>
                <option value="processing">En traitement</option>
                <option value="paid">Payée</option>
                <option value="shipped">Expédiée</option>
                <option value="delivered">Livrée</option>
                <option value="cancelled">Annulée</option>
              </select>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          {updating && (
            <div className="absolute -top-2 -right-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Informations client */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Informations client</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Nom complet</label>
                <p className="text-gray-900">{order.customer_name || 'Non renseigné'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                <p className="text-gray-900">{order.customer_email || 'Non renseigné'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Téléphone</label>
                <p className="text-gray-900">{order.customer_phone || 'Non renseigné'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Adresse de livraison</label>
                <p className="text-gray-900 whitespace-pre-line">
                  {order.customer_address || 'Non renseignée'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Détails commande */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Détails de la commande</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">N° de commande</label>
                <p className="font-mono font-semibold text-gray-900">
                  {order.invoice_id || `CMD-${order.id}`}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Date</label>
                <p className="text-gray-900">{formatDate(order.created_at)}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Méthode de paiement</label>
                <p className="text-gray-900">{order.payment_method || 'Non spécifiée'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Montant total</label>
                <p className="text-2xl font-bold text-blue-600">
                  {Number(order.amount || 0).toLocaleString('fr-FR')} FCFA
                </p>
              </div>
            </div>
            
            {order.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">Notes</label>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-gray-700 italic">{order.notes}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Articles commandés */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Articles commandés</h2>
        </div>
        <div className="p-6">
          {order.items && order.items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produit
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantité
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Prix unitaire
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {order.items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {item.product_name || `Article ${index + 1}`}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {Number(item.price).toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-gray-900">
                        {calculateItemTotal(item).toLocaleString('fr-FR')} FCFA
                      </td>
                    </tr>
                  ))}
                  {/* Total */}
                  <tr className="bg-gray-50">
                    <td colSpan={3} className="px-4 py-4 text-right text-sm font-medium text-gray-900">
                      Total général
                    </td>
                    <td className="px-4 py-4 text-lg font-bold text-blue-600">
                      {Number(order.amount).toLocaleString('fr-FR')} FCFA
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun article</h3>
              <p className="mt-1 text-sm text-gray-500">Cette commande ne contient aucun article.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetail;