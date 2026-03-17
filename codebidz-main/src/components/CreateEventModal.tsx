"use client";

import { useState, useEffect } from "react";
import { createAuctionEvent, addItemToEvent } from "@/lib/events";
import { auth } from "@/lib/firebase";
import { User } from "firebase/auth";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateEventModal({ isOpen, onClose, onSuccess }: CreateEventModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [step, setStep] = useState<"event" | "items">("event");
  const [loading, setLoading] = useState(false);
  const [eventData, setEventData] = useState({
    title: "",
    description: "",
    imageUrl: "",
    category: "Mixed",
  });
  const [items, setItems] = useState<any[]>([]);
  const [newItem, setNewItem] = useState({
    title: "",
    description: "",
    category: "Mixed",
    startingBid: 100,
    imageUrl: "",
    durationHours: 24,
  });
  const [eventId, setEventId] = useState<string>("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  if (!user) {
    return null;
  }

  const handleCreateEvent = async () => {
    if (!eventData.title.trim()) {
      toast.error("Event title is required");
      return;
    }

    try {
      setLoading(true);
      const newEvent = await createAuctionEvent({
        title: eventData.title,
        description: eventData.description,
        imageUrl: eventData.imageUrl,
        category: eventData.category,
        organizerId: user.uid,
        organizerHandle: user.displayName || user.email?.split("@")[0] || "Organizer",
      });

      setEventId(newEvent.id);
      setStep("items");
      toast.success("Event created! Now add items.");
    } catch (error) {
      console.error("Error creating event:", error);
      toast.error("Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async () => {
    if (!newItem.title.trim()) {
      toast.error("Item title is required");
      return;
    }
    if (newItem.startingBid <= 0) {
      toast.error("Starting bid must be greater than 0");
      return;
    }

    try {
      setLoading(true);
      await addItemToEvent({
        eventId,
        auctionId: "",
        title: newItem.title,
        category: newItem.category,
        description: newItem.description,
        startingBid: newItem.startingBid,
        imageUrl: newItem.imageUrl,
        durationHours: newItem.durationHours,
        organizerId: user.uid,
        organizerHandle: user.displayName || user.email?.split("@")[0] || "Organizer",
      });

      setItems([...items, { ...newItem }]);
      setNewItem({
        title: "",
        description: "",
        category: "Mixed",
        startingBid: 100,
        imageUrl: "",
        durationHours: 24,
      });
      toast.success("Item added!");
    } catch (error) {
      console.error("Error adding item:", error);
      toast.error("Failed to add item");
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async () => {
    if (items.length === 0) {
      toast.error("Please add at least one item to the event");
      return;
    }

    try {
      setLoading(true);
      onSuccess?.();
      onClose();
      setStep("event");
      setEventData({
        title: "",
        description: "",
        imageUrl: "",
        category: "Mixed",
      });
      setItems([]);
      setEventId("");
      toast.success("Event created successfully!");
    } catch (error) {
      console.error("Error finishing event:", error);
      toast.error("Failed to finish event creation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">
                {step === "event" ? "Create New Event" : "Add Items to Event"}
              </h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              {step === "event" ? (
                // Event Creation Step
                <div className="space-y-6">
                  <div>
                    <label className="block text-white font-semibold mb-2">Event Title *</label>
                    <input
                      type="text"
                      value={eventData.title}
                      onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                      placeholder="Enter event title"
                      className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-semibold mb-2">Description</label>
                    <textarea
                      value={eventData.description}
                      onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                      placeholder="Describe your event"
                      rows={4}
                      className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-semibold mb-2">Category</label>
                      <select
                        value={eventData.category}
                        onChange={(e) => setEventData({ ...eventData, category: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:border-yellow-500"
                      >
                        <option>Mixed</option>
                        <option>Art</option>
                        <option>Collectibles</option>
                        <option>Jewelry</option>
                        <option>Electronics</option>
                        <option>Fashion</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-white font-semibold mb-2">Event Image URL</label>
                    <input
                      type="url"
                      value={eventData.imageUrl}
                      onChange={(e) => setEventData({ ...eventData, imageUrl: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                    />
                  </div>

                  {eventData.imageUrl && (
                    <div className="mt-4">
                      <img
                        src={eventData.imageUrl}
                        alt="Event preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    </div>
                  )}

                  <div className="flex gap-3 mt-8">
                    <button
                      onClick={onClose}
                      className="flex-1 px-4 py-2 rounded-lg bg-slate-700 text-white font-semibold hover:bg-slate-600 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateEvent}
                      disabled={loading}
                      className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-red-500 text-black font-semibold hover:from-yellow-600 hover:to-red-600 transition-all disabled:opacity-50"
                    >
                      {loading ? "Creating..." : "Next: Add Items"}
                    </button>
                  </div>
                </div>
              ) : (
                // Items Addition Step
                <div className="space-y-6">
                  <div className="bg-slate-700/30 rounded-lg p-4 border border-slate-700">
                    <p className="text-gray-300">
                      <span className="text-yellow-400 font-semibold">{items.length}</span> items added
                    </p>
                  </div>

                  <div className="border-t border-slate-700 pt-6">
                    <h3 className="text-xl font-bold text-white mb-4">Add Item</h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-white font-semibold mb-2">Item Title *</label>
                        <input
                          type="text"
                          value={newItem.title}
                          onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                          placeholder="Item name"
                          className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                        />
                      </div>

                      <div>
                        <label className="block text-white font-semibold mb-2">Description</label>
                        <textarea
                          value={newItem.description}
                          onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                          placeholder="Describe the item"
                          rows={3}
                          className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500 resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-white font-semibold mb-2">Category</label>
                          <select
                            value={newItem.category}
                            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:border-yellow-500"
                          >
                            <option>Mixed</option>
                            <option>Art</option>
                            <option>Collectibles</option>
                            <option>Jewelry</option>
                            <option>Electronics</option>
                            <option>Fashion</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-white font-semibold mb-2">Starting Bid</label>
                          <input
                            type="number"
                            value={newItem.startingBid}
                            onChange={(e) => setNewItem({ ...newItem, startingBid: Math.max(1, parseInt(e.target.value) || 0) })}
                            min="1"
                            className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-white font-semibold mb-2">Duration (hours)</label>
                        <input
                          type="number"
                          value={newItem.durationHours}
                          onChange={(e) => setNewItem({ ...newItem, durationHours: Math.max(1, parseInt(e.target.value) || 1) })}
                          min="1"
                          className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                        />
                      </div>

                      <div>
                        <label className="block text-white font-semibold mb-2">Item Image URL</label>
                        <input
                          type="url"
                          value={newItem.imageUrl}
                          onChange={(e) => setNewItem({ ...newItem, imageUrl: e.target.value })}
                          placeholder="https://example.com/item.jpg"
                          className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                        />
                      </div>

                      {newItem.imageUrl && (
                        <div className="mt-4">
                          <img
                            src={newItem.imageUrl}
                            alt="Item preview"
                            className="w-full h-48 object-cover rounded-lg"
                          />
                        </div>
                      )}

                      <button
                        onClick={handleAddItem}
                        disabled={loading}
                        className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white font-semibold hover:bg-slate-600 transition-colors disabled:opacity-50 mt-4"
                      >
                        {loading ? "Adding..." : "Add Item"}
                      </button>
                    </div>
                  </div>

                  {items.length > 0 && (
                    <div className="border-t border-slate-700 pt-6">
                      <h3 className="text-lg font-bold text-white mb-4">Items Added</h3>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {items.map((item, idx) => (
                          <div key={idx} className="bg-slate-700/30 rounded-lg p-3 flex justify-between items-start">
                            <div>
                              <p className="text-white font-semibold">{item.title}</p>
                              <p className="text-gray-400 text-sm">${item.startingBid} starting bid</p>
                            </div>
                            <button
                              onClick={() => setItems(items.filter((_, i) => i !== idx))}
                              className="text-red-400 hover:text-red-300 text-sm font-semibold"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-8">
                    <button
                      onClick={() => setStep("event")}
                      className="flex-1 px-4 py-2 rounded-lg bg-slate-700 text-white font-semibold hover:bg-slate-600 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleFinish}
                      disabled={loading || items.length === 0}
                      className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-red-500 text-black font-semibold hover:from-yellow-600 hover:to-red-600 transition-all disabled:opacity-50"
                    >
                      {loading ? "Finishing..." : "Finish"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
