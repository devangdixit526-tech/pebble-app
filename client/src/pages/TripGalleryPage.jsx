import { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  Plus,
  Receipt,
  Calendar,
  Search,
  X,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import api from "../api/axios";

const DEFAULT_FALLBACK_PHOTOS = [
  {
    _id: "fallback-1",
    title: "Thukpa & Momos · Cafe 1947",
    imageUrl:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800",
    daySection: "Day 2 · Old Manali & Solang Valley (Dec 9)",
    hasSplit: true,
    receiptAmount: 1800,
    tags: ["food", "cafe", "receipt", "thukpa"],
    uploadedBy: { name: "Aarav Sharma" },
  },
];

export default function TripGalleryPage({ activeTrip }) {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState("all"); // "all" | "splits"
  const [searchQuery, setSearchQuery] = useState("");

  // Modal & Upload state
  const [showModal, setShowModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    imageUrl: "",
    daySection: "Day 2 · Old Manali & Solang Valley (Dec 9)",
    hasSplit: false,
    receiptAmount: "",
    tags: "trip, memories",
  });

  const fetchGallery = useCallback(async () => {
    if (!activeTrip?.id) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/trips/${activeTrip.id}/gallery`);
      if (data.success) {
        setPhotos(data.photos || []);
      }
    } catch (err) {
      console.error("Failed to fetch gallery:", err);
      setPhotos(DEFAULT_FALLBACK_PHOTOS);
    } finally {
      setLoading(false);
    }
  }, [activeTrip?.id]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAddPhoto = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      let finalImageUrl = formData.imageUrl;

      // Upload local file to Cloudinary first
      if (selectedFile) {
        const uploadData = new FormData();
        uploadData.append("image", selectedFile);

        const uploadRes = await api.post("/upload", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (uploadRes.data.success) {
          finalImageUrl = uploadRes.data.imageUrl;
        }
      }

      const payload = {
        title: formData.title,
        imageUrl:
          finalImageUrl ||
          "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800",
        daySection: formData.daySection,
        hasSplit: formData.hasSplit,
        receiptAmount: formData.hasSplit ? Number(formData.receiptAmount) || 0 : 0,
        tags: formData.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      };

      const { data } = await api.post(`/trips/${activeTrip.id}/photos`, payload);
      if (data.success) {
        setPhotos((prev) => [data.photo, ...prev]);
        setShowModal(false);
        setSelectedFile(null);
        setPreviewUrl("");
        setFormData({
          title: "",
          imageUrl: "",
          daySection: "Day 2 · Old Manali & Solang Valley (Dec 9)",
          hasSplit: false,
          receiptAmount: "",
          tags: "trip, memories",
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Could not upload photo");
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (e, photo) => {
    e.stopPropagation();
    const targetId = photo._id || photo.id;
    if (!targetId) return;

    if (!window.confirm("Delete this memory from the trip gallery?")) return;

    // Handle local fallback demo photo
    if (String(targetId).length !== 24) {
      setPhotos((prev) => prev.filter((p) => (p._id || p.id) !== targetId));
      return;
    }

    try {
      const { data } = await api.delete(
        `/trips/${activeTrip.id}/photos/${targetId}`
      );
      if (data.success) {
        setPhotos((prev) => prev.filter((p) => (p._id || p.id) !== targetId));
      }
    } catch (err) {
      console.error("Delete error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Could not delete photo");
    }
  };

  // Filter & Search logic
  const visiblePhotos = photos.filter((photo) => {
    if (filterMode === "splits" && !photo.hasSplit) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const inTitle = photo.title?.toLowerCase().includes(q);
    const inTags = photo.tags?.some((tag) => tag.toLowerCase().includes(q));
    return inTitle || inTags;
  });

  // Group photos by daySection
  const groupedPhotos = visiblePhotos.reduce((acc, photo) => {
    const section = photo.daySection || "Trip Highlights";
    if (!acc[section]) acc[section] = [];
    acc[section].push(photo);
    return acc;
  }, {});

  return (
    <div className="max-w-[1050px] mx-auto p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-gray-900">
              {activeTrip?.title || "Trip"} · Gallery
            </h1>
            <span className="bg-emerald-50 text-[#0E6245] text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {photos.length} memories
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {activeTrip?.subtitle || "Shared trip moments & split receipts"}
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-[#0E6245] hover:bg-[#0B4D36] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition-all cursor-pointer"
        >
          <Plus size={16} />
          Add Memories
        </button>
      </div>

      {/* AI Trip Recap Card */}
      <div className="bg-[#EEF4F0] border border-[#D4E4DA] rounded-2xl p-4 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-[#0E6245] text-white flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles size={18} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wider uppercase text-[#0E6245]">
              AI TRIP RECAP
            </span>
            <span className="text-[11px] text-gray-500">
              · Auto-curated from chat & bills
            </span>
          </div>
         <p className="text-sm text-gray-800 mt-1 leading-relaxed">
            {(typeof activeTrip?.aiRecap === "object"
              ? activeTrip.aiRecap?.summary
              : activeTrip?.aiRecap) ||
              "Auto-curated moments, scenic spots & linked split receipts from this trip."}
          </p>
        </div>
      </div>

      {/* Filter Pills & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterMode("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filterMode === "all"
                ? "bg-[#0E6245] text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            All Photos
          </button>
          <button
            onClick={() => setFilterMode("splits")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filterMode === "splits"
                ? "bg-[#0E6245] text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Receipt size={13} />
            With Split Receipts
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search momos, cafe, tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
          />
        </div>
      </div>

      {/* Gallery Grid grouped by Day */}
      {loading ? (
        <div className="text-center py-12 text-sm text-gray-400">
          Loading trip memories...
        </div>
      ) : Object.keys(groupedPhotos).length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-gray-700">
            No memories match this filter yet
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Click "+ Add Memories" to upload photos or linked receipts.
          </p>
        </div>
      ) : (
        Object.entries(groupedPhotos).map(([sectionTitle, sectionPhotos]) => (
          <div key={sectionTitle} className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
              <Calendar size={14} className="text-[#0E6245]" />
              <span>{sectionTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sectionPhotos.map((photo) => (
                <div
                  key={photo._id || photo.id}
                  className="bg-white border border-gray-200 rounded-2xl overflow-hidden group hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    <button
                      type="button"
                      onClick={(e) => handleDeletePhoto(e, photo)}
                      title="Delete memory"
                      className="absolute top-3 left-3 z-10 bg-black/65 hover:bg-red-600 text-white p-1.5 rounded-full shadow-xs transition-all cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>

                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {photo.hasSplit && (
                      <div className="absolute top-3 right-3 bg-gray-900/85 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Receipt size={11} className="text-emerald-400" />
                        <span>
                          Split · ₹{photo.receiptAmount?.toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
                    <div>
                      <h3 className="font-semibold text-sm text-gray-900">
                        {photo.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Added by {photo.uploadedBy?.name || "Aarav Sharma"}
                      </p>
                    </div>

                    {photo.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {photo.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="bg-gray-100 text-gray-600 text-[11px] font-medium px-2 py-0.5 rounded-md"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Add Memory Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-900">
                Add Trip Memory
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddPhoto} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Title / Caption
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Hot Chocolate at Johnson's Cafe"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Select Photo from Device
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 hover:border-[#0E6245] rounded-xl p-4 cursor-pointer bg-gray-50/60 transition-all">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="h-32 w-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="text-center py-2">
                      <ImageIcon
                        size={24}
                        className="mx-auto text-gray-400 mb-1"
                      />
                      <span className="text-xs font-semibold text-[#0E6245]">
                        Click to choose an image
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        PNG, JPG, WEBP up to 5MB
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Day / Section
                </label>
                <input
                  type="text"
                  value={formData.daySection}
                  onChange={(e) =>
                    setFormData({ ...formData, daySection: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-200">
                <span className="text-xs font-semibold text-gray-700">
                  Attach Split Receipt?
                </span>
                <input
                  type="checkbox"
                  checked={formData.hasSplit}
                  onChange={(e) =>
                    setFormData({ ...formData, hasSplit: e.target.checked })
                  }
                  className="accent-[#0E6245] w-4 h-4 cursor-pointer"
                />
              </div>

              {formData.hasSplit && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Receipt Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="1800"
                    value={formData.receiptAmount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        receiptAmount: e.target.value,
                      })
                    }
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0E6245]"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="mt-2 w-full bg-[#0E6245] hover:bg-[#0B4D36] text-white py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {uploading ? "Uploading to Cloud..." : "Save to Trip Gallery"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}