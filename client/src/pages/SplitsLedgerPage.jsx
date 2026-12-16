import { useState, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  Sparkles,
  Plus,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  Receipt,
} from "lucide-react";

export default function SplitsLedgerPage({ activeTrip }) {
  const { user, fetchUser } = useAuth();
  const [splits, setSplits] = useState([]);
  const [ledger, setLedger] = useState({ youOwe: 0, youAreOwed: 1800 });
  const [loading, setLoading] = useState(true);
  const [settlingId, setSettlingId] = useState(null);

  // Create Split Form State
  const [note, setNote] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [selectedHandles, setSelectedHandles] = useState(["aarav", "ananya", "rohan", "kabir"]);
  const [creating, setCreating] = useState(false);

  const availableFriends = [
    { handle: "aarav", name: "Aarav (You)" },
    { handle: "ananya", name: "Ananya" },
    { handle: "rohan", name: "Rohan" },
    { handle: "kabir", name: "Kabir" },
  ];

  const fetchLedger = async () => {
    if (!activeTrip?.id) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/splits/trip/${activeTrip.id}`);
      if (data.success) {
        setLedger(data.ledger);
        setSplits(data.splits);
      }
    } catch (err) {
      // Fallback demo data if trip ID isn't in DB yet
      setLedger({ youOwe: 950, youAreOwed: 1800 });
      setSplits([
        {
          _id: "demo-split-1",
          note: "Thukpa & momos at Cafe 1947",
          totalAmount: 1800,
          aiDetected: true,
          createdBy: { _id: "u1", name: "Aarav Sharma", handle: "@aarav" },
          participants: [
            { user: { _id: "u2", name: "Ananya Iyer", handle: "@ananya" }, amount: 600, status: "PENDING" },
            { user: { _id: "u3", name: "Rohan Verma", handle: "@rohan" }, amount: 600, status: "PENDING" },
            { user: { _id: "u4", name: "Kabir Nair", handle: "@kabir" }, amount: 600, status: "PAID" },
          ],
        },
        {
          _id: "demo-split-2",
          note: "Solang Valley Snow Cab & Gear",
          totalAmount: 3800,
          aiDetected: false,
          createdBy: { _id: "u3", name: "Rohan Verma", handle: "@rohan" },
          participants: [
            { user: { _id: user?._id || "u1", name: "Aarav Sharma", handle: "@aarav" }, amount: 950, status: "PENDING" },
            { user: { _id: "u2", name: "Ananya Iyer", handle: "@ananya" }, amount: 950, status: "PAID" },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, [activeTrip?.id]);

  const toggleHandle = (handle) => {
    setSelectedHandles((prev) =>
      prev.includes(handle) ? prev.filter((h) => h !== handle) : [...prev, handle]
    );
  };

  const handleCreateSplit = async (e) => {
    e.preventDefault();
    if (!note || !totalAmount || selectedHandles.length === 0) return;
    setCreating(true);
    try {
      const { data } = await api.post("/splits", {
        tripId: activeTrip.id,
        totalAmount: Number(totalAmount),
        note,
        participantHandles: selectedHandles,
        aiDetected: false,
      });
      if (data.success) {
        setNote("");
        setTotalAmount("");
        fetchLedger();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not create split (Check login token)");
    } finally {
      setCreating(false);
    }
  };

  const handleSettleShare = async (splitId) => {
    setSettlingId(splitId);
    try {
      const { data } = await api.post(`/splits/${splitId}/settle`, {
        paymentSource: "PEBBLE_WALLET",
      });
      if (data.success) {
        await fetchUser(); // Refresh wallet balance in sidebar
        await fetchLedger();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Settlement failed");
    } finally {
      setSettlingId(null);
    }
  };

  const perPersonPreview =
    totalAmount && selectedHandles.length > 0
      ? (Number(totalAmount) / selectedHandles.length).toFixed(0)
      : 0;

  return (
    <div className="max-w-[1100px] mx-auto p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {activeTrip?.title || "Manali Winter Trek"} · Bill Splits & Ledger
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Track shared group expenses and settle instantly via Pebble Wallet
          </p>
        </div>
      </div>

      {/* AI Auto-Detect Callout Banner */}
      <div className="bg-[#E8F3EE] border border-[#BBDCD0] rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#0E6245] text-white rounded-xl">
            <Sparkles size={16} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#0E6245]">
              AI detected from chat: Dinner bill ₹1,800 (3 people) — Auto-filled
            </p>
            <p className="text-[11px] text-gray-600 mt-0.5">
              Mention any ₹ amount in group chat to automatically stage a split card
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setNote("Dinner at Mall Road Bistro");
            setTotalAmount("1800");
          }}
          className="bg-white text-[#0E6245] border border-[#BBDCD0] hover:bg-emerald-50 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
        >
          Fill from AI
        </button>
      </div>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Create Split + Active Split Cards */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Quick Split Creator Card */}
          <form
            onSubmit={handleCreateSplit}
            className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                <Receipt size={16} className="text-[#0E6245]" />
                Split a New Expense
              </h2>
              {perPersonPreview > 0 && (
                <span className="text-xs font-bold text-[#0E6245] bg-[#E8F3EE] px-2.5 py-1 rounded-full">
                  ₹{Number(perPersonPreview).toLocaleString("en-IN")} / person
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  Expense Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Thukpa & momos at Cafe 1947"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  Total Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="1800"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1.5">
                Split Equally Between ({selectedHandles.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {availableFriends.map((friend) => {
                  const active = selectedHandles.includes(friend.handle);
                  return (
                    <button
                      type="button"
                      key={friend.handle}
                      onClick={() => toggleHandle(friend.handle)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#0E6245] text-white border-[#0E6245]"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {friend.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={creating}
                className="flex items-center gap-1.5 bg-[#0E6245] hover:bg-[#0B4D36] text-white px-5 py-2 rounded-xl text-sm font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Plus size={16} />
                {creating ? "Creating Split..." : "Request Split"}
              </button>
            </div>
          </form>

          {/* Split Feed */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Trip Expense Timeline ({splits.length})
            </h3>

            {loading ? (
              <div className="text-center py-8 text-sm text-gray-500">Loading splits...</div>
            ) : (
              splits.map((split) => {
                const myPendingEntry = split.participants?.find(
                  (p) =>
                    (p.user?._id === user?._id || p.user?.handle === "@aarav") &&
                    p.status === "PENDING" &&
                    split.createdBy?.handle !== "@aarav"
                );

                return (
                  <div
                    key={split._id}
                    className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-base text-gray-900">{split.note}</h4>
                          {split.aiDetected && (
                            <span className="flex items-center gap-1 bg-[#E8F3EE] text-[#0E6245] text-[10px] font-bold px-2 py-0.5 rounded-full">
                              <Sparkles size={10} /> AI Split
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Paid by <span className="font-semibold text-gray-700">{split.createdBy?.name}</span> · Total ₹{split.totalAmount?.toLocaleString("en-IN")}
                        </p>
                      </div>

                      {myPendingEntry && (
                        <button
                          onClick={() => handleSettleShare(split._id)}
                          disabled={settlingId === split._id}
                          className="bg-[#0E6245] hover:bg-[#0B4D36] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0"
                        >
                          {settlingId === split._id
                            ? "Paying..."
                            : `Pay ₹${myPendingEntry.amount?.toLocaleString("en-IN")}`}
                        </button>
                      )}
                    </div>

                    {/* Participant Breakdown */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                      {split.participants?.map((p, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-xl text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-800">{p.user?.name}</span>
                            <span className="text-gray-400">₹{p.amount}</span>
                          </div>
                          {p.status === "PAID" ? (
                            <span className="flex items-center gap-1 text-[#0E6245] font-bold text-[11px]">
                              <CheckCircle2 size={13} /> Paid
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-amber-600 font-semibold text-[11px]">
                              <Clock size={13} /> Pending
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Group Ledger Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-5 sticky top-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Group Ledger</h3>
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Users size={14} /> 4 members
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-50/70 border border-red-100 rounded-xl p-3.5">
              <div className="flex items-center gap-1 text-red-600 text-xs font-semibold">
                <ArrowUpRight size={14} />
                <span>You owe</span>
              </div>
              <p className="text-xl font-bold text-gray-900 mt-1">
                ₹{ledger.youOwe?.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="bg-[#E8F3EE] border border-[#BBDCD0] rounded-xl p-3.5">
              <div className="flex items-center gap-1 text-[#0E6245] text-xs font-semibold">
                <ArrowDownLeft size={14} />
                <span>You are owed</span>
              </div>
              <p className="text-xl font-bold text-gray-900 mt-1">
                ₹{ledger.youAreOwed?.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100 text-xs text-gray-600 leading-relaxed">
            Net group balance:{" "}
            <span
              className={`font-bold ${
                ledger.youAreOwed - ledger.youOwe >= 0 ? "text-[#0E6245]" : "text-red-600"
              }`}
            >
              {ledger.youAreOwed - ledger.youOwe >= 0
                ? `+₹${(ledger.youAreOwed - ledger.youOwe).toLocaleString("en-IN")} in your favor`
                : `-₹${Math.abs(ledger.youAreOwed - ledger.youOwe).toLocaleString("en-IN")} payable`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}