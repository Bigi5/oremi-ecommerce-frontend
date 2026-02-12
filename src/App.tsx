// src/App.tsx - VERSION CORRIGÉE
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";

// Pages front
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Contact from "./pages/Contact";
import Checkout from "./pages/Checkout";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import MyOrders from "./pages/MyOrders";

// Admin
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import AdminUsers from "./pages/AdminUsers";
import AdminSettings from "./pages/AdminSettings";
import AdminOrderDetail from "./pages/AdminOrderDetail"; // AJOUTEZ CETTE LIGNE
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* ======== ROUTES PUBLIQUES FRONT ======== */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/shop" element={<Layout><Shop /></Layout>} />
            <Route path="/product/:id" element={<Layout><ProductDetail /></Layout>} />
            <Route path="/cart" element={<Layout><Cart /></Layout>} />
            <Route path="/checkout" element={<Layout><Checkout /></Layout>} />
            <Route path="/contact" element={<Layout><Contact /></Layout>} />
            <Route path="/checkout-success" element={<Layout><CheckoutSuccess /></Layout>} />
            <Route path="/my-orders" element={<Layout><MyOrders /></Layout>} />

            {/* ======== ROUTES ADMIN ======== */}
            <Route path="/admin/login" element={<AdminLogin />} />
            
            {/* Routes protégées Admin */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/admin/products" element={
              <ProtectedRoute>
                <AdminProducts />
              </ProtectedRoute>
            } />
            
            <Route path="/admin/orders" element={
              <ProtectedRoute>
                <AdminOrders />
              </ProtectedRoute>
            } />
            
            {/* AJOUTEZ CETTE ROUTE POUR LES DÉTAILS D'UNE COMMANDE */}
            <Route path="/admin/orders/:id" element={
              <ProtectedRoute>
                <AdminOrderDetail />
              </ProtectedRoute>
            } />
            
            <Route path="/admin/users" element={
              <ProtectedRoute>
                <AdminUsers />
              </ProtectedRoute>
            } />
            
            <Route path="/admin/settings" element={
              <ProtectedRoute>
                <AdminSettings />
              </ProtectedRoute>
            } />

            {/* Redirection par défaut pour /admin */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

            {/* ======== PAGE NON TROUVÉE ======== */}
            <Route path="*" element={<Layout><h1 className="text-center mt-20 text-2xl">Page non trouvée</h1></Layout>} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;