// src/pages/Checkout.tsx
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

// Interface pour les informations client
interface CustomerInfo {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export default function Checkout() {
  const { cart, checkout } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    email: "",
    firstName: "",
    lastName: "",
    phone: ""
  });
  const [paymentMethod, setPaymentMethod] = useState<"mtn" | "moov">("mtn");

  // 🔴 FONCTION DE CALCUL DES FRAIS DE LIVRAISON
  const calculateDeliveryFee = (cartItems: typeof cart): number => {
    const productsTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Livraison gratuite à partir de 150000
    if (productsTotal >= 150000) {
      return 0;
    }
    
    let deliveryFee = 0;
    cartItems.forEach(item => {
      if (item.unit === 'sac') {
        deliveryFee += 1500 * item.quantity;
      } else if (item.unit === 'tricycle') {
        deliveryFee += 10000 * item.quantity; // 🔴 10000 FCFA par tricycle
      }
    });
    
    return deliveryFee;
  };

  // 🔴 FONCTION POUR CALCULER TOUS LES TOTAUX
  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = calculateDeliveryFee(cart);
    const totalWithDelivery = subtotal + deliveryFee;
    
    return { subtotal, deliveryFee, totalWithDelivery };
  };

  // Utilise la fonction
  const { subtotal, deliveryFee, totalWithDelivery } = calculateTotals();

  // 🔴 CORRECTION : Redirection si panier vide OU sous-total < 500
  useEffect(() => {
    if (cart.length === 0 || subtotal < 500) {
      navigate("/shop");
    }
  }, [cart, navigate, subtotal]);

  // Si panier vide ou sous-total < 500, ne rien afficher
  if (cart.length === 0 || subtotal < 500) {
    return null;
  }

  const handlePayment = async (method: "mtn" | "moov") => {
    setPaymentMethod(method);
    
    // Si l'email n'est pas rempli, afficher le formulaire
    if (!customerInfo.email) {
      setShowCustomerForm(true);
      return;
    }
    
    await processPayment(method);
  };

  const processPayment = async (method: "mtn" | "moov") => {
    setLoading(true);
    
    // Validation des champs requis
    if (!customerInfo.email || !customerInfo.phone) {
      alert("Veuillez remplir l'email et le téléphone");
      setLoading(false);
      setShowCustomerForm(true);
      return;
    }

    // 🔴 VÉRIFICATION MINIMUM 500 FCFA (déjà fait par useEffect mais double sécurité)
    if (subtotal < 500) {
      alert(`Commande minimum 500 FCFA. Votre sous-total est ${subtotal.toLocaleString()} FCFA.`);
      setLoading(false);
      return;
    }

    try {
      console.log("Début du paiement avec:", {
        method,
        customerInfo,
        subtotal,
        deliveryFee,
        totalWithDelivery,
        cartItems: cart.length
      });

      // 🔴 CRÉER L'OBJET AVEC LES TOTAUX DÉTAILLÉS
      const orderTotals = {
        subtotal,
        deliveryFee,
        total: totalWithDelivery
      };

      // 🔴 APPELER checkout() AVEC LES TOTAUX
      const res = await checkout(method, customerInfo, orderTotals);
      setLoading(false);

      console.log("Réponse du checkout:", res);

      if (res.success && res.url) {
        // Redirection vers la page de paiement PayDunya
        window.location.href = res.url;
      } else if (res.success) {
        alert(res.message || "Paiement réussi !");
        navigate("/checkout-success");
      } else {
        alert(res.message || "Erreur lors du paiement");
        console.error("Erreur checkout:", res);
      }
    } catch (error: any) {
      setLoading(false);
      console.error("Erreur complète:", error);
      alert(
        error.message || 
        "Erreur de connexion. Vérifiez que le serveur est démarré."
      );
    }
  };

  const handleSubmitCustomerInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation simple
    if (!customerInfo.email.includes('@')) {
      alert("Veuillez entrer un email valide");
      return;
    }
    
    if (customerInfo.phone.length < 8) {
      alert("Veuillez entrer un numéro de téléphone valide");
      return;
    }
    
    await processPayment(paymentMethod);
  };

  return (
    <div className="min-h-screen bg-green-50 py-12">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-6 md:p-8">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">
          Récapitulatif de votre commande
        </h1>

        {/* Section Panier AVEC TOTAUX DÉTAILLÉS */}
        <div className="mb-8 bg-gray-50 rounded-lg p-4">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            📦 Votre panier ({cart.length} article{cart.length > 1 ? 's' : ''})
          </h2>
          <div className="space-y-3">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center border-b pb-3">
                <div className="flex-1">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-gray-600 text-sm ml-2">
                    x {item.quantity} {item.unit}
                  </span>
                </div>
                <span className="font-semibold">
                  {(item.price * item.quantity).toLocaleString()} FCFA
                </span>
              </div>
            ))}
          </div>
          
          {/* 🔴 AFFICHAGE DES TOTAUX DÉTAILLÉS */}
          <div className="mt-6 space-y-2 pt-4 border-t">
            <div className="flex justify-between">
              <span className="text-gray-700">Sous-total ({cart.length} article{cart.length > 1 ? 's' : ''})</span>
              <span className="font-medium">{subtotal.toLocaleString()} FCFA</span>
            </div>
            
            {deliveryFee > 0 ? (
              <div className="flex justify-between">
                <span className="text-gray-700">Frais de livraison</span>
                <span className="font-medium">{deliveryFee.toLocaleString()} FCFA</span>
              </div>
            ) : (
              <div className="flex justify-between text-green-600">
                <span className="font-medium">✓ Livraison offerte</span>
                <span className="font-medium">0 FCFA</span>
              </div>
            )}
            
            {subtotal < 150000 && deliveryFee > 0 && (
              <div className="text-sm text-gray-500 mt-1">
                Livraison offerte à partir de 150.000 FCFA
              </div>
            )}
            
            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-lg font-medium text-gray-700">Total à payer</span>
              <span className="text-2xl font-bold text-green-600">
                {totalWithDelivery.toLocaleString()} FCFA
              </span>
            </div>
          </div>
          
          {/* 🔴 MESSAGE MINIMUM 500 FCFA */}
          {subtotal < 500 && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-700 text-sm">
                ⚠️ Commande impossible : montant minimum <strong>500 FCFA</strong>
              </p>
              <p className="text-red-600 text-xs mt-1">
                Ajoutez des produits pour atteindre {500 - subtotal} FCFA supplémentaires
              </p>
            </div>
          )}
        </div>

        {/* Formulaire Informations Client */}
        {showCustomerForm && (
          <div className="mb-8 bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">
              📝 Vos informations
            </h2>
            <form onSubmit={handleSubmitCustomerInfo} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    value={customerInfo.firstName}
                    onChange={(e) => setCustomerInfo({
                      ...customerInfo,
                      firstName: e.target.value
                    })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Votre prénom"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom *
                  </label>
                  <input
                    type="text"
                    value={customerInfo.lastName}
                    onChange={(e) => setCustomerInfo({
                      ...customerInfo,
                      lastName: e.target.value
                    })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Votre nom"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({
                    ...customerInfo,
                    email: e.target.value
                  })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="votre@email.com"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Téléphone *
                </label>
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({
                      ...customerInfo,
                      phone: e.target.value
                    })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="+225 XX XX XX XX"
                    required
                  />
                <p className="text-sm text-gray-500 mt-1">
                  Pour recevoir les confirmations de paiement
                </p>
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
                >
                  {loading ? "Traitement..." : `Payer ${totalWithDelivery.toLocaleString()} FCFA`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomerForm(false)}
                  className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Section Méthode de Paiement */}
        {!showCustomerForm && (
          <div>
            <h2 className="text-xl font-semibold mb-6 text-gray-700">
              💳 Choisissez votre méthode de paiement :
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => handlePayment("mtn")}
                disabled={loading || subtotal < 500} // 🔴 Utilise subtotal < 500
                className={`relative group p-6 rounded-xl border-2 transition-all duration-300 ${
                  paymentMethod === "mtn" 
                    ? "border-yellow-500 bg-yellow-50" 
                    : "border-gray-200 hover:border-yellow-400 hover:bg-yellow-50"
                } ${(loading || subtotal < 500) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 mb-4 bg-yellow-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">M</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">MTN Mobile Money</h3>
                  <p className="text-gray-600 text-center text-sm">
                    Paiement sécurisé via votre compte MTN
                  </p>
                  {subtotal < 500 && (
                    <p className="text-red-500 text-xs mt-2">
                      Minimum 500 FCFA requis
                    </p>
                  )}
                </div>
              </button>
              
              <button
                onClick={() => handlePayment("moov")}
                disabled={loading || subtotal < 500} // 🔴 Utilise subtotal < 500
                className={`relative group p-6 rounded-xl border-2 transition-all duration-300 ${
                  paymentMethod === "moov" 
                    ? "border-blue-500 bg-blue-50" 
                    : "border-gray-200 hover:border-blue-400 hover:bg-blue-50"
                } ${(loading || subtotal < 500) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 mb-4 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">M</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Moov Money</h3>
                  <p className="text-gray-600 text-center text-sm">
                    Paiement sécurisé via votre compte Moov
                  </p>
                  {subtotal < 500 && (
                    <p className="text-red-500 text-xs mt-2">
                      Minimum 500 FCFA requis
                    </p>
                  )}
                </div>
              </button>
            </div>
            
            {/* Note informative */}
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-700">
                <strong>Note :</strong> Après avoir choisi votre méthode de paiement, 
                vous serez invité à saisir vos informations personnelles avant la 
                redirection vers la plateforme de paiement sécurisée.
              </p>
              <p className="text-gray-600 text-sm mt-2">
                ✅ Paiement 100% sécurisé | ⚡ Confirmation instantanée
              </p>
              <p className="text-green-600 text-sm mt-2">
                💰 Total à payer : <strong>{totalWithDelivery.toLocaleString()} FCFA</strong>
                {deliveryFee > 0 && ` (dont ${deliveryFee.toLocaleString()} FCFA de livraison)`}
              </p>
            </div>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl flex flex-col items-center">
              <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-lg font-medium text-gray-700">
                Traitement de votre paiement...
              </p>
              <p className="text-gray-500 mt-2">
                Veuillez patienter quelques secondes
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}