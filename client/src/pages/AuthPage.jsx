import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Sparkles, ArrowRight, UserPlus, LogIn, Wallet } from "lucide-react";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    handle: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isSignup) {
        await register(formData);
      } else {
        await login(formData.email, formData.password);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Authentication failed. Check server connection."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (email) => {
    setError("");
    setSubmitting(true);
    try {
      await login(email, "password123");
    } catch (err) {
      setError(err.response?.data?.message || "Demo login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-8">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-10 h-10 bg-[#0E6245] rounded-xl flex items-center justify-center text-white font-bold text-lg">
            P
          </div>
          <div>
            <h1 className="font-bold text-xl text-gray-900 leading-none">
              Pebble
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Smart Trip Splits, Chat & Wallet
            </p>
          </div>
        </div>

        {/* Toggle Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setIsSignup(false);
              setError("");
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              !isSignup
                ? "bg-white text-gray-900 shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignup(true);
              setError("");
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              isSignup
                ? "bg-white text-gray-900 shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5 rounded-xl mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {isSignup && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Devang Dixit"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Pebble Handle
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="@devang"
                    value={formData.handle}
                    onChange={(e) =>
                      setFormData({ ...formData, handle: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="devang@pebble.app"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full bg-[#0E6245] hover:bg-[#0B4D36] text-white py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSignup ? <UserPlus size={16} /> : <LogIn size={16} />}
            <span>
              {submitting
                ? "Please wait..."
                : isSignup
                ? "Create Account & Get ₹5,000 Wallet"
                : "Sign In to Pebble"}
            </span>
          </button>
        </form>

        {/* Quick Demo Accounts */}
        <div className="mt-6 pt-5 border-t border-gray-100">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
            Quick 1-Click Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Aarav (@aarav)", email: "aarav.sharma@pebble.app" },
              { name: "Ananya (@ananya)", email: "ananya.verma@pebble.app" },
              { name: "Rohan (@rohan)", email: "rohan.mehta@pebble.app" },
              { name: "Kabir (@kabir)", email: "kabir.singh@pebble.app" },
            ].map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => handleDemoLogin(demo.email)}
                className="text-left px-3 py-2 rounded-xl border border-gray-200 hover:border-[#0E6245] hover:bg-[#EEF4F0] text-xs font-medium text-gray-700 transition-all cursor-pointer truncate"
              >
                {demo.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}