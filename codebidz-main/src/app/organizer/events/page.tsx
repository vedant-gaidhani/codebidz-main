"use client";

import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, deleteDoc, doc, setDoc, Timestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Plus, Edit2, Trash2, Calendar, Users, MapPin, PackagePlus } from "lucide-react";

interface Event {
  id: string;
  title: string;
  description: string;
  date: any;
  location: string;
  organizerId: string;
  organizerName: string;
  auctionCount: number;
  imageUrl: string;
  status: "UPCOMING" | "LIVE" | "ENDED";
  startTime: string;
  endTime: string;
  createdAt: any;
}

import { useRouter } from "next/navigation";

export default function OrganizerEventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    date: "",
    startTime: "",
    endTime: "",
    imageUrl: "",
  });

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);

    const eventsCol = collection(db, "events");
    const q = query(eventsCol, where("organizerId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const eventsList: Event[] = [];

        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data() as any;
          const eventDate = data.date?.toDate?.() || new Date();
          const now = new Date();

          let status: "UPCOMING" | "LIVE" | "ENDED" = "UPCOMING";
          if (eventDate < now) {
            status = "ENDED";
          }

          eventsList.push({
            id: docSnap.id,
            title: data.title,
            description: data.description,
            date: eventDate,
            location: data.location || "Online",
            organizerId: data.organizerId,
            organizerName: data.organizerName,
            auctionCount: data.auctionCount || 0,
            imageUrl: data.imageUrl || "",
            status,
            startTime: data.startTime || "",
            endTime: data.endTime || "",
            createdAt: data.createdAt,
          });
        });

        setEvents(eventsList.sort((a, b) => b.date - a.date));
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching events:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    try {
      const eventData = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        date: new Date(formData.date),
        startTime: formData.startTime,
        endTime: formData.endTime,
        imageUrl: formData.imageUrl,
        organizerId: user.uid,
        organizerName: user.displayName || "Organizer",
        auctionCount: editingEvent?.auctionCount || 0,
        createdAt: editingEvent?.createdAt || Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      if (editingEvent) {
        await setDoc(doc(db, "events", editingEvent.id), eventData, { merge: true });
      } else {
        await setDoc(doc(collection(db, "events")), eventData);
      }

      setShowModal(false);
      setEditingEvent(null);
      setFormData({
        title: "",
        description: "",
        location: "",
        date: "",
        startTime: "",
        endTime: "",
        imageUrl: "",
      });
    } catch (error) {
      console.error("Error saving event:", error);
      alert("Error saving event. Please try again.");
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;

    try {
      await deleteDoc(doc(db, "events", eventId));
    } catch (error) {
      console.error("Error deleting event:", error);
      alert("Error deleting event. Please try again.");
    }
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      location: event.location,
      date: event.date.toISOString().split("T")[0],
      startTime: event.startTime,
      endTime: event.endTime,
      imageUrl: event.imageUrl,
    });
    setShowModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "LIVE":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      case "UPCOMING":
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "ENDED":
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pt-20 pb-20">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <Link href="/organizer/dashboard" className="text-yellow-400 hover:text-yellow-300 mb-4 inline-block flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">Events</h1>
              <p className="text-gray-400 text-lg">Manage your auction events</p>
            </div>
            <button
              onClick={() => {
                setEditingEvent(null);
                setFormData({
                  title: "",
                  description: "",
                  location: "",
                  date: "",
                  startTime: "",
                  endTime: "",
                  imageUrl: "",
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 bg-cb-primary text-slate-900 hover:bg-cb-primary/90 px-6 py-2 rounded-lg font-semibold transition-all"
            >
              <Plus size={20} />
              Create Event
            </button>
          </div>
        </motion.div>

        {/* Events List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cb-primary"></div>
          </div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-12 text-center"
          >
            <p className="text-gray-400 text-xl mb-4">No events yet</p>
            <button
              onClick={() => {
                setEditingEvent(null);
                setFormData({
                  title: "",
                  description: "",
                  location: "",
                  date: "",
                  startTime: "",
                  endTime: "",
                  imageUrl: "",
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 bg-cb-primary text-slate-900 hover:bg-cb-primary/90 px-6 py-2 rounded-lg font-semibold transition-all mx-auto"
            >
              <Plus size={20} />
              Create Your First Event
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {events.map((event) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-6 hover:border-cb-primary/50 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Event Image */}
                  {event.imageUrl && (
                    <img
                      src={event.imageUrl}
                      alt={event.title}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                  )}

                  {/* Event Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-white">{event.title}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                          event.status
                        )}`}
                      >
                        {event.status}
                      </span>
                    </div>

                    <p className="text-gray-400 mb-3">{event.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Calendar size={16} className="text-cb-primary" />
                        <span>{formatDate(event.date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <MapPin size={16} className="text-cb-primary" />
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Users size={16} className="text-cb-primary" />
                        <span>{event.auctionCount} items</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/organizer/events/${event.id}`)}
                      className="p-2 bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 rounded-lg transition-all"
                      title="Manage items"
                    >
                      <PackagePlus size={18} />
                    </button>
                    <button
                      onClick={() => handleEditEvent(event)}
                      className="p-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg transition-all"
                      title="Edit event"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-all"
                      title="Delete event"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.95 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              {editingEvent ? "Edit Event" : "Create New Event"}
            </h2>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              <div>
                <label className="block text-gray-300 font-semibold mb-2">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none"
                  placeholder="Event title"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">Description *</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none h-24"
                  placeholder="Event description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none"
                    placeholder="e.g., New York, Online"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">End Time</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-2">Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 border border-slate-600 focus:border-cb-primary focus:outline-none"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg py-2 font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-cb-primary hover:bg-cb-primary/90 text-slate-900 rounded-lg py-2 font-semibold transition-all"
                >
                  {editingEvent ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
