import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import logo from '../assets/logo.png';

export default function Header() {
  const { getCartCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Effet de disparition/apparition
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        // Scrolling down - cacher le header
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY.current) {
        // Scrolling up - montrer le header
        setIsVisible(true);
      }
      
      // Effet visuel au scroll
      setIsScrolled(currentScrollY > 50);
      
      lastScrollY.current = currentScrollY;
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const cartCount = getCartCount();
  const navItems = [
    { name: "Accueil", path: "/" },
    { name: "Boutique", path: "/shop" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <>
      {/* Header qui disparaît au scroll */}
      <header
        className={`w-full z-50 transition-all duration-500 ease-in-out ${
          isVisible 
            ? 'translate-y-0 opacity-100' 
            : '-translate-y-full opacity-0'
        } ${
          isScrolled
            ? "bg-gradient-to-r from-green-50/95 via-white/95 to-green-50/95 backdrop-blur-lg shadow-lg py-3"
            : "bg-gradient-to-r from-green-50 via-white to-green-50 py-5 border-b border-green-100"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo agrandi */}
            <Link
              to="/"
              className="group flex items-center relative transition-transform duration-300 hover:scale-[1.02]"
            >
              <img 
                src={logo} 
                alt="Logo OREMI - Produits Frais Locaux" 
                className="h-24 w-auto object-contain md:h-32 lg:h-40"
                width="400"
                height="200"
              />
            </Link>

            {/* Navigation Desktop */}
            <nav className="hidden md:flex items-center gap-8">
              <div className="flex items-center gap-8 text-base font-medium">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `
                      relative py-2 px-1 transition-all duration-500
                      ${isActive 
                        ? "text-[#006414] font-semibold" 
                        : "text-gray-800 hover:text-[#006414]"
                      }
                      group
                    `}
                  >
                    {item.name}
                    <span className={`
                      absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-500
                      ${location.pathname === item.path 
                        ? "w-full bg-gradient-to-r from-[#006414] to-green-500" 
                        : "w-0 group-hover:w-full bg-gradient-to-r from-[#006414] to-green-500"
                      }
                    `}></span>
                  </NavLink>
                ))}
              </div>

              {/* Panier */}
              <Link
                to="/cart"
                className="relative group ml-4"
              >
                <div className="relative p-3 rounded-xl bg-gradient-to-r from-green-100 to-green-50 hover:from-green-200 hover:to-green-100 transition-all duration-300 group-hover:scale-105 shadow-md hover:shadow-lg border border-green-200">
                  <ShoppingCart className="w-5 h-5 text-[#006414]" />
                  {cartCount > 0 && (
                    <div className="absolute -top-2 -right-2">
                      <div className="relative">
                        <span className="absolute inset-0 animate-ping bg-red-500 rounded-full opacity-75"></span>
                        <span className="relative flex items-center justify-center w-7 h-7 bg-red-600 text-white text-xs font-bold rounded-full border-2 border-white shadow">
                          {cartCount}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs py-1.5 px-3 rounded opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-50 shadow-lg">
                  <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-3 border-r-3 border-b-3 border-l-transparent border-r-transparent border-b-gray-900"></div>
                  Panier ({cartCount})
                </div>
              </Link>
            </nav>

            {/* Bouton menu mobile */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden w-10 h-10 rounded-lg bg-green-100 hover:bg-green-200 flex items-center justify-center transition-all shadow-sm border border-green-200"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 text-[#006414]" />
              ) : (
                <Menu className="w-5 h-5 text-[#006414]" />
              )}
            </button>
          </div>

          {/* Menu mobile */}
          <div
            className={`
              md:hidden overflow-hidden transition-all duration-500 ease-in-out
              ${isMenuOpen 
                ? "max-h-96 opacity-100 mt-4" 
                : "max-h-0 opacity-0"
              }
            `}
          >
            <div className="bg-white rounded-xl shadow-lg p-4 border border-green-200">
              <div className="space-y-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={({ isActive }) => `
                      block py-3 px-4 rounded-lg transition-all duration-300 text-base
                      ${isActive 
                        ? "bg-green-100 text-[#006414] font-semibold border-l-4 border-[#006414]" 
                        : "text-gray-800 hover:bg-green-50 hover:text-[#006414]"
                      }
                    `}
                  >
                    {item.name}
                  </NavLink>
                ))}
                
                {/* Panier mobile */}
                <Link
                  to="/cart"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between py-3 px-4 rounded-lg bg-green-50 hover:bg-green-100 transition-all"
                >
                  <span className="text-gray-800 font-medium">Panier</span>
                  {cartCount > 0 && (
                    <span className="bg-red-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                      {cartCount} article{cartCount > 1 ? "s" : ""}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Barre de progression */}
        <div className={`
          absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#006414]/30 to-transparent
          transition-all duration-1000
          ${isScrolled ? "opacity-100" : "opacity-0"}
        `}></div>
      </header>

      {/* Espace réservé pour le nouveau logo */}
      <div className="h-32 md:h-44 lg:h-48"></div>
    </>
  );
}