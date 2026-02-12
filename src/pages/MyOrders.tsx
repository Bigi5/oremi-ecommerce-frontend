import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  order_number: string;
  amount: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulation pour l'instant
    const mockOrders: Order[] = [
      {
        id: 1,
        order_number: "CMD-1768664285-914",
        amount: 13000,
        status: "paid",
        created_at: "2026-01-17 15:38:05",
        items: [
          { name: "Orange", quantity: 1, price: 13000 }
        ]
      },
      {
        id: 2,
        order_number: "CMD-1768663753-116",
        amount: 24000,
        status: "pending",
        created_at: "2026-01-17 15:29:13",
        items: [
          { name: "Orange", quantity: 2, price: 12000 }
        ]
      }
    ];
    
    setTimeout(() => {
      setOrders(mockOrders);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid': return 'Payée';
      case 'pending': return 'En attente';
      case 'failed': return 'Échouée';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Mes Commandes</h1>
          <p className="text-gray-600 mt-2">Suivez l'état de vos commandes</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <p className="mt-4 text-gray-600">Chargement de vos commandes...</p>
          </div>
        )}

        {/* Aucune commande */}
        {!loading && orders.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Aucune commande
            </h3>
            <p className="text-gray-600 mb-6">
              Vous n'avez pas encore passé de commande
            </p>
            <Link 
              to="/shop" 
              className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
            >
              Découvrir la boutique
            </Link>
          </div>
        )}

        {/* Liste des commandes */}
        {!loading && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
                {/* En-tête commande */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Commande #{order.order_number}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Passée le {new Date(order.created_at).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div className="mt-2 md:mt-0">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </div>
                </div>
                
                {/* Détails commande */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium text-gray-700">Articles</h4>
                    <span className="text-xl font-bold text-green-600">
                      {order.amount.toLocaleString()} FCFA
                    </span>
                  </div>
                  
                  {/* Liste articles */}
                  <div className="space-y-2 mb-6">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between py-2 border-b last:border-0">
                        <div>
                          <span className="font-medium">{item.name}</span>
                          <span className="text-gray-600 text-sm ml-2">
                            x {item.quantity}
                          </span>
                        </div>
                        <span className="font-medium">
                          {(item.price * item.quantity).toLocaleString()} FCFA
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex flex-wrap gap-3">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                      📄 Voir le reçu
                    </button>
                    <button className="px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition">
                      🔄 Suivre la livraison
                    </button>
                    {order.status === 'pending' && (
                      <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                        💳 Payer maintenant
                      </button>
                    )}
                    {order.status === 'paid' && (
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                        ✉️ Renvoyer la confirmation
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bouton retour */}
        <div className="mt-8 text-center">
          <Link 
            to="/shop" 
            className="inline-flex items-center text-green-600 hover:text-green-700"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Retour à la boutique
          </Link>
        </div>
      </div>
    </div>
  );
}