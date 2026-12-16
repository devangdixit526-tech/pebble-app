import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, CheckCircle2, ShieldAlert, BadgeCheck, Landmark, CreditCard, ChevronDown } from "lucide-react";

export default function ProfilePage() {
  const { user , logout } = useAuth();
  const [bio, setBio] = useState(user?.bio || "Product designer in Bengaluru · Splitting Manali treks, Goa trips, and filter coffee.");

  return (
    <div className="max-w-[1000px] mx-auto p-6 flex flex-col gap-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Profile & Settings</h1>
            <p className="text-xs text-gray-500 mt-0.5">Manage your identity, linked payment accounts, and chat privacy</p>
          </div>
        </div>
        <button className="bg-[#0E6245] hover:bg-[#0B4D36] text-white px-5 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm">
          Save changes
        </button>
      </div>

      {/* Card 1: User Profile */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || "https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav"}
              alt=""
              className="w-16 h-16 rounded-full border border-gray-200"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-900">{user?.name || "Aarav Sharma"}</h2>
                <span className="flex items-center gap-1 bg-[#E8F3EE] text-[#0E6245] text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <CheckCircle2 size={10} /> Verified
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{user?.handle || "@aarav"} · {user?.email || "aarav.sharma@pebble.app"}</p>
            </div>
          </div>
          <button className="border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium text-gray-700">
            Change photo
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Display name</label>
            <input
              type="text"
              value={user?.name || "Aarav Sharma"}
              disabled
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2 text-sm text-gray-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Pebble handle</label>
            <input
              type="text"
              value={user?.handle || "@aarav"}
              disabled
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3.5 py-2 text-sm text-gray-800 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Short bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3.5 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
            rows={2}
          />
        </div>
      </div>

      {/* Card 2: Wallet & Payment Methods */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-bold text-gray-900">Wallet & Payment Methods</h3>
            <p className="text-xs text-gray-500 mt-0.5">Instant transfers and split settlements use your default account</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-xl text-gray-900">₹{user?.walletBalance?.toLocaleString("en-IN") || "12,450"}</span>
            <button className="border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium text-gray-700">
              Cash out
            </button>
          </div>
        </div>

        {/* Bank & Card list */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3.5 border border-gray-100 bg-[#F9FBF9] rounded-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-[#0E6245] rounded-lg">
                <Landmark size={18} />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-gray-900">HDFC Bank – 4821 · UPI Linked</h4>
                <p className="text-xs text-gray-500">Instant UPI & IMPS transfer · Zero fee</p>
              </div>
            </div>
            <span className="bg-[#E8F3EE] text-[#0E6245] text-[10px] font-bold px-2.5 py-1 rounded-full">
              Default
            </span>
          </div>

          <div className="flex items-center justify-between p-3.5 border border-gray-100 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 text-gray-600 rounded-lg">
                <CreditCard size={18} />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-gray-900">ICICI RuPay Credit – 9014</h4>
                <p className="text-xs text-gray-500">Backup card · Expires 09/28</p>
              </div>
            </div>
            <button className="border border-gray-200 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700">
              Set default
            </button>
          </div>
        </div>

        {/* Setting toggles */}
        <div className="border-t border-gray-100 pt-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm text-gray-900">Require UPI PIN over ₹2,000</h4>
              <p className="text-xs text-gray-500">Extra verification before sending larger in-chat payments</p>
            </div>
            <input type="checkbox" defaultChecked className="accent-[#0E6245] w-4 h-4 cursor-pointer" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm text-gray-900">Auto-accept split requests under ₹500</h4>
              <p className="text-xs text-gray-500">Only applies to verified contacts in group threads</p>
            </div>
            <input type="checkbox" className="accent-[#0E6245] w-4 h-4 cursor-pointer" />
          </div>
        </div>
      </div>

      {/* Card 3: AI Assistant & Safety */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h3 className="font-bold text-gray-900 mb-4">AI Assistant & Safety</h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm text-gray-900">Auto-detect expenses & bill splits</h4>
              <p className="text-xs text-gray-500">Automatically generate split cards when bills are mentioned in group chats</p>
            </div>
            <input type="checkbox" defaultChecked className="accent-[#0E6245] w-4 h-4 cursor-pointer" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm text-gray-900">AI Scam & Phishing Shield</h4>
              <p className="text-xs text-gray-500">Warn before sending money to new contacts or suspicious requests</p>
            </div>
            <input type="checkbox" defaultChecked className="accent-[#0E6245] w-4 h-4 cursor-pointer" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm text-gray-900">Smart Reply & Tone Polish</h4>
              <p className="text-xs text-gray-500">Show contextual reply chips and message rewrite suggestions</p>
            </div>
            <input type="checkbox" defaultChecked className="accent-[#0E6245] w-4 h-4 cursor-pointer" />
          </div>
        </div>
      </div>

      {/* Card 4: Account Actions */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex justify-between items-center">
        <div>
          <h4 className="font-bold text-gray-900">Account & Sessions</h4>
          <p className="text-xs text-gray-500 mt-0.5">Sign out of active desktop sessions or deactivate your Pebble wallet</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={logout}
            className="px-4 py-2 border border-gray-200 hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            Sign out
          </button>
          <button className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-semibold">
            Deactivate account
          </button>
        </div>
      </div>
    </div>
  );
}