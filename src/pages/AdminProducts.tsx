import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import api from "../api/axios";
import { 
  FiPlus, FiEdit, FiTrash2, FiSearch, FiFilter, 
  FiChevronLeft, FiChevronRight, FiPackage,
  FiRefreshCw, FiSave, FiX, FiUpload
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const AdminProducts: React.FC = () => {
  // États pour les données
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  });
  
  // États pour l'UI
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSearching, setIsSearching] = useState(false);

  // Formulaire
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    unit: "kg",
    origin: "",
    in_stock: "",
    image: ""
  });

  // Charger les produits au démarrage
  useEffect(() => {
    fetchProducts();
  }, [currentPage]);

  // Extraire les catégories uniques
  useEffect(() => {
    const uniqueCategories = Array.from(
      new Set(products.map(p => p.category).filter(Boolean))
    );
    setCategories(uniqueCategories);
  }, [products]);

  // Fonction pour charger les produits depuis l'API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setIsSearching(false);
      
      // Préparer les paramètres de requête
      const params: any = {
        page: currentPage,
        per_page: 10
      };
      
      // Ajouter les filtres seulement s'ils sont actifs
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
        setIsSearching(true);
      }
      
      if (selectedCategory !== "all") {
        params.category = selectedCategory;
      }
      
      console.log("📡 Requête API avec params:", params);
      
      // Appeler l'API
      const response = await api.get("/admin/products", { params });
      
      console.log("✅ Réponse API:", response.data);
      
      // Vérifier la structure de la réponse
      if (response.data && response.data.data) {
        setProducts(response.data.data);
        setPagination(response.data.meta || {
          current_page: currentPage,
          last_page: 1,
          per_page: 10,
          total: response.data.data.length
        });
      } else if (Array.isArray(response.data)) {
        setProducts(response.data);
        setPagination({
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: response.data.length
        });
      } else {
        console.warn("⚠️ Structure de réponse inattendue:", response.data);
        setProducts([]);
      }
      
    } catch (error: any) {
      console.error("❌ Erreur chargement produits:", error);
      
      // Messages d'erreur détaillés
      if (error.response) {
        console.error("📊 Détails de l'erreur:", {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        });
        
        if (error.response.status === 401) {
          toast.error("Session expirée. Veuillez vous reconnecter.");
        } else if (error.response.status === 404) {
          toast.error("Endpoint API non trouvé. Vérifiez votre configuration.");
        } else {
          toast.error(error.response.data?.error || "Erreur serveur");
        }
      } else if (error.request) {
        console.error("🌐 Pas de réponse du serveur:", error.request);
        toast.error("Impossible de joindre le serveur. Vérifiez votre connexion.");
      } else {
        console.error("🚨 Erreur de configuration:", error.message);
        toast.error("Erreur de configuration: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Recherche avec bouton (plus réactif)
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Retourner à la première page
    await fetchProducts();
  };

  // Réinitialiser les filtres et recharger
  const handleResetFilters = async () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setCurrentPage(1);
    setIsSearching(false);
    await fetchProducts();
  };

  // Réactualiser les données
  const handleRefresh = async () => {
    await fetchProducts();
    toast.info("Liste actualisée");
  };

  // Ouvrir le modal d'ajout
  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      category: "",
      price: "",
      unit: "kg",
      origin: "",
      in_stock: "",
      image: ""
    });
    setShowModal(true);
  };

  // Ouvrir le modal d'édition
  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price.toString(),
      unit: product.unit,
      origin: product.origin,
      in_stock: product.in_stock.toString(),
      image: product.image || ""
    });
    setShowModal(true);
  };

  // Gérer le changement dans le formulaire
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Valider les données du formulaire
  const validateForm = () => {
    const errors = [];
    
    if (!formData.name.trim()) errors.push("Le nom est requis");
    if (!formData.description.trim()) errors.push("La description est requise");
    if (!formData.category.trim()) errors.push("La catégorie est requise");
    
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) errors.push("Le prix doit être un nombre positif");
    
    const stock = parseInt(formData.in_stock);
    if (isNaN(stock) || stock < 0) errors.push("Le stock doit être un nombre positif");
    
    return errors;
  };

  // Soumettre le formulaire (ajout ou modification)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const errors = validateForm();
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }
    
    try {
      setModalLoading(true);
      
      // Préparer les données avec les bonnes propriétés (selon votre API)
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        price: parseFloat(formData.price),
        unit: formData.unit,
        origin: formData.origin.trim(),
        in_stock: parseInt(formData.in_stock),
        image: formData.image.trim() || null
      };
      
      console.log("📤 Données envoyées:", productData);
      
      let response;
      
      // Appeler l'API appropriée
      if (editingProduct) {
        // Mettre à jour un produit existant
        response = await api.put(`/admin/products/${editingProduct.id}`, productData);
        console.log("✅ Produit mis à jour:", response.data);
        toast.success("✅ Produit mis à jour avec succès");
      } else {
        // Créer un nouveau produit
        response = await api.post("/admin/products", productData);
        console.log("✅ Produit créé:", response.data);
        toast.success("✅ Produit ajouté avec succès");
      }
      
      // Fermer le modal et recharger la liste
      setShowModal(false);
      await fetchProducts();
      
    } catch (error: any) {
      console.error("❌ Erreur sauvegarde produit:", error);
      
      // Gestion d'erreur détaillée
      if (error.response) {
        console.error("📊 Erreur de réponse:", error.response.data);
        
        // Essayer de récupérer le message d'erreur du backend
        const backendError = error.response.data;
        if (backendError.errors) {
          // Laravel validation errors
          Object.values(backendError.errors).flat().forEach((err: any) => {
            toast.error(err);
          });
        } else if (backendError.message) {
          toast.error(backendError.message);
        } else if (backendError.error) {
          toast.error(backendError.error);
        } else {
          toast.error("Erreur lors de la sauvegarde");
        }
      } else if (error.request) {
        toast.error("Impossible de contacter le serveur");
      } else {
        toast.error("Erreur: " + error.message);
      }
    } finally {
      setModalLoading(false);
    }
  };

  // Supprimer un produit
  const handleDelete = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce produit ? Cette action est irréversible.")) {
      return;
    }
    
    try {
      await api.delete(`/admin/products/${id}`);
      toast.success("✅ Produit supprimé avec succès");
      await fetchProducts(); // Recharger la liste
    } catch (error: any) {
      console.error("❌ Erreur suppression produit:", error);
      
      if (error.response?.status === 404) {
        toast.error("Produit non trouvé. Il a peut-être déjà été supprimé.");
      } else {
        toast.error(error.response?.data?.error || "Erreur lors de la suppression");
      }
    }
  };

  // Changer de page
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.last_page) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Fonction utilitaire pour le statut du stock (simplifiée)
  const getStockStatus = (stock: number) => {
    if (stock === 0) {
      return { text: "Rupture", color: "bg-red-100 text-red-800 border border-red-200", icon: "🔴" };
    }
    if (stock < 10) {
      return { text: "Stock faible", color: "bg-yellow-100 text-yellow-800 border border-yellow-200", icon: "🟡" };
    }
    if (stock < 50) {
      return { text: "Stock moyen", color: "bg-blue-100 text-blue-800 border border-blue-200", icon: "🔵" };
    }
    return { text: "Stock bon", color: "bg-green-100 text-green-800 border border-green-200", icon: "🟢" };
  };

  // Format de date
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  // Si chargement initial
  if (loading && products.length === 0) {
    return (
      <AdminLayout pageTitle="Produits" pageDescription="Gestion des produits">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des produits...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Produits" pageDescription="Gestion des produits">
      <ToastContainer 
        position="top-right" 
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      
      {/* En-tête avec actions */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Gestion des produits</h1>
            <p className="text-gray-600">
              {isSearching ? "Résultats de recherche" : "Liste des produits"} • 
              {pagination.total} produit{pagination.total !== 1 ? 's' : ''} au total
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className={`flex items-center px-4 py-2 border border-gray-300 rounded-lg transition-colors ${
                loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
              }`}
              title="Actualiser la liste"
            >
              <FiRefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Chargement...' : 'Actualiser'}
            </button>
            
            <button
              onClick={openAddModal}
              className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow hover:shadow-md"
            >
              <FiPlus className="mr-2" />
              Ajouter un produit
            </button>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, description ou catégorie..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[180px]"
            >
              <option value="all">Toutes catégories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            
            <button
              onClick={handleSearch}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSearch className="mr-2" />
              Rechercher
            </button>
            
            <button
              onClick={handleResetFilters}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FiFilter className="mr-2" />
              Réinitialiser
            </button>
          </div>
        </div>
        
        {/* Indicateurs de filtres actifs */}
        {(searchTerm || selectedCategory !== "all") && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Filtres actifs: 
              {searchTerm && <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Recherche: "{searchTerm}"</span>}
              {selectedCategory !== "all" && <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Catégorie: {selectedCategory}</span>}
            </p>
          </div>
        )}
      </div>

      {/* Tableau des produits */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Catégorie
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prix
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ajouté le
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-gray-200">
              {products.length > 0 ? (
                products.map((product) => {
                  const status = getStockStatus(product.in_stock);
                  return (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-10 h-10 rounded-md object-cover mr-3 border border-gray-200"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHJ4PSI4IiBmaWxsPSIjRjBGMEYwIi8+PHBhdGggZD0iTTEwIDE1TDIwIDI1TDMwIDE1IiBzdHJva2U9IiM5QzlDOUMiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PGNpcmNsZSBjeD0iMjAiIGN5PSIxNSIgcj0iMyIgZmlsbD0iI0VBRUFFQSIvPjwvc3ZnPg==';
                              }}
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center mr-3 border border-gray-200">
                              <FiPackage className="text-gray-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 truncate max-w-[200px]">
                              {product.name}
                            </div>
                            <div className="text-sm text-gray-500 truncate max-w-[200px]">
                              {product.description.substring(0, 60)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {product.category || "Non catégorisé"}
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 font-medium">
                        <div className="text-gray-900">{product.price.toLocaleString()} FCFA</div>
                        <div className="text-sm text-gray-500">par {product.unit}</div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="font-medium">{product.in_stock.toLocaleString()} unités</div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                          <span className="mr-1">{status.icon}</span>
                          {status.text}
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(product.created_at)}
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <FiEdit size={18} />
                          </button>
                          
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="text-gray-400 mb-4">
                      <FiPackage className="mx-auto text-4xl" />
                    </div>
                    <p className="text-gray-500 text-lg font-medium mb-2">
                      {searchTerm || selectedCategory !== "all" 
                        ? "Aucun produit ne correspond à vos critères" 
                        : "Aucun produit enregistré"}
                    </p>
                    <p className="text-gray-400 text-sm mb-6">
                      {searchTerm || selectedCategory !== "all" 
                        ? "Essayez de modifier vos filtres ou votre recherche" 
                        : "Commencez par ajouter votre premier produit"}
                    </p>
                    {!searchTerm && selectedCategory === "all" && (
                      <button
                        onClick={openAddModal}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                      >
                        <FiPlus className="mr-2" />
                        Ajouter votre premier produit
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-700">
                Affichage de {((pagination.current_page - 1) * pagination.per_page) + 1} à{' '}
                {Math.min(pagination.current_page * pagination.per_page, pagination.total)}{' '}
                sur {pagination.total} produit{pagination.total !== 1 ? 's' : ''}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.current_page - 1)}
                  disabled={pagination.current_page === 1}
                  className="flex items-center px-3 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  <FiChevronLeft className="mr-1" />
                  Précédent
                </button>
                
                <div className="flex space-x-1">
                  {[...Array(pagination.last_page)].map((_, i) => {
                    const page = i + 1;
                    // Afficher seulement quelques pages autour de la page courante
                    if (
                      page === 1 ||
                      page === pagination.last_page ||
                      (page >= pagination.current_page - 1 && page <= pagination.current_page + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-3.5 py-1.5 border rounded-md transition-colors ${
                            page === pagination.current_page
                              ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                              : 'border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (
                      page === pagination.current_page - 2 ||
                      page === pagination.current_page + 2
                    ) {
                      return (
                        <span key={page} className="px-3.5 py-1.5 text-gray-500">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>
                
                <button
                  onClick={() => handlePageChange(pagination.current_page + 1)}
                  disabled={pagination.current_page === pagination.last_page}
                  className="flex items-center px-3 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Suivant
                  <FiChevronRight className="ml-1" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal d'ajout/édition */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingProduct ? "Modifier le produit" : "Ajouter un produit"}
                </h2>
                <button
                  onClick={() => !modalLoading && setShowModal(false)}
                  className={`text-gray-500 hover:text-gray-700 text-xl ${modalLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={modalLoading}
                >
                  <FiX />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom du produit *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Riz local de qualité supérieure"
                      disabled={modalLoading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Catégorie *
                    </label>
                    <input
                      type="text"
                      name="category"
                      required
                      value={formData.category}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Céréales"
                      list="categories-list"
                      disabled={modalLoading}
                    />
                    <datalist id="categories-list">
                      {categories.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prix (FCFA) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: 1500.50"
                      disabled={modalLoading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unité *
                    </label>
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={modalLoading}
                    >
                      <option value="kg">Kilogramme (kg)</option>
                      <option value="g">Gramme (g)</option>
                      <option value="L">Litre (L)</option>
                      <option value="ml">Millilitre (ml)</option>
                      <option value="pièce">Pièce</option>
                      <option value="sachet">Sachet</option>
                      <option value="botte">Botte</option>
                      <option value="carton">Carton</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock disponible *
                    </label>
                    <input
                      type="number"
                      name="in_stock"
                      required
                      min="0"
                      value={formData.in_stock}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: 100"
                      disabled={modalLoading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Origine
                    </label>
                    <input
                      type="text"
                      name="origin"
                      value={formData.origin}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Côte d'Ivoire"
                      disabled={modalLoading}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL de l'image
                    </label>
                    <input
                      type="url"
                      name="image"
                      value={formData.image}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://example.com/image.jpg"
                      disabled={modalLoading}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Laissez vide pour utiliser une image par défaut
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      required
                      value={formData.description}
                      onChange={handleFormChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Description détaillée du produit..."
                      disabled={modalLoading}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={modalLoading}
                  >
                    Annuler
                  </button>
                  
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {modalLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <FiSave className="mr-2" />
                        {editingProduct ? "Mettre à jour" : "Ajouter le produit"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProducts;