// src/context/CartContext.tsx

import { createContext, useContext, useState, ReactNode, useEffect, useMemo } from "react";
import api from "../api/axios";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  unit: string; // 'sac', 'tricycle', ou autre
  image: string;
  quantity: number;
};

export type CustomerInfo = {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
};

// 🔴 AJOUT : Type pour les totaux
type CheckoutTotals = {
  subtotal: number;
  deliveryFee: number;
  total: number;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  getCartCount: () => number;
  getCartTotal: () => number;
  getDeliveryFee: () => number;
  getFinalTotal: () => number;
  checkout: (
    paymentMethod: string, 
    customerInfo?: CustomerInfo,
    totals?: CheckoutTotals // 🔴 AJOUT DU 3ÈME PARAMÈTRE
  ) => Promise<{ 
    success: boolean; 
    url?: string; 
    message?: string; 
    data?: any;
    error?: any;
  }>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// 🔴 REMPLACE PAR TES CLÉS PAYDUNYA SANDBOX
const PAYDUNYA_CONFIG = {
  MASTER_KEY: 'uJPPRs27-SilY-WYHi-Pxa0-jzBqfdZEp1QJ',
  PUBLIC_KEY: 'test_public_Rna0jzw5UgzL1OIp0eiFiCRs3qi',
  PRIVATE_KEY: 'test_private_3cmEWJYLsuR1NPM3Gzcy6NX2HVq',
  TOKEN: 'wbecfMYLWLm7oeoWAZfV',
  STORE_NAME: 'Agro Oremi'
};
const PAYDUNYA_API_URL = 'https://app.paydunya.com/sandbox-api/v1/checkout-invoice/create';

// 🔴 FONCTION DE CALCUL DES FRAIS DE LIVRAISON
const calculateDeliveryFee = (cartItems: CartItem[]): number => {
  const productsTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Règle 1 : Minimum de commande 500 FCFA
  if (productsTotal < 500) {
    return 0; // Ou throw new Error("Commande minimum 500 FCFA")
  }
  
  // Règle 2 : Livraison gratuite à partir de 150000 FCFA
  if (productsTotal >= 150000) {
    return 0;
  }
  
  // Règle 3 : Calcul selon le type de produit
  let deliveryFee = 0;
  
  cartItems.forEach(item => {
    if (item.unit === 'sac') {
      // 1500 FCFA par sac
      deliveryFee += 1500 * item.quantity;
    } else if (item.unit === 'tricycle') {
      // 10000 FCFA par tricycle
      deliveryFee += 10000 * item.quantity;
    }
    // Produits à 200 FCFA l'unité : pas de frais supplémentaire
  });
  
  return deliveryFee;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    const savedCart = localStorage.getItem("checkout_cart");
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        console.log("📦 Panier chargé depuis localStorage:", parsedCart);
        setCart(parsedCart);
      } catch (err) {
        console.error("❌ Erreur parsing cart:", err);
        localStorage.removeItem("checkout_cart");
      }
    }
  }, []);

  // Sauvegarder automatiquement le panier
  useEffect(() => {
    console.log("💾 Sauvegarde panier:", cart);
    if (cart.length > 0) {
      localStorage.setItem("checkout_cart", JSON.stringify(cart));
      const total = getCartTotal();
      localStorage.setItem("checkout_total", total.toString());
      localStorage.setItem("checkout_delivery", getDeliveryFee().toString());
      localStorage.setItem("checkout_final", getFinalTotal().toString());
    } else {
      localStorage.removeItem("checkout_cart");
      localStorage.removeItem("checkout_total");
      localStorage.removeItem("checkout_delivery");
      localStorage.removeItem("checkout_final");
    }
  }, [cart]);

  const addToCart = (item: CartItem) => {
    console.log("➕ Ajout au panier:", item);
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    console.log("➖ Retrait du panier:", id);
    setCart(prev =>
      prev
        .map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i)
        .filter(i => i.quantity > 0)
    );
  };

  const clearCart = () => {
    console.log("🧹 Panier vidé");
    setCart([]);
  };

  const getCartCount = () => cart.reduce((acc, i) => acc + i.quantity, 0);
  
  const getCartTotal = () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const getDeliveryFee = () => calculateDeliveryFee(cart);
  
  const getFinalTotal = () => getCartTotal() + getDeliveryFee();

  // 🔴 FONCTION CHECKOUT MODIFIÉE POUR ACCEPTER LE 3ÈME PARAMÈTRE
  const checkout = async (
    paymentMethod: string, 
    customerInfo?: CustomerInfo,
    totals?: CheckoutTotals // 🔴 NOUVEAU PARAMÈTRE OPTIONNEL
  ) => {
    console.log("🛒 CHECKOUT - Appel PayDunya avec livraison", { totals });

    if (cart.length === 0) {
      return { 
        success: false, 
        message: "Votre panier est vide." 
      };
    }

    // 🔴 UTILISE LES TOTAUX PASSÉS EN PARAMÈTRE, OU CALCULE-LES
    const productsTotal = totals?.subtotal || getCartTotal();
    const deliveryFee = totals?.deliveryFee || getDeliveryFee();
    const totalAmount = totals?.total || getFinalTotal();

    console.log("💰 Totaux utilisés:", { 
      source: totals ? 'from params' : 'calculated',
      productsTotal, 
      deliveryFee, 
      totalAmount 
    });

    // Vérification minimum de commande (utilise le subtotal)
    if (productsTotal < 500) {
      return { 
        success: false, 
        message: `Commande minimum 500 FCFA. Votre sous-total est ${productsTotal.toLocaleString()} FCFA.` 
      };
    }

    const customerData = customerInfo || {
      email: "guest@example.com",
      firstName: "Client",
      lastName: "Invité",
      phone: "00000000"
    };

    if (!customerData.email || !customerData.phone) {
      return { 
        success: false, 
        message: "L'email et le téléphone sont requis" 
      };
    }

    try {
      // 2. Créer la commande dans le backend Laravel
      const orderData = {
        cartItems: cart,
        customerInfo: customerData,
        payment_method: paymentMethod,
        subtotal: productsTotal,       // Produits seulement
        delivery_fee: deliveryFee,     // Frais de livraison
        total: totalAmount             // Total final
      };

      console.log("📤 1. Création commande dans Laravel:", orderData);
      const orderResponse = await api.post("/orders", orderData);
      console.log("✅ Réponse commande:", orderResponse.data);

      const orderId = orderResponse.data.order_id;
      if (!orderId) {
        throw new Error("Le backend n'a pas retourné d'order_id");
      }

      // 3. Créer la facture auprès de PayDunya
      console.log("📤 2. Création facture PayDunya pour order:", orderId);

      const invoicePayload = {
        invoice: {
          items: [
            // Items produits
            ...cart.map(item => ({
              name: item.name,
              quantity: item.quantity,
              unit_price: item.price.toString(),
              total_price: (item.price * item.quantity).toString(),
            })),
            // Item frais de livraison (si > 0)
            ...(deliveryFee > 0 ? [{
              name: "Frais de livraison",
              quantity: 1,
              unit_price: deliveryFee.toString(),
              total_price: deliveryFee.toString(),
              description: "Livraison selon nos tarifs"
            }] : [])
          ],
          total_amount: totalAmount.toString(),
          description: `Commande #${orderId} - Agro Oremi`,
        },
        store: {
          name: PAYDUNYA_CONFIG.STORE_NAME,
        },
        actions: {
          cancel_url: 'http://localhost:5173/cart',
          return_url: `http://localhost:5173/checkout-success?order=${orderId}&total=${totalAmount}`,
        },
        custom_data: {
          order_id: orderId,
          delivery_fee: deliveryFee.toString(),
          subtotal: productsTotal.toString()
        }
      };

      console.log("📤 Payload PayDunya:", JSON.stringify(invoicePayload, null, 2));

      const paydunyaResponse = await fetch(PAYDUNYA_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'PAYDUNYA-MASTER-KEY': PAYDUNYA_CONFIG.MASTER_KEY,
          'PAYDUNYA-PRIVATE-KEY': PAYDUNYA_CONFIG.PRIVATE_KEY,
          'PAYDUNYA-PUBLIC-KEY': PAYDUNYA_CONFIG.PUBLIC_KEY,
          'PAYDUNYA-TOKEN': PAYDUNYA_CONFIG.TOKEN,
        },
        body: JSON.stringify(invoicePayload),
      });

      const paydunyaData = await paydunyaResponse.json();
      console.log("✅ Réponse PayDunya:", paydunyaData);

      // 4. Redirection vers PayDunya si succès
      if (paydunyaData.response_code === '00') {
        return { 
          success: true, 
          url: paydunyaData.response_text,
          message: 'Redirection vers PayDunya...',
          data: { 
            orderId,
            totals: { productsTotal, deliveryFee, totalAmount }
          }
        };
      } else {
        return { 
          success: false, 
          message: paydunyaData.response_text || 'Erreur PayDunya',
          data: paydunyaData
        };
      }

    } catch (err: any) {
      console.error("❌ Erreur checkout:", err);
      return { 
        success: false, 
        message: err.message || "Erreur serveur",
        error: err.response?.data
      };
    }
  };

  const value = useMemo(() => ({ 
    cart, 
    addToCart, 
    removeFromCart, 
    clearCart, 
    getCartCount,
    getCartTotal,
    getDeliveryFee,
    getFinalTotal,
    checkout 
  }), [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};