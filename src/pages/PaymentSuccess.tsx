import { Link } from "react-router-dom";

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="bg-white p-8 rounded shadow text-center max-w-md">
        <h1 className="text-3xl font-bold text-green-700 mb-4">
          Paiement réussi 🎉
        </h1>
        <p className="text-gray-600 mb-6">
          Merci pour votre commande. Votre paiement a été confirmé.
        </p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 bg-green-700 text-white rounded hover:bg-green-800"
        >
          Retour à la boutique
        </Link>
      </div>
    </div>
  );
}
