import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Search,
  Sparkles,
  Wallet,
  ShieldCheck,
  Plus,
  LogOut,
  X,
  Users,
} from "lucide-react";
import api from "../api/axios";

export default function Sidebar({
  currentTab,
  setCurrentTab,
  activeTrip,
  setActiveTrip,
  trips,
  onTripCreated,
}) {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewTripModal, setShowNewTripModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [tripForm, setTripForm] = useState({
    title: "",
    subtitle: "",
    memberHandles: "",
  });

  const filterTabs = [
    { id: "all", label: "All" },
    { id: "photos", label: "Photos" },
    { id: "payments", label: "Payments" },
    { id: "splits", label: "Splits" },
  ];

  const filteredTrips = trips.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    if (!tripForm.title.trim()) return;
    setCreating(true);
    try {
      const handlesArray = tripForm.memberHandles
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);

      const { data } = await api.post("/trips", {
        title: tripForm.title.trim(),
        subtitle: tripForm.subtitle.trim() || "Group Trip & Expenses",
        memberHandles: handlesArray,
      });

      if (data.success && data.trip) {
        onTripCreated(data.trip);
        setShowNewTripModal(false);
        setTripForm({ title: "", subtitle: "", memberHandles: "" });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not create group");
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="w-[300px] border-r border-gray-200 bg-white h-screen flex flex-col justify-between select-none">
        <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1">
          {/* Brand & Wallet */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#0E6245] rounded-lg flex items-center justify-center text-white font-bold">
                P
              </div>
              <span className="font-bold text-xl text-gray-900">Pebble</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#E8F3EE] text-[#0E6245] px-2.5 py-1 rounded-full text-xs font-semibold">
              <Wallet size={13} />
              <span>
                ₹{(user?.walletBalance ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* AI Search Bar */}
          <div className="relative">
            <Search
              className="absolute left-3 top-2.5 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search trips & groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-8 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
            />
            <Sparkles
              className="absolute right-3 top-2.5 text-teal-600"
              size={15}
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex gap-1 bg-gray-50 p-1 rounded-lg">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                  currentTab === tab.id
                    ? "bg-[#0E6245] text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Trips Header + New Group Button */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Your Groups ({filteredTrips.length})
            </span>
            <button
              onClick={() => setShowNewTripModal(true)}
              className="flex items-center gap-1 text-xs font-semibold text-[#0E6245] hover:bg-[#E8F3EE] px-2 py-1 rounded-lg transition-all cursor-pointer"
            >
              <Plus size={14} />
              New Group
            </button>
          </div>

          {/* Trips / Chats List */}
          <div className="flex flex-col gap-1">
            {filteredTrips.length === 0 ? (
              <div className="text-center py-6 px-3 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p className="text-xs font-medium text-gray-600">
                  No groups yet
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Click "+ New Group" to start splitting with friends.
                </p>
              </div>
            ) : (
              filteredTrips.map((trip) => {
                const tripId = trip._id || trip.id;
                const isSelected = (activeTrip?._id || activeTrip?.id) === tripId;
                return (
                  <div
                    key={tripId}
                    onClick={() =>
                      setActiveTrip({
                        ...trip,
                        id: tripId,
                      })
                    }
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#E8F3EE] border border-[#BBDCD0]"
                        : "hover:bg-gray-50 border border-transparent"
                    }`}
                  >
                    <img
                      src={
                        trip.avatar ||
                        `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(
                          trip.title
                        )}`
                      }
                      alt=""
                      className="w-10 h-10 rounded-full border border-gray-100 bg-white shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <h4 className="font-semibold text-sm text-gray-900 truncate">
                          {trip.title}
                        </h4>
                        <span className="text-[10px] text-gray-400 shrink-0 ml-1">
                          {trip.members?.length
                            ? `${trip.members.length} members`
                            : "Active"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {trip.lastActivityText || trip.subtitle || "Tap to open chat"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom User Profile Section + Logout */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between gap-2">
          <div
            onClick={() => setCurrentTab("all")}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <img
              src={
                user?.avatar ||
                `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(
                  user?.name || "User"
                )}`
              }
              alt=""
              className="w-9 h-9 rounded-full border border-gray-200 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-sm text-gray-900 truncate">
                  {user?.name}
                </span>
                <ShieldCheck
                  size={14}
                  className="text-[#0E6245] fill-[#E8F3EE] shrink-0"
                />
              </div>
              <span className="text-xs text-gray-500 block truncate">
                {user?.handle} · Verified
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            title="Logout"
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Create New Group Modal */}
      {showNewTripModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#E8F3EE] text-[#0E6245] flex items-center justify-center">
                  <Users size={16} />
                </div>
                <h2 className="text-base font-bold text-gray-900">
                  Create New Group
                </h2>
              </div>
              <button
                onClick={() => setShowNewTripModal(false)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTrip} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Group / Trip Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Kasol Weekend Getaway"
                  value={tripForm.title}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, title: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Subtitle / Dates (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Dec 20-22 · Himachal Pradesh"
                  value={tripForm.subtitle}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, subtitle: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Add Friends by @handle (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g., @aarav, @ananya, @rohan"
                  value={tripForm.memberHandles}
                  onChange={(e) =>
                    setTripForm({ ...tripForm, memberHandles: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  You will be added automatically as the group creator.
                </p>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="mt-2 w-full bg-[#0E6245] hover:bg-[#0B4D36] text-white py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {creating ? "Creating Group..." : "Create Group & Open Chat"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}