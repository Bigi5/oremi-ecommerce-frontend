import { Link } from "react-router-dom";

export default function PaymentCancel() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-red-50">
      <div className="bg-white p-8 rounded shadow text-center max-w-md">
        <h1 className="text-3xl font-bold text-red-600 mb-4">
          Paiement annulé ❌
        </h1>
        <p className="text-gray-600 mb-6">
          Le paiement n’a pas été effectué. Vous pouvez réessayer.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/cart"
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Retour au panier
          </Link>
          <Link
            to="/shop"
            className="px-4 py-2 bg-green-700 text-white rounded hover:bg-green-800"
          >
            Boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
