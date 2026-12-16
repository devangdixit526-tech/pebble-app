import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Send,
  ShieldCheck,
  Wallet,
  Building2,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  X,
} from "lucide-react";
import api from "../api/axios";

export default function PaymentsPage() {
  const { user, setUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState("all"); // "all" | "sent" | "received"

  // Send Payment Form
  const [recipientHandle, setRecipientHandle] = useState("@rohan");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [paySource, setPaySource] = useState("PEBBLE_WALLET"); // "PEBBLE_WALLET" | "UPI_BANK"
  const [sending, setSending] = useState(false);

  // Add Money Modal
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState("1000");
  const [addingMoney, setAddingMoney] = useState(false);

  const quickFriends = [
    { name: "Aarav", handle: "@aarav" },
    { name: "Ananya", handle: "@ananya" },
    { name: "Rohan", handle: "@rohan" },
    { name: "Kabir", handle: "@kabir" },
  ].filter((f) => f.handle.toLowerCase() !== user?.handle?.toLowerCase());

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/payments/history");
      if (data.success) {
        setTransactions(data.transactions || []);
        if (typeof data.walletBalance === "number") {
          setUser((prev) => ({ ...prev, walletBalance: data.walletBalance }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch payment history:", err);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSendPayment = async (e) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!recipientHandle.trim() || !numericAmount || numericAmount <= 0) {
      alert("Please enter a valid recipient handle and amount");
      return;
    }

    setSending(true);
    try {
      const cleanHandle = recipientHandle.trim().startsWith("@")
        ? recipientHandle.trim().toLowerCase()
        : `@${recipientHandle.trim().toLowerCase()}`;

      const { data } = await api.post("/payments/send", {
        recipientHandle: cleanHandle,
        amount: numericAmount,
        note: note.trim() || "Peer transfer",
        paymentSource: paySource,
      });

      if (data.requiresShieldConfirmation) {
        const confirmed = window.confirm(data.warning);
        if (confirmed) {
          const retryRes = await api.post("/payments/send", {
            recipientHandle: cleanHandle,
            amount: numericAmount,
            note: note.trim() || "Peer transfer",
            paymentSource: paySource,
            confirmHighValue: true,
          });
          if (retryRes.data.success) {
            if (typeof retryRes.data.updatedWalletBalance === "number") {
              setUser((prev) => ({
                ...prev,
                walletBalance: retryRes.data.updatedWalletBalance,
              }));
            }
            setAmount("");
            setNote("");
            fetchHistory();
          }
        }
        return;
      }

      if (data.success) {
        if (typeof data.updatedWalletBalance === "number") {
          setUser((prev) => ({
            ...prev,
            walletBalance: data.updatedWalletBalance,
          }));
        }
        setAmount("");
        setNote("");
        fetchHistory();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Payment failed");
    } finally {
      setSending(false);
    }
  };

  const handleAddMoney = async (e) => {
    e.preventDefault();
    const numericTopup = Number(topupAmount);
    if (!numericTopup || numericTopup <= 0) return;

    setAddingMoney(true);
    try {
      const { data } = await api.post("/payments/topup", {
        amount: numericTopup,
      });

      if (data.success) {
        const nextBalance =
          data.updatedWalletBalance ?? data.updatedBalance ?? user?.walletBalance;
        if (typeof nextBalance === "number") {
          setUser((prev) => ({ ...prev, walletBalance: nextBalance }));
        }
        setShowAddMoneyModal(false);
        fetchHistory();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not add money to wallet");
    } finally {
      setAddingMoney(false);
    }
  };

  // Match exact Transaction model fields: sender, receiver, type
  const enrichedTransactions = transactions.map((tx) => {
    const senderId = tx.sender?._id || tx.sender;
    const receiverId = tx.receiver?._id || tx.receiver;

    const isTopup = tx.type === "WALLET_TOPUP";
    const isReceived =
      !isTopup && receiverId && String(receiverId) === String(user?._id);

    let displayTitle = "";
    if (isTopup) {
      displayTitle = "Added to Pebble Wallet";
    } else if (isReceived) {
      displayTitle = `Received from ${tx.sender?.name || "Friend"}`;
    } else {
      displayTitle = `Paid to ${tx.receiver?.name || "Recipient"}`;
    }

    return {
      ...tx,
      isTopup,
      isReceived,
      displayTitle,
    };
  });

  const filteredTransactions = enrichedTransactions.filter((tx) => {
    if (filterTab === "sent") return !tx.isReceived && !tx.isTopup;
    if (filterTab === "received") return tx.isReceived || tx.isTopup;
    return true;
  });

  return (
    <div className="max-w-[1100px] mx-auto p-6 flex flex-col gap-6">
      {/* Top Header & Wallet Balance Card */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Payments &amp; History
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Zero-fee peer transfers, instant split settlements, and AI scam
            protection
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 flex items-center gap-4 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E8F3EE] text-[#0E6245] flex items-center justify-center">
              <Wallet size={18} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                AVAILABLE BALANCE
              </span>
              <span className="text-base font-bold text-gray-900">
                ₹{(user?.walletBalance ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowAddMoneyModal(true)}
            className="flex items-center gap-1.5 bg-[#E8F3EE] hover:bg-[#D5EAE0] text-[#0E6245] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Money</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Card: Send Instant Payment */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Send size={15} className="text-[#0E6245]" />
              <h2 className="text-sm font-bold text-gray-900">
                Send Instant Payment
              </h2>
            </div>
            <span className="flex items-center gap-1 bg-[#E8F3EE] text-[#0E6245] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
              <ShieldCheck size={12} /> AI Shield On
            </span>
          </div>

          <form onSubmit={handleSendPayment} className="flex flex-col gap-3.5">
            {/* Quick Select Friend */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">
                Quick Select Friend
              </label>
              <div className="grid grid-cols-3 gap-2">
                {quickFriends.slice(0, 3).map((friend) => {
                  const isActive =
                    recipientHandle.toLowerCase() ===
                    friend.handle.toLowerCase();
                  return (
                    <button
                      key={friend.handle}
                      type="button"
                      onClick={() => setRecipientHandle(friend.handle)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#0E6245] text-white border-[#0E6245]"
                          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {friend.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient Handle */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Recipient Pebble Handle
              </label>
              <input
                type="text"
                required
                placeholder="@aarav"
                value={recipientHandle}
                onChange={(e) => setRecipientHandle(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
              />
            </div>

            {/* Amount */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="1850"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
              />
            </div>

            {/* Note */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Note
              </label>
              <input
                type="text"
                placeholder="e.g., Ayodhya cab share"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
              />
            </div>

            {/* Pay From */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">
                Pay From
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaySource("PEBBLE_WALLET")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    paySource === "PEBBLE_WALLET"
                      ? "bg-[#E8F3EE] text-[#0E6245] border-[#0E6245]"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Wallet size={14} />
                  <span>Pebble Wallet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaySource("UPI_BANK")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    paySource === "UPI_BANK"
                      ? "bg-[#E8F3EE] text-[#0E6245] border-[#0E6245]"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Building2 size={14} />
                  <span>HDFC UPI</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="mt-1 w-full bg-[#0E6245] hover:bg-[#0B4D36] text-white py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {sending
                ? "Processing..."
                : `Send ₹${Number(amount || 0).toLocaleString("en-IN")} Instantly`}
            </button>
          </form>
        </div>

        {/* Right Card: Transaction Ledger */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">
              Transaction Ledger
            </h2>

            <div className="flex bg-gray-100 p-1 rounded-xl">
              {[
                { id: "all", label: "All" },
                { id: "sent", label: "Sent" },
                { id: "received", label: "Received" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    filterTab === tab.id
                      ? "bg-white text-gray-900 shadow-2xs"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400">
              Loading transactions...
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-gray-200 rounded-xl">
              <p className="text-xs font-semibold text-gray-600">
                No transactions in this view
              </p>
              <p className="text-[11px] text-gray-400 mt-1">
                Send an instant payment or settle a group split to see it here.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-gray-100">
              {filteredTransactions.map((tx) => {
                const isCredit = tx.isReceived || tx.isTopup;
                return (
                  <div
                    key={tx._id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? "bg-[#E8F3EE] text-[#0E6245]"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft size={16} />
                        ) : (
                          <ArrowUpRight size={16} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900 truncate">
                            {tx.displayTitle}
                          </span>
                          {tx.referenceId && (
                            <span className="text-[10px] font-mono bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                              {tx.referenceId}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 truncate mt-0.5">
                          {tx.note || "Peer transfer"}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-sm font-bold block ${
                          isCredit ? "text-[#0E6245]" : "text-gray-900"
                        }`}
                      >
                        {isCredit ? "+" : "-"}₹
                        {Number(tx.amount).toLocaleString("en-IN")}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0E6245] mt-0.5">
                        <CheckCircle2 size={10} /> {tx.status || "COMPLETED"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Money Modal */}
      {showAddMoneyModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-900">
                Add Money to Pebble Wallet
              </h2>
              <button
                onClick={() => setShowAddMoneyModal(false)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddMoney} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Top-up Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min="10"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div className="flex gap-2">
                {["500", "1000", "2500", "5000"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTopupAmount(preset)}
                    className="flex-1 py-1.5 rounded-lg border border-gray-200 hover:border-[#0E6245] text-xs font-semibold text-gray-700 cursor-pointer"
                  >
                    +₹{preset}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={addingMoney}
                className="mt-2 w-full bg-[#0E6245] hover:bg-[#0B4D36] text-white py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {addingMoney
                  ? "Adding..."
                  : `Add ₹${Number(topupAmount || 0).toLocaleString("en-IN")}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}