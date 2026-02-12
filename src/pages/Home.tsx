import { Link } from 'react-router-dom';
import { Leaf, Truck, Heart, Sprout, ArrowRight, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../services/api';

interface Product {
  id: number;
  name: string;
  price: number;
  unit: string;
  origin?: string;
  image: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Lien WhatsApp pour rejoindre le groupe (à personnaliser)
  const whatsappGroupLink = "https://wa.me/1234567890?text=Bonjour%2C%20je%20souhaite%20rejoindre%20le%20groupe%20%3A)";
  
  // Lien WhatsApp pour le bouton flottant (à personnaliser)
  const whatsappChatLink = "https://wa.me/43617769?text=Bonjour%2C%20j%27ai%20une%20question%20%C3%A0%20propos%20de%20vos%20produits.";

  useEffect(() => {
    api
      .get('/products')
      .then((res) => {
        const lastProducts = res.data.data.slice(-5).reverse();
        setProducts(lastProducts);
      })
      .catch((err) => {
        console.error('Erreur chargement produits', err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* ================= BOUTON WHATSAPP FLOTTANT ================= */}
      <a
        href={whatsappChatLink}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
        aria-label="Contactez-nous sur WhatsApp"
      >
        <MessageCircle size={28} />
      </a>

      {/* ================= HERO SECTION (CHEVAUCHE L'ESPACE RÉSERVÉ) ================= */}
      <section className="relative overflow-hidden -mt-32 md:-mt-44 lg:-mt-48"> {/* Décalage négatif pour chevaucher */}
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg"
            alt="Produits frais biologiques"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#006414]/90 via-[#006414]/60 to-[#006414]/30" />
        </div>

        {/* Ajustement du padding pour compenser le décalage */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-40 md:pt-52 lg:pt-56 pb-24"> /* Ajout de padding top */
          <div className="max-w-xl">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <span className="text-sm text-white font-medium">100% Local & Bio</span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
              L'excellence
              <span className="block mt-2">agricole locale</span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed max-w-lg">
              Découvrez une sélection rigoureuse de produits frais, 
              cultivés avec passion par nos agriculteurs partenaires.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-[#006414] rounded-full font-semibold hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Explorer la boutique
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <a
                href={whatsappGroupLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 bg-transparent text-white rounded-full font-semibold border-2 border-white hover:bg-white/10 transition-all duration-300 text-center"
              >
                Rejoindre notre groupe
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= VALUE PROPOSITION ================= */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Notre engagement, votre confiance
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Des valeurs qui guident chacun de nos choix, de la production à votre table.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Leaf,
                label: 'Agriculture biologique',
                description: 'Certifiée sans pesticides ni OGM'
              },
              {
                icon: Truck,
                label: 'Circuit ultra-court',
                description: 'Producteur à consommateur en moins de 48h'
              },
              {
                icon: Heart,
                label: 'Soutien local',
                description: '100% des producteurs de votre région'
              },
              {
                icon: Sprout,
                label: 'Éco-responsabilité',
                description: 'Emballages biodégradables et compostables'
              },
            ].map(({ icon: Icon, label, description }, i) => (
              <div
                key={i}
                className="group p-8 rounded-2xl bg-gradient-to-br from-green-50 to-white border border-green-100 hover:border-green-300 transition-all duration-300 hover:shadow-lg"
              >
                <div className="w-14 h-14 rounded-full bg-[#006414]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="text-[#006414] w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{label}</h3>
                <p className="text-gray-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED PRODUCTS ================= */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-white to-green-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16">
            <div className="mb-8 lg:mb-0">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Nos produits du moment
              </h2>
              <p className="text-gray-600 text-lg max-w-2xl">
                Une sélection exclusive de produits fraîchement récoltés
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center text-[#006414] font-semibold hover:text-green-700 transition-colors"
            >
              Voir tous les produits
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#006414]"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
                >
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <div className="mb-2">
                      <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-1">
                        {product.name}
                      </h3>
                      {product.origin && (
                        <p className="text-sm text-gray-500 flex items-center">
                          <span className="w-1 h-1 rounded-full bg-[#006414] mr-2"></span>
                          {product.origin}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-[#006414]">
                        {product.price.toFixed(0)} FCFA
                      </span>
                      <span className="text-sm text-gray-500">/ {product.unit}</span>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-sm font-medium text-[#006414]">
                      Frais
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-16">
            <Link
              to="/shop"
              className="inline-flex items-center px-10 py-4 bg-gradient-to-r from-[#006414] to-green-700 text-white rounded-full font-semibold hover:shadow-xl transition-all duration-300 hover:scale-[1.02] shadow-lg"
            >
              Découvrir notre catalogue complet
              <ArrowRight className="ml-3 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= CTA SECTION ================= */}
      <section className="py-20 bg-gradient-to-r from-[#006414] to-green-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Prêt à consommer différemment ?
          </h2>
          <p className="text-lg text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed">
            Rejoignez notre communauté de consommateurs engagés et recevez chaque semaine
            une sélection de produits frais directement chez vous.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={whatsappGroupLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-[#006414] rounded-full font-semibold hover:bg-gray-50 transition-all duration-300 shadow-lg"
            >
              Rejoindre notre groupe WhatsApp
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-8 py-4 bg-transparent text-white rounded-full font-semibold border-2 border-white hover:bg-white/10 transition-all duration-300"
            >
              Contactez-nous
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}