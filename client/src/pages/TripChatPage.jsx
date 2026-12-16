import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Send,
  Sparkles,
  Image as ImageIcon,
  Receipt,
  CheckCircle2,
} from "lucide-react";
import api from "../api/axios";

export default function TripChatPage({ activeTrip, onNavigateTab }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [creatingSplitId, setCreatingSplitId] = useState(null);
  const [splitCreatedIds, setSplitCreatedIds] = useState({});
  const messagesEndRef = useRef(null);

  const tripId = activeTrip?._id || activeTrip?.id;

  // Dynamic group members & handles from activeTrip
  const groupMembers = activeTrip?.members || [];
  const groupHandles = groupMembers.map((m) => m.handle.toLowerCase());
  const memberFirstNames =
    groupMembers.length > 0
      ? groupMembers.map((m) => m.name.split(" ")[0]).join(", ")
      : "Group Members";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = useCallback(async () => {
    if (!tripId) return;
    try {
      const { data } = await api.get(`/chats/${tripId}/messages`);
      if (data.success) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
      setMessages([]);
    }
  }, [tripId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !tripId || sending) return;

    const textToSend = inputText.trim();
    setInputText("");
    setSending(true);

    try {
      const { data } = await api.post(`/chats/${tripId}/messages`, {
        text: textToSend,
        groupHandles,
      });

      if (data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
    } catch (err) {
      console.error("Message send failed:", err);
      alert(err.response?.data?.message || "Could not send message");
    } finally {
      setSending(false);
    }
  };

  const handleCreateSplitFromAI = async (msg) => {
    const expense = msg.aiDetectedExpense;
    if (!expense || creatingSplitId === msg._id) return;

    setCreatingSplitId(msg._id);
    try {
      // Filter detected handles so only actual group members are included; fallback to all group members
      const validHandles = (expense.participantHandles || [])
        .map((h) => (h.startsWith("@") ? h.toLowerCase() : `@${h.toLowerCase()}`))
        .filter((h) => groupHandles.includes(h));

      const finalParticipants =
        validHandles.length > 0 ? validHandles : groupHandles;

      const { data } = await api.post("/splits", {
        tripId,
        note: expense.title || msg.text.slice(0, 40),
        totalAmount: Number(expense.amount),
        participantHandles: finalParticipants,
      });

      if (data.success) {
        setSplitCreatedIds((prev) => ({ ...prev, [msg._id]: true }));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not create split");
    } finally {
      setCreatingSplitId(null);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#F7F9F8]">
      {/* Top Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between shrink-0">
        <div>
          <h2 className="font-bold text-base text-gray-900">
            {activeTrip?.title || "Trip Chat"}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {memberFirstNames} · Gemini AI Assistant Active
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab("photos")}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-semibold text-gray-700 transition-all cursor-pointer"
          >
            <ImageIcon size={14} className="text-[#0E6245]" />
            <span>Gallery</span>
          </button>
          <button
            onClick={() => onNavigateTab("splits")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#E8F3EE] hover:bg-[#D7EBE2] text-[#0E6245] rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <Receipt size={14} />
            <span>Ledger</span>
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
        {messages.length === 0 ? (
          <div className="my-auto text-center max-w-sm mx-auto">
            <div className="w-11 h-11 rounded-2xl bg-[#E8F3EE] text-[#0E6245] flex items-center justify-center mx-auto mb-3">
              <Sparkles size={20} />
            </div>
            <p className="text-sm font-semibold text-gray-800">
              Start chatting in {activeTrip?.title}
            </p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Mention any expense naturally like{" "}
              <span className="font-medium text-gray-700">
                &ldquo;Paid ₹1,200 for lunch, split between all&rdquo;
              </span>{" "}
              and Pebble AI will auto-detect it for{" "}
              <span className="font-medium text-[#0E6245]">
                {groupHandles.join(", ") || "your group"}
              </span>
              .
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const senderId = msg.sender?._id || msg.sender;
            const isMe = String(senderId) === String(user?._id);
            const expense = msg.aiDetectedExpense;

            // Display only valid group handles on the AI card
            const displayHandles =
              expense?.participantHandles?.length > 0
                ? expense.participantHandles.filter((h) =>
                    groupHandles.includes(h.toLowerCase())
                  )
                : groupHandles;

            const finalDisplayHandles =
              displayHandles.length > 0 ? displayHandles : groupHandles;

            return (
              <div
                key={msg._id}
                className={`flex flex-col max-w-lg ${
                  isMe ? "self-end items-end" : "self-start items-start"
                }`}
              >
                <span className="text-[11px] text-gray-400 mb-1 px-1">
                  {isMe ? "You" : msg.sender?.name || "Member"}
                </span>

                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-2xs ${
                    isMe
                      ? "bg-[#0E6245] text-white rounded-br-sm"
                      : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {/* AI Expense Detection Card */}
                {expense && expense.amount > 0 && (
                  <div className="mt-2 bg-white border border-[#BBDCD0] rounded-2xl p-3.5 shadow-2xs flex items-center justify-between gap-4 w-full min-w-[300px]">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#E8F3EE] text-[#0E6245] flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900">
                          AI Detected: ₹
                          {Number(expense.amount).toLocaleString("en-IN")}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate mt-0.5">
                          {expense.title || msg.text}
                        </p>
                        <p className="text-[11px] font-semibold text-[#0E6245] mt-1">
                          For: {finalDisplayHandles.join(", ")}
                        </p>
                      </div>
                    </div>

                    {splitCreatedIds[msg._id] ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-[#0E6245] bg-[#E8F3EE] px-3 py-1.5 rounded-xl shrink-0">
                        <CheckCircle2 size={14} /> Added
                      </span>
                    ) : (
                      <button
                        onClick={() => handleCreateSplitFromAI(msg)}
                        disabled={creatingSplitId === msg._id}
                        className="bg-[#0E6245] hover:bg-[#0B4D36] text-white text-xs font-semibold px-3.5 py-2 rounded-xl shrink-0 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {creatingSplitId === msg._id
                          ? "Adding..."
                          : `Split ₹${expense.amount}`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Chat Input Bar */}
      <form
        onSubmit={handleSendMessage}
        className="bg-white border-t border-gray-200 px-6 py-3.5 flex items-center gap-3 shrink-0"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder='Try: "Paid ₹2,400 for hotel cab, split between all"'
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
        />
        <button
          type="submit"
          disabled={sending || !inputText.trim()}
          className="bg-[#0E6245] hover:bg-[#0B4D36] text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          <Send size={15} />
          <span>{sending ? "Sending..." : "Send"}</span>
        </button>
      </form>
    </div>
  );
}