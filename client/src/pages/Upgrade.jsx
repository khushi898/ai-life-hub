import { useState } from "react";
import API from "../api";
import Navbar from "../components/Navbar";

function Upgrade() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const goPro = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.post("/payments/checkout");
      window.location.href = res.data.url; // go to Stripe's payment page
    } catch (err) {
      setError(err.response?.data?.message || "Could not start payment");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-md mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800">⭐ AI Life Hub Pro</h2>
          <p className="text-gray-500 mt-2">One-time payment, yours forever</p>
          <p className="text-5xl font-bold text-indigo-600 my-6">£4.99</p>

          <ul className="text-left text-gray-700 space-y-2 mb-8">
            <li>✅ Pro badge on your account</li>
            <li>✅ Support the app</li>
            <li>✅ Future Pro features first</li>
          </ul>

          {user.isPro ? (
            <p className="bg-green-100 text-green-700 font-semibold rounded-lg py-3">
              You're already Pro 🎉
            </p>
          ) : (
            <button
              onClick={goPro}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Opening Stripe..." : "Go Pro – £4.99"}
            </button>
          )}

          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
          <p className="text-xs text-gray-400 mt-4">Test mode: use card 4242 4242 4242 4242</p>
        </div>
      </main>
    </div>
  );
}

export default Upgrade;