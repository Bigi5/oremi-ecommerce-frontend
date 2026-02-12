import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";
import { ArrowLeft, ShoppingCart, Truck, Leaf, Shield } from "lucide-react";

type Product = {
  id: number;
  name: string;
  description?: string;
  price: number;
  unit: string;
  image: string;
  category: string;
  origin?: string;
  stock?: number;
};

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) {
      setError("Produit introuvable");
      setLoading(false);
      return;
    }

    axios
      .get(`http://127.0.0.1:8000/api/products/${id}`)
      .then((res) => setProduct(res.data.data || null))
      .catch((err) => {
        console.error("Erreur API", err);
        setError("Impossible de récupérer le produit");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      const productWithQuantity = { ...product, quantity };
      addToCart(productWithQuantity);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#f9f9f9] flex flex-col items-center justify-center -mt-32 md:-mt-44 lg:-mt-48 pt-40 md:pt-52 lg:pt-56">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#006414] border-t-transparent"></div>
        <p className="mt-4 text-gray-600 font-medium">Chargement du produit...</p>
      </div>
    );

  if (error || !product)
    return (
      <div className="min-h-screen bg-[#f9f9f9] flex flex-col items-center justify-center px-4 -mt-32 md:-mt-44 lg:-mt-48">
        <div className="max-w-md text-center pt-40 md:pt-52 lg:pt-56">
          <div className="text-6xl mb-6">😔</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {error || "Produit introuvable"}
          </h2>
          <p className="text-gray-600 mb-8">
            Désolé, nous n'avons pas pu trouver ce produit. Il a peut-être été retiré ou
            l'URL est incorrecte.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#006414] text-white rounded-full font-medium hover:bg-green-700 transition-colors"
          >
            <ArrowLeft size={18} />
            Retour à la boutique
          </Link>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f9f9f9]">
      {/* Navigation */}
      <div className="bg-white border-b border-gray-200 -mt-32 md:-mt-44 lg:-mt-48">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pt-40 md:pt-52 lg:pt-56">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-[#006414] transition-colors"
          >
            <ArrowLeft size={18} />
            Retour à la boutique
          </Link>
        </div>
      </div>

      {/* Contenu principal - CORRIGÉ : ajouté -mt et pt */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-32 md:-mt-44 lg:-mt-48 pt-40 md:pt-52 lg:pt-56">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Image produit */}
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-auto object-cover aspect-square"
                />
              </div>
              {/* Badges avantages */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg">
                  <Truck size={16} className="text-[#006414]" />
                  <span className="text-sm font-medium text-gray-700">Livraison 48h</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg">
                  <Leaf size={16} className="text-[#006414]" />
                  <span className="text-sm font-medium text-gray-700">100% Bio</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg">
                  <Shield size={16} className="text-[#006414]" />
                  <span className="text-sm font-medium text-gray-700">Qualité garantie</span>
                </div>
              </div>
            </div>

            {/* Détails produit */}
            <div className="space-y-6">
              {/* Catégorie */}
              <div className="inline-flex px-3 py-1.5 bg-green-100 text-[#006414] rounded-full text-sm font-medium">
                {product.category}
              </div>

              {/* Titre */}
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
                {product.name}
              </h1>

              {/* Origine */}
              {product.origin && (
                <div className="flex items-center gap-2 text-gray-600">
                  <div className="w-2 h-2 rounded-full bg-[#006414]"></div>
                  <span className="font-medium">Origine : {product.origin}</span>
                </div>
              )}

              {/* Description */}
              {product.description && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-900">Description</h3>
                  <p className="text-gray-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Prix */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold text-[#006414]">
                    {product.price.toLocaleString()}
                  </span>
                  <span className="text-gray-600">FCFA</span>
                  <span className="ml-auto text-gray-500">/ {product.unit}</span>
                </div>
              </div>

              {/* Sélecteur quantité */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantité
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-2 text-gray-600 hover:text-[#006414] transition-colors"
                      >
                        -
                      </button>
                      <span className="px-4 py-2 w-12 text-center font-medium">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-4 py-2 text-gray-600 hover:text-[#006414] transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-sm text-gray-600">
                      Total :{" "}
                      <span className="font-bold text-[#006414]">
                        {(product.price * quantity).toLocaleString()} FCFA
                      </span>
                    </div>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#006414] text-white rounded-xl font-semibold hover:bg-green-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <ShoppingCart size={20} />
                    Ajouter au panier ({quantity})
                  </button>
                  <Link
                    to="/shop"
                    className="inline-flex items-center justify-center px-8 py-4 bg-white border-2 border-[#006414] text-[#006414] rounded-xl font-semibold hover:bg-green-50 transition-colors"
                  >
                    Continuer mes achats
                  </Link>
                </div>
              </div>

              {/* Informations supplémentaires */}
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Informations pratiques
                </h3>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#006414] mt-1.5"></div>
                    <span>Livraison offerte à partir de 15.000 FCFA</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#006414] mt-1.5"></div>
                    <span>Paiement sécurisé à la livraison</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#006414] mt-1.5"></div>
                    <span>Pas de retour accepté</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Section suggestion */}
        <div className="mt-12 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Vous pourriez aussi aimer
          </h3>
          <p className="text-gray-600 mb-6">
            Découvrez d'autres produits de la même catégorie
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-800 rounded-full font-medium hover:bg-gray-50 transition-colors"
          >
            Explorer la boutique
          </Link>
        </div>
      </div>
    </div>
  );
}