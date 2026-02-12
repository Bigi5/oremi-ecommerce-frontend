import { Link } from "react-router-dom";
import { Facebook, Instagram, MessageCircle, Mail, Phone, MapPin, Sparkles } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-[#006414] text-white overflow-hidden">
      {/* Effet de particules subtiles */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        <div className="absolute top-10 left-10 w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-20 w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: "0.5s" }}></div>
        <div className="absolute bottom-20 left-1/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDelay: "1s" }}></div>
      </div>

      {/* Contenu principal */}
      <div className="relative max-w-7xl mx-auto px-8 py-24 grid grid-cols-1 md:grid-cols-4 gap-16">
        
        {/* MARQUE avec animation */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center group hover:bg-white/20 transition-all duration-500">
                <Sparkles className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
              </div>
              <div className="absolute -inset-1 rounded-full bg-white/5 group-hover:bg-white/10 transition-all duration-500 blur-sm"></div>
            </div>
            <h2
              className="text-4xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent"
              style={{ fontFamily: "Playfair Display" }}
            >
              OREMI
            </h2>
          </div>
          <p className="text-white/80 leading-relaxed max-w-md text-lg mb-8">
            Une boutique moderne dédiée aux produits frais, locaux et soigneusement sélectionnés.
            Frais de la ferme directement à votre table.
          </p>
          
          {/* Réseaux sociaux */}
          <div className="flex gap-4">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center group transition-all duration-300 hover:scale-110"
              aria-label="Facebook"
            >
              <Facebook className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center group transition-all duration-300 hover:scale-110"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </a>
            <a
              href="https://wa.me/22900000000"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#1da851] flex items-center justify-center group transition-all duration-300 hover:scale-110"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </a>
          </div>
        </div>

        {/* MENU avec animations */}
        <div>
          <div className="relative">
            <h3 className="uppercase text-sm tracking-widest mb-8 text-white/70 relative inline-block">
              Navigation
              <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-white/30 rounded-full"></span>
            </h3>
          </div>
          <ul className="space-y-5">
            {[
              { to: "/", label: "Accueil" },
              { to: "/shop", label: "Boutique" },
              { to: "/cart", label: "Panier" },
              { to: "/contact", label: "Contact" },
              { to: "/about", label: "À Propos" },
            ].map((item, index) => (
              <li key={item.to} className="group">
                <Link
                  to={item.to}
                  className="flex items-center text-white/90 hover:text-white transition-all duration-300 group-hover:translate-x-2"
                >
                  <span className="w-0 group-hover:w-2 h-0.5 bg-white/50 mr-0 group-hover:mr-2 transition-all duration-300"></span>
                  <span className="text-sm tracking-wide">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* CONTACT avec icônes */}
        <div>
          <div className="relative">
            <h3 className="uppercase text-sm tracking-widest mb-8 text-white/70 relative inline-block">
              Contact
              <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-white/30 rounded-full"></span>
            </h3>
          </div>
          <ul className="space-y-5">
            <li className="flex items-start gap-3 group">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="text-white/70 text-xs block mb-1">Email</span>
                <a 
                  href="mailto:contact@oremi.com" 
                  className="text-white/90 hover:text-white transition-colors text-sm"
                >
                  contactoremi01@gmail.com
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3 group">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-white/70 text-xs block mb-1">Téléphone</span>
                <a 
                  href="tel:+22900000000" 
                  className="text-white/90 hover:text-white transition-colors text-sm"
                >
                  +229 01 43 61 77 69
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3 group">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-white/70 text-xs block mb-1">Adresse</span>
                <span className="text-white/90 text-sm">Parakou, Bénin</span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* BARRE BASSE avec effet de bordure animé */}
      <div className="relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
        <div className="border-t border-white/10 pt-8 pb-8">
          <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="text-white/70 text-sm">
                © {currentYear} OREMI — Boutique Premium. Tous droits réservés.
              </p>
            </div>
            <div className="flex items-center gap-6 text-white/60 text-xs">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Confidentialité
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Conditions
              </Link>
              <Link to="/sitemap" className="hover:text-white transition-colors">
                Plan du site
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}