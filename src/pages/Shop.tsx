import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../api/axios";
import { Filter, ShoppingBag } from "lucide-react";

type Product = {
  id: number;
  name: string;
  description?: string;
  price: number;
  unit: string;
  image: string;
  category: string;
  origin?: string;
};

const categories = [
  { value: "all", label: "Tous les Produits", count: 0 },
  { value: "fruits", label: "Fruits", icon: "🍎" },
  { value: "legumes", label: "Légumes", icon: "🥕" },
  { value: "tubercule", label: "Tubercules", icon: "🥔" },
  { value: "cereale", label: "Céréales", icon: "🌾" },
  { value: "panier_decouverte", label: "Paniers Découverte", icon: "🧺" },
];

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  // Fonction de normalisation
  const normalizeCategory = (category: string): string => {
    return category
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");
  };

  useEffect(() => {
    axios
      .get("/products")
      .then((res) => {
        setProducts(res.data.data);
      })
      .catch((err) => console.error("Erreur chargement produits:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => 
          normalizeCategory(p.category) === normalizeCategory(selectedCategory)
        );

  const getCategoryCount = (category: string) => {
    if (category === "all") return products.length;
    return products.filter((p) => 
      normalizeCategory(p.category) === normalizeCategory(category)
    ).length;
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#f9f9f9] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#006414] border-t-transparent"></div>
        <p className="mt-4 text-gray-600 font-medium">Chargement des produits...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f9f9f9]">
      {/* En-tête - REMONTÉ POUR CHEVAUCHER L'ESPACE RÉSERVÉ */}
      <div className="bg-gradient-to-r from-[#006414] to-green-800 text-white pt-40 md:pt-52 lg:pt-56 pb-16 -mt-32 md:-mt-44 lg:-mt-48">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <ShoppingBag className="w-8 h-8" />
            <h1 className="text-4xl md:text-5xl font-bold">Notre Boutique</h1>
          </div>
          <p className="text-lg text-white/90 max-w-2xl">
            Découvrez notre sélection de produits frais et locaux, soigneusement
            sélectionnés pour leur qualité et leur goût.
          </p>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Section filtres */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-6">
            <Filter className="w-5 h-5 text-[#006414]" />
            <h2 className="text-2xl font-bold text-gray-900">Filtrer par catégorie</h2>
            <span className="ml-auto text-gray-600 font-medium">
              {filteredProducts.length} produit{filteredProducts.length > 1 ? "s" : ""}
            </span>
          </div>

          {/* Filtres catégories */}
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => {
              const count = getCategoryCount(cat.value);
              return (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`group flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${
                    selectedCategory === cat.value
                      ? "bg-[#006414] text-white shadow-lg shadow-green-200/50"
                      : "bg-white text-gray-800 hover:bg-green-50 border border-gray-200"
                  }`}
                >
                  {cat.icon && <span className="text-lg">{cat.icon}</span>}
                  <span>{cat.label}</span>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      selectedCategory === cat.value
                        ? "bg-white/20"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grille produits */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <div className="text-6xl mb-4">🥲</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Aucun produit trouvé
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Nous n'avons pas de produits dans cette catégorie pour le moment.
              Essayez une autre catégorie ou revenez plus tard !
            </p>
            <button
              onClick={() => setSelectedCategory("all")}
              className="mt-6 px-6 py-3 bg-[#006414] text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Voir tous les produits
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100"
              >
                {/* Image produit */}
                <div className="relative w-full h-64 overflow-hidden bg-gray-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {/* Badge catégorie */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-[#006414]">
                      {product.category}
                    </span>
                  </div>
                </div>

                {/* Contenu produit */}
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="font-bold text-xl text-gray-900 mb-2 line-clamp-1">
                      {product.name}
                    </h3>
                    {product.origin && (
                      <div className="flex items-center text-gray-500 text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#006414] mr-2"></span>
                        {product.origin}
                      </div>
                    )}
                  </div>

                  {product.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {product.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                      <div className="font-bold text-2xl text-[#006414]">
                        {product.price.toLocaleString()} FCFA
                      </div>
                      <div className="text-gray-500 text-sm">/ {product.unit}</div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#006414] text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                      →
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pied de page de la boutique */}
        {filteredProducts.length > 0 && (
          <div className="mt-16 text-center">
            <p className="text-gray-600 mb-2">
              Vous avez vu tous nos produits {selectedCategory !== "all" && "de cette catégorie"}.
            </p>
            {selectedCategory !== "all" && (
              <button
                onClick={() => setSelectedCategory("all")}
                className="px-6 py-3 bg-white border border-gray-300 text-gray-800 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Voir toutes les catégories
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}