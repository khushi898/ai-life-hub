import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import API from "../api";
import Navbar from "../components/Navbar";

function UpgradeSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("checking"); // checking | success | error

  useEffect(() => {
    const verify = async () => {
      const sessionId = searchParams.get("session_id"); // from the URL
      if (!sessionId) return setStatus("error");

      try {
        const res = await API.get(`/payments/verify/${sessionId}`);
        // Save the updated user (now isPro: true) so the navbar knows
        localStorage.setItem("user", JSON.stringify(res.data.user));
        setStatus("success");
      } catch (err) {
        console.log(err);
        setStatus("error");
      }
    };
    verify();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-md mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          {status === "checking" && <p className="text-gray-500">Checking your payment...</p>}

          {status === "success" && (
            <>
              <p className="text-5xl mb-4">🎉</p>
              <h2 className="text-2xl font-bold text-gray-800">You're now Pro!</h2>
              <p className="text-gray-500 mt-2">Thanks for supporting AI Life Hub.</p>
              <Link to="/tasks" className="inline-block mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold">
                Back to my tasks
              </Link>
            </>
          )}

          {status === "error" && (
            <>
              <h2 className="text-2xl font-bold text-red-500">Payment not confirmed</h2>
              <Link to="/upgrade" className="inline-block mt-6 text-indigo-600 hover:underline">
                Try again
              </Link>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default UpgradeSuccess;