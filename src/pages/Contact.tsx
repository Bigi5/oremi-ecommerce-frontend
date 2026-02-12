import { useState, FormEvent } from 'react';
import { Mail, Phone, MapPin, Send, Clock, Users, MessageCircle } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lien WhatsApp pour contact direct (à personnaliser)
  const whatsappLink = "https://wa.me/22960000000?text=Bonjour%20Oremi%2C%20j%27aimerais%20vous%20contacter%20%C3%A0%20propos%20de...";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulation d'envoi de formulaire
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: '', email: '', subject: '', message: '' });
      }, 4000);
    }, 1500);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9]">
      {/* En-tête - REMONTÉ POUR CHEVAUCHER L'ESPACE RÉSERVÉ */}
      <div className="bg-gradient-to-r from-[#006414] to-green-800 text-white pt-40 md:pt-52 lg:pt-56 pb-20 -mt-32 md:-mt-44 lg:-mt-48">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Contactez-nous
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            Nous sommes là pour répondre à vos questions et vous accompagner dans votre 
            expérience avec nos produits locaux et frais.
          </p>
        </div>
      </div>

      {/* Section principale */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne gauche : Informations de contact */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">
                Nos coordonnées
              </h2>
              
              <div className="space-y-8">
                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-[#006414]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                    <a 
                      href="mailto:contact@oremi.com" 
                      className="text-[#006414] hover:text-green-700 transition-colors block"
                    >
                      contactoremi01@gmail.com
                    </a>
                    <a 
                      href="mailto:support@oremi.com" 
                      className="text-[#006414] hover:text-green-700 transition-colors block"
                    >
                     contactoremi01@gmail.com
                    </a>
                    <p className="text-sm text-gray-500 mt-2">Réponse sous 24h</p>
                  </div>
                </div>

                {/* Téléphone */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-[#006414]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Téléphone</h3>
                    <a 
                      href="tel:+22960000000" 
                      className="text-[#006414] hover:text-green-700 transition-colors block text-lg font-medium"
                    >
                      +229 01 43 61 77 69
                    </a>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                      <Clock className="w-4 h-4" />
                      Lun-Ven : 8h - 18h, Sam : 9h - 13h
                    </div>
                  </div>
                </div>

                {/* Adresse */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-[#006414]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Adresse</h3>
                    <p className="text-gray-700">
                      Quartier Wanssirou<br />
                      Parakou, Bénin
                    </p>
                    <p className="text-sm text-gray-500 mt-2">Bureau principal</p>
                  </div>
                </div>

                {/* Bouton WhatsApp */}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full mt-8"
                >
                  <div className="flex items-center justify-center gap-3 px-6 py-4 bg-[#25D366] text-white rounded-xl hover:bg-green-600 transition-colors shadow-sm">
                    <MessageCircle className="w-5 h-5" />
                    <span className="font-semibold">Nous écrire sur WhatsApp</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Notre mission */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="relative h-48 overflow-hidden">
                <img
                  src="https://images.pexels.com/photos/1300510/pexels-photo-1300510.jpeg"
                  alt="Paysage de ferme"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-6 h-6 text-[#006414]" />
                  <h3 className="text-xl font-bold text-gray-900">Notre mission</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Connecter directement les agriculteurs locaux avec les consommateurs, 
                  garantir des produits frais et de qualité, tout en soutenant une 
                  agriculture durable et responsable pour notre communauté.
                </p>
              </div>
            </div>
          </div>

          {/* Colonne droite : Formulaire */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <div className="mb-10">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Envoyez-nous un message
                </h2>
                <p className="text-gray-600">
                  Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais.
                </p>
              </div>

              {submitted ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                    <Send className="w-10 h-10 text-[#006414]" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Message envoyé avec succès !
                  </h3>
                  <p className="text-gray-600 max-w-md mx-auto mb-8">
                    Merci de nous avoir contactés. Notre équipe traite votre demande 
                    et vous répondra dans les 24 heures.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-3 bg-[#006414] text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 mb-3"
                      >
                        Votre nom complet
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#006414] focus:border-transparent outline-none transition-all bg-gray-50 hover:bg-white"
                        placeholder="Jean Kouassi"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 mb-3"
                      >
                        Adresse e-mail
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#006414] focus:border-transparent outline-none transition-all bg-gray-50 hover:bg-white"
                        placeholder="jean@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium text-gray-700 mb-3"
                    >
                      Sujet de votre message
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#006414] focus:border-transparent outline-none transition-all bg-gray-50 hover:bg-white"
                      placeholder="Comment pouvons-nous vous aider ?"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-gray-700 mb-3"
                    >
                      Votre message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#006414] focus:border-transparent outline-none transition-all bg-gray-50 hover:bg-white resize-none"
                      placeholder="Décrivez-nous en détail votre demande, question ou suggestion..."
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-3 transition-all ${
                        loading 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-[#006414] hover:bg-green-700 shadow-lg hover:shadow-xl'
                      }`}
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                          <span>Envoi en cours...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          <span>Envoyer le message</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-gray-500 text-center pt-4">
                    En soumettant ce formulaire, vous acceptez que nous traitions vos données 
                    personnelles conformément à notre politique de confidentialité.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Section FAQ rapide */}
        <div className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Questions fréquentes
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Vous avez peut-être déjà la réponse à votre question ici.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                question: "Quels sont les délais de livraison ?",
                answer: "Nous livrons sous 24-48h dans tout le pays. Les commandes passées avant 14h sont expédiées le jour même."
              },
              {
                question: "Acceptez-vous les retours ?",
                answer: "Oui, nous acceptons les retours sous 7 jours pour les produits non périssables et non ouverts."
              },
              {
                question: "Comment devenir fournisseur ?",
                answer: "Contactez-nous à l'adresse fournisseurs@oremi.com avec les détails de vos produits."
              },
              {
                question: "Quels modes de paiement acceptez-vous ?",
                answer: "Paiement à la livraison (cash), mobile money, et virement bancaire."
              },
              {
                question: "Proposez-vous des paniers découverte ?",
                answer: "Oui, nous avons des paniers saisonniers avec une sélection de produits frais."
              },
              {
                question: "Comment rejoindre votre groupe WhatsApp ?",
                answer: "Cliquez sur le bouton WhatsApp en bas à droite de l'écran pour rejoindre notre communauté."
              }
            ].map((faq, index) => (
              <div 
                key={index} 
                className="bg-white rounded-xl p-6 border border-gray-200 hover:border-green-300 transition-colors"
              >
                <h3 className="font-bold text-gray-900 mb-3">{faq.question}</h3>
                <p className="text-gray-600 text-sm">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}