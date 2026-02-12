import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import api from "../api/axios";
import { 
  FiSave, FiUpload, FiGlobe, FiMail, FiPhone, 
  FiMapPin, FiDollarSign, FiShoppingBag, FiCamera,
  FiSettings, FiPackage
} from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface StoreSettings {
  store_name: string;
  store_tagline: string;
  store_address: string;
  store_phone: string;
  store_email: string;
  store_website: string;
  store_logo: string;
  currency: string;
  shipping_cost: number;
  free_shipping_threshold: number;
  minimum_order_amount: number;
}

const AdminSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // États pour les paramètres
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    store_name: "Agro Oremi",
    store_tagline: "Produits agricoles de qualité supérieure",
    store_address: "Parakou, Bénin",
    store_phone: "+22961000000",
    store_email: "contactoremi01@gmail.com",
    store_website: "https://agro-oremi.com",
    store_logo: "",
    currency: "FCFA",
    shipping_cost: 0,
    free_shipping_threshold: 50000,
    minimum_order_amount: 500,
  });

  // Charger les paramètres depuis l'API
  const loadSettings = async () => {
    try {
      setLoading(true);
      
      const response = await api.get("/admin/settings/store");
      
      if (response.data) {
        const apiData = response.data;
        setStoreSettings({
          store_name: apiData.store_name || "Agro Oremi",
          store_tagline: apiData.store_tagline || "",
          store_address: apiData.store_address || "Parakou, Bénin",
          store_phone: apiData.store_phone || "+22961000000",
          store_email: apiData.store_email || "contactoremi01@gmail.com",
          store_website: apiData.store_website || "",
          store_logo: apiData.store_logo || "",
          currency: apiData.currency || "FCFA",
          shipping_cost: Number(apiData.shipping_cost) || 0,
          free_shipping_threshold: Number(apiData.free_shipping_threshold) || 50000,
          minimum_order_amount: Number(apiData.minimum_order_amount) || 500,
        });
      }
      
    } catch (error: any) {
      console.error("Erreur chargement paramètres:", error);
      toast.error("❌ Impossible de charger les paramètres");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // Modification simple sans auto-sauvegarde
  const handleStoreSettingsChange = (field: keyof StoreSettings, value: any) => {
    setStoreSettings(prev => ({ ...prev, [field]: value }));
  };

  // Sauvegarde manuelle - VERSION SIMPLIFIÉE ET CORRIGÉE
  const handleManualSave = async () => {
    try {
      setSaving(true);
      
      // ⚡ CRÉER UN OBJET COMPLET AVEC TOUS LES CHAMPS REQUIS
      const settingsToSave = {
        store_name: storeSettings.store_name || "Agro Oremi",
        store_tagline: storeSettings.store_tagline || "",
        store_address: storeSettings.store_address || "Parakou, Bénin",
        store_phone: storeSettings.store_phone || "+22961000000",
        store_email: storeSettings.store_email || "contactoremi01@gmail.com", // ⚡ REQUIS
        store_website: storeSettings.store_website || "",
        store_logo: storeSettings.store_logo || "",
        currency: storeSettings.currency || "FCFA",
        shipping_cost: Number(storeSettings.shipping_cost) || 0,
        free_shipping_threshold: Number(storeSettings.free_shipping_threshold) || 50000,
        minimum_order_amount: Number(storeSettings.minimum_order_amount) || 500,
      };
      
      console.log("💾 Envoi des paramètres:", settingsToSave);
      
      toast.info("💾 Sauvegarde en cours...");
      
      const response = await api.put('/admin/settings/store', settingsToSave);
      
      console.log("✅ Réponse API:", response.data);
      
      if (response.data?.success === false) {
        throw new Error(response.data.message || "Échec de la sauvegarde");
      }
      
      toast.success("✅ Paramètres sauvegardés avec succès !", {
        autoClose: 3000,
      });
      
      // Recharger les données après sauvegarde
      setTimeout(() => {
        loadSettings();
      }, 1000);
      
    } catch (error: any) {
      console.error("❌ Erreur sauvegarde:", error);
      
      // Afficher les erreurs de validation
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        console.error("🔍 Erreurs de validation:", errors);
        
        Object.values(errors).flat().forEach((err: any) => {
          toast.error(`❌ ${err}`);
        });
      } else if (error.response?.data?.message) {
        toast.error(`❌ ${error.response.data.message}`);
      } else {
        toast.error("❌ Erreur lors de la sauvegarde");
      }
      
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error("❌ Veuillez sélectionner une image");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("❌ L'image est trop grande (max 2MB)");
      return;
    }

    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await api.post('/admin/settings/upload-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setStoreSettings(prev => ({ ...prev, store_logo: response.data.logo_url }));
        toast.success("✅ Logo téléchargé avec succès");
        
        // Sauvegarder après upload
        const updatedSettings = { ...storeSettings, store_logo: response.data.logo_url };
        const settingsToSave = {
          store_name: updatedSettings.store_name,
          store_tagline: updatedSettings.store_tagline,
          store_address: updatedSettings.store_address,
          store_phone: updatedSettings.store_phone,
          store_email: updatedSettings.store_email,
          store_website: updatedSettings.store_website,
          store_logo: updatedSettings.store_logo,
          currency: updatedSettings.currency,
          shipping_cost: updatedSettings.shipping_cost,
          free_shipping_threshold: updatedSettings.free_shipping_threshold,
          minimum_order_amount: updatedSettings.minimum_order_amount,
        };
        
        await api.put('/admin/settings/store', settingsToSave);
      }
      
    } catch (error) {
      console.error("Erreur upload logo:", error);
      toast.error("❌ Erreur lors du téléchargement du logo");
    }
  };

  if (loading) {
    return (
      <AdminLayout pageTitle="Paramètres" pageDescription="Configuration de la boutique">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des paramètres...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Paramètres" pageDescription="Configuration de la boutique">
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        closeOnClick
        pauseOnHover
        theme="light"
      />
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Paramètres de la boutique</h1>
        <p className="text-gray-600">
          Configurez les informations de votre boutique Agro Oremi
        </p>
        
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg inline-flex items-center">
          <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
          <span className="text-sm text-yellow-700">
            ⚠️ Auto-sauvegarde désactivée - Utilisez le bouton "Sauvegarder maintenant"
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="border-b border-gray-200 p-6 bg-gray-50">
          <div className="flex items-center">
            <FiSettings className="text-green-600 mr-2" />
            <h2 className="text-lg font-bold text-gray-800">
              Paramètres Généraux
            </h2>
            <div className="ml-auto flex items-center space-x-2">
              <div className="text-sm text-gray-500">
                Dernière sauvegarde: {new Date().toLocaleTimeString('fr-FR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <FiShoppingBag className="mr-2 text-green-600" />
                Informations de la boutique
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de la boutique *
                  </label>
                  <input
                    type="text"
                    value={storeSettings.store_name}
                    onChange={(e) => handleStoreSettingsChange("store_name", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Slogan / Description
                  </label>
                  <input
                    type="text"
                    value={storeSettings.store_tagline}
                    onChange={(e) => handleStoreSettingsChange("store_tagline", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiMail className="inline mr-1" />
                    Email de contact *
                  </label>
                  <input
                    type="email"
                    value={storeSettings.store_email}
                    onChange={(e) => handleStoreSettingsChange("store_email", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiPhone className="inline mr-1" />
                    Téléphone *
                  </label>
                  <input
                    type="tel"
                    value={storeSettings.store_phone}
                    onChange={(e) => handleStoreSettingsChange("store_phone", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiMapPin className="inline mr-1" />
                    Adresse *
                  </label>
                  <input
                    type="text"
                    value={storeSettings.store_address}
                    onChange={(e) => handleStoreSettingsChange("store_address", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiGlobe className="inline mr-1" />
                    Site web
                  </label>
                  <input
                    type="url"
                    value={storeSettings.store_website}
                    onChange={(e) => handleStoreSettingsChange("store_website", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Logo de la boutique
                  </label>
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 border border-gray-300 rounded-lg">
                    <div className="flex-shrink-0">
                      {storeSettings.store_logo ? (
                        <div className="relative">
                          <img
                            src={storeSettings.store_logo}
                            alt="Logo Agro Oremi"
                            className="w-32 h-32 object-contain border border-gray-200 rounded-lg"
                          />
                          <button
                            onClick={() => handleStoreSettingsChange("store_logo", "")}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <div className="w-32 h-32 bg-gradient-to-br from-green-50 to-green-100 border-2 border-dashed border-green-300 rounded-lg flex flex-col items-center justify-center">
                          <FiCamera className="text-green-400 text-3xl mb-2" />
                          <span className="text-xs text-green-600 text-center px-2">
                            Aucun logo
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-3">
                        Téléchargez le logo de votre boutique.
                      </p>
                      
                      <label className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg cursor-pointer transition-all duration-300">
                        <FiUpload className="mr-2" />
                        {storeSettings.store_logo ? "Changer le logo" : "Télécharger un logo"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <FiDollarSign className="mr-2 text-green-600" />
                Configuration des commandes
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Devise par défaut
                  </label>
                  <select
                    value={storeSettings.currency}
                    onChange={(e) => handleStoreSettingsChange("currency", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="FCFA">FCFA (Franc CFA)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="XOF">XOF</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frais de livraison ({storeSettings.currency})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={storeSettings.shipping_cost}
                      onChange={(e) => handleStoreSettingsChange("shipping_cost", parseFloat(e.target.value) || 0)}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    <FiDollarSign className="absolute left-3 top-3 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Livraison gratuite à partir de ({storeSettings.currency})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={storeSettings.free_shipping_threshold}
                      onChange={(e) => handleStoreSettingsChange("free_shipping_threshold", parseFloat(e.target.value) || 0)}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    <FiDollarSign className="absolute left-3 top-3 text-gray-400" />
                  </div>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Montant minimum de commande ({storeSettings.currency})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={storeSettings.minimum_order_amount}
                      onChange={(e) => handleStoreSettingsChange("minimum_order_amount", parseFloat(e.target.value) || 0)}
                      className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    <FiPackage className="absolute left-3 top-3 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 p-6 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="text-sm text-gray-600 mb-2">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  <span>Sauvegarde manuelle uniquement</span>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Cliquez sur "Sauvegarder maintenant" pour enregistrer toutes les modifications.
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              
              <button
                onClick={handleManualSave}
                disabled={saving}
                className="flex items-center px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sauvegarde...
                  </>
                ) : (
                  <>
                    <FiSave className="mr-2" />
                    Sauvegarder maintenant
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;