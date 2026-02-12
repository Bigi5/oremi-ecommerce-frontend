import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, ShoppingCart, Truck, Shield } from "lucide-react";

export default function Cart() {
  const { 
    cart, 
    addToCart, 
    removeFromCart, 
    clearCart, 
    getCartTotal,
    getDeliveryFee,
    getFinalTotal 
  } = useCart();

  const navigate = useNavigate();

  const subtotal = getCartTotal();
  const deliveryFee = getDeliveryFee();
  const finalTotal = getFinalTotal();

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
    } else {
      const item = cart.find(item => item.id === itemId);
      if (item) {
        const updatedItem = { ...item, quantity: newQuantity };
        removeFromCart(itemId);
        addToCart(updatedItem);
      }
    }
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#f9f9f9] flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="max-w-md text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
            <ShoppingBag className="w-12 h-12 text-[#006414]" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Votre panier est vide</h2>
          <p className="text-gray-600 mb-8">
            Ajoutez des produits frais à votre panier pour commencer vos achats.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#006414] text-white rounded-full font-semibold hover:bg-green-700 transition-colors"
            >
              <ShoppingBag size={18} />
              Explorer la boutique
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-800 rounded-full font-semibold hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft size={18} />
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f9f9f9] flex-1">
      {/* En-tête - PLUS de padding-top excessif */}
      <div className="bg-gradient-to-r from-[#006414] to-green-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingCart className="w-8 h-8" />
            <h1 className="text-3xl md:text-4xl font-bold">Mon Panier</h1>
          </div>
          <p className="text-lg text-white/90">
            {cart.length} article{cart.length > 1 ? "s" : ""} dans votre panier
          </p>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Liste des articles */}
          <div className="lg:col-span-2 space-y-6">
            {/* En-tête de la liste */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Articles</h2>
              <button
                onClick={clearCart}
                className="inline-flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
                Vider le panier
              </button>
            </div>

            {/* Articles */}
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4">
                    {/* Image */}
                    <div className="flex-shrink-0">
                      <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200">
                            <ShoppingBag className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Détails */}
                    <div className="flex-grow">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 mb-1">
                            {item.name}
                          </h3>
                          <div className="text-xl font-bold text-[#006414]">
                            {item.price.toLocaleString()} FCFA
                            <span className="text-sm font-normal text-gray-500 ml-1">
                              / {item.unit}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Contrôles quantité */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="w-12 text-center text-lg font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-gray-900">
                            {(item.price * item.quantity).toLocaleString()} FCFA
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="mt-2 text-sm text-red-600 hover:text-red-800 transition-colors"
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-800 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft size={18} />
                Continuer mes achats
              </Link>
              <button
                onClick={clearCart}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                <Trash2 size={18} />
                Vider le panier
              </button>
            </div>
          </div>

          {/* Récapitulatif */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 sticky top-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Récapitulatif</h3>

              {/* Détails */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Sous-total ({cart.length} article{cart.length > 1 ? "s" : ""})</span>
                  <span className="font-medium">{subtotal.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Frais de livraison</span>
                  <span className="font-medium">
                    {deliveryFee === 0 ? (
                      <span className="text-green-600">Gratuit</span>
                    ) : (
                      `${deliveryFee.toLocaleString()} FCFA`
                    )}
                  </span>
                </div>
                {subtotal < 150000 && deliveryFee > 0 && (
                  <div className="text-sm text-gray-500 bg-green-50 p-3 rounded-lg">
                    Livraison offerte à partir de 150.000 FCFA
                  </div>
                )}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span>{finalTotal.toLocaleString()} FCFA</span>
                  </div>
                </div>
              </div>

              {/* Avantages */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Truck size={16} className="text-[#006414]" />
                  <span>Livraison sous 24-48h</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Shield size={16} className="text-[#006414]" />
                  <span>Paiement sécurisé à la livraison</span>
                </div>
              </div>

              {/* Bouton commander */}
              <button
                onClick={() => navigate("/checkout")}
                disabled={subtotal < 500}
                className={`w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-[#006414] to-green-700 text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all duration-300 ${
                  subtotal < 500 ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <ShoppingCart size={20} />
                {subtotal < 500 ? (
                  <span>Minimum 500 FCFA requis</span>
                ) : (
                  <span>Commander ({finalTotal.toLocaleString()} FCFA)</span>
                )}
              </button>

              {/* Information supplémentaire */}
              <p className="text-xs text-gray-500 text-center mt-4">
                Vous ne serez pas débité avant la confirmation de votre commande.
              </p>
              
              {subtotal < 500 && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">
                    ⚠️ Commande impossible : montant minimum <strong>500 FCFA</strong>
                  </p>
                  <p className="text-red-600 text-xs mt-1">
                    Ajoutez des produits pour atteindre {500 - subtotal} FCFA supplémentaires
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}