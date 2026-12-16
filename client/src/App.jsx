import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import ProfilePage from "./pages/ProfilePage";
import TripGalleryPage from "./pages/TripGalleryPage";
import SplitsLedgerPage from "./pages/SplitsLedgerPage";
import PaymentsPage from "./pages/PaymentsPage";
import TripChatPage from "./pages/TripChatPage";
import AuthPage from "./pages/AuthPage";
import api from "./api/axios";
import { Users } from "lucide-react";

function Dashboard() {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState("chat");
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);

  useEffect(() => {
    const loadUserTrips = async () => {
      if (!user) {
        setTrips([]);
        setActiveTrip(null);
        return;
      }
      try {
        const { data } = await api.get("/trips");
        if (data.success && data.trips.length > 0) {
          const formattedTrips = data.trips.map((t) => ({
            ...t,
            id: t._id,
          }));
          setTrips(formattedTrips);
          setActiveTrip(formattedTrips[0]);
        } else {
          setTrips([]);
          setActiveTrip(null);
        }
      } catch (err) {
        console.error("Failed to fetch user trips:", err);
      }
    };

    loadUserTrips();
  }, [user]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F7F9F8] text-sm font-medium text-gray-500">
        Loading Pebble...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleSelectTrip = (trip) => {
    setActiveTrip({ ...trip, id: trip._id || trip.id });
    setCurrentTab("chat");
  };

  const handleTripCreated = (newTrip) => {
    const formatted = { ...newTrip, id: newTrip._id };
    setTrips((prev) => [formatted, ...prev]);
    setActiveTrip(formatted);
    setCurrentTab("chat");
  };

  return (
    <div className="flex h-screen bg-[#F7F9F8] overflow-hidden">
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        activeTrip={activeTrip}
        setActiveTrip={handleSelectTrip}
        trips={trips}
        onTripCreated={handleTripCreated}
      />

      <div className="flex-1 overflow-y-auto flex flex-col">
        {currentTab === "all" ? (
          <ProfilePage />
        ) : currentTab === "payments" ? (
          <PaymentsPage />
        ) : !activeTrip ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#E8F3EE] text-[#0E6245] flex items-center justify-center mb-4">
              <Users size={26} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">
              Welcome to Pebble, {user.name.split(" ")[0]}!
            </h2>
            <p className="text-xs text-gray-500 max-w-sm mt-1.5 leading-relaxed">
              You aren&apos;t part of any group yet. Click{" "}
              <span className="font-semibold text-[#0E6245]">+ New Group</span>{" "}
              in the left sidebar and add your friends&apos; @handles to start
              chatting and splitting bills!
            </p>
          </div>
       ) : (
          <div className="flex-1 overflow-y-auto w-full">
            {currentTab === "chat" && (
              <TripChatPage
                activeTrip={activeTrip}
                onNavigateTab={setCurrentTab}
              />
            )}
            {currentTab === "photos" && (
              <TripGalleryPage activeTrip={activeTrip} />
            )}
            {currentTab === "splits" && (
              <SplitsLedgerPage activeTrip={activeTrip} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
}