// src/pages/CheckoutSuccess.tsx
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "../context/CartContext"; // 🔴 IMPORT AJOUTÉ

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart(); // 🔴 IMPORTANT : Récupère la fonction pour vider le panier
  
  const orderId = searchParams.get('order') || 'N/A';
  const total = searchParams.get('total') || '0';
  
  useEffect(() => {
    // 🔴 1. VIDER LE PANIER dès l'arrivée sur cette page
    clearCart();
    console.log('🧹 Panier vidé pour la commande:', orderId);
    
    // 2. Optionnel: Envoyer un événement analytics
    console.log('✅ Commande réussie:', orderId);
    
    // 3. Optionnel: Vérifier le statut réel auprès du backend
    const verifyPayment = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/orders/${orderId}/verify`);
        const data = await response.json();
        
        if (data.status === 'paid') {
          console.log('✅ Paiement confirmé par le backend');
        } else {
          console.log('⚠️ Paiement en attente de confirmation backend');
        }
      } catch (error) {
        console.error('❌ Erreur vérification:', error);
      }
    };
    
    if (orderId !== 'N/A') {
      verifyPayment();
    }
  }, [orderId, clearCart]); // 🔴 Ajout de clearCart dans les dépendances
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
          {/* Icône succès */}
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          
          {/* Titre */}
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Paiement Réussi ! 🎉
          </h1>
          
          {/* Message avec confirmation panier vidé */}
          <p className="text-gray-600 text-lg mb-6">
            Votre commande a été confirmée et est en cours de traitement.
          </p>
          <p className="text-green-600 text-sm mb-8 bg-green-50 inline-block px-4 py-2 rounded-lg">
            ✅ Votre panier a été vidé automatiquement
          </p>
          
          {/* Détails */}
          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="text-left">
                <p className="text-sm text-gray-500">Numéro de commande</p>
                <p className="text-lg font-semibold text-gray-800">{orderId}</p>
              </div>
              <div className="text-left md:text-right">
                <p className="text-sm text-gray-500">Montant total</p>
                <p className="text-2xl font-bold text-green-600">{Number(total).toLocaleString()} FCFA</p>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-gray-600">
                Un email de confirmation a été envoyé à votre adresse.
                Vous recevrez une mise à jour lorsque votre commande sera expédiée.
              </p>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/shop')}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition"
            >
              Continuer vos achats
            </button>
            <button
              onClick={() => navigate('/my-orders')}
              className="px-8 py-3 border-2 border-green-600 text-green-600 rounded-lg hover:bg-green-50 font-medium transition"
            >
              Voir mes commandes
            </button>
            <button
              onClick={() => window.print()}
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              Imprimer le reçu
            </button>
          </div>
          
          {/* Info supplémentaire */}
          <div className="mt-10 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Questions concernant votre commande ? 
              <a href="mailto:contact@oremi.com" className="text-green-600 hover:underline ml-1">
                Contactez notre service client
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}