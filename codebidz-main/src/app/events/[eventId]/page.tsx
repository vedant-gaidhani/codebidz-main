"use client";

import { useEffect, useState } from "react";
import { getEventById, getEventItems, EventItem } from "@/lib/events";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import toast from "react-hot-toast";

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params?.eventId as string;
  const [event, setEvent] = useState<any>(null);
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const loadEvent = async () => {
      try {
        setLoading(true);
        const eventData = await getEventById(eventId);
        setEvent(eventData);

        const itemsData = await getEventItems(eventId);
        setItems(itemsData);
      } catch (error) {
        console.error("Error loading event:", error);
        toast.error("Failed to load event");
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <p className="text-gray-400 text-xl">Event not found</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "LIVE":
        return "bg-red-500/20 text-red-400";
      case "UPCOMING":
        return "bg-blue-500/20 text-blue-400";
      case "ENDED":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const getItemStatusColor = (status: string) => {
    switch (status) {
      case "LIVE":
        return "bg-green-500/20 text-green-400";
      case "UPCOMING":
        return "bg-blue-500/20 text-blue-400";
      case "ENDED":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <Link href="/events" className="text-yellow-400 hover:text-yellow-300 mb-4 inline-block">
            ← Back to Events
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
            {/* Event Info */}
            <div className="md:col-span-2">
              <div className="mb-4 flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${getStatusColor(event.status)}`}>
                  {event.status}
                </span>
                <span className="text-gray-400 text-sm">Organized by {event.organizerHandle}</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{event.title}</h1>
              <p className="text-gray-300 text-lg mb-6">{event.description}</p>

              {/* Event Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Total Items</p>
                  <p className="text-2xl font-bold text-white">{items.length}</p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Total Bids</p>
                  <p className="text-2xl font-bold text-yellow-400">{event.totalBids}</p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-1">Top Bid</p>
                  <p className="text-2xl font-bold text-yellow-400">${event.topBid}</p>
                </div>
              </div>

              {/* Category & Image */}
              <div className="mb-8">
                {event.imageUrl && (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="w-full h-96 object-cover rounded-lg border border-slate-700"
                  />
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div>
              <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-6 sticky top-24">
                <h3 className="text-xl font-bold text-white mb-4">Event Info</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400 text-sm">Status</p>
                    <p className="text-white font-semibold">{event.status}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Organizer</p>
                    <p className="text-white font-semibold">{event.organizerHandle}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Category</p>
                    <p className="text-white font-semibold">{event.category}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Items Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold text-white mb-8">Items in this Event</h2>

          {items.length === 0 ? (
            <div className="text-center py-12 bg-slate-800/30 rounded-lg border border-slate-700">
              <p className="text-gray-400">No items in this event yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.05 }}
                  className="group cursor-pointer"
                >
                  <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all duration-300 h-full flex flex-col shadow-lg hover:shadow-2xl hover:shadow-yellow-500/20">
                    {/* Image */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-750">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Status Badge */}
                      <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${getItemStatusColor(item.status)}`}>
                        {item.status}
                      </div>

                      {/* Live pulse */}
                      {item.status === "LIVE" && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 bg-green-600 px-2 py-1 rounded-full">
                          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                          <span className="text-xs font-bold text-white">LIVE</span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-5 flex flex-col">
                      <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-yellow-400 transition-colors">
                        {item.title}
                      </h3>

                      <p className="text-sm text-gray-400 mb-4 line-clamp-2 flex-1">{item.description}</p>

                      <div className="mb-4">
                        <p className="text-gray-500 text-xs mb-1">Category</p>
                        <p className="text-white text-sm font-semibold">{item.category}</p>
                      </div>

                      {/* Bid Info */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-slate-700/50 rounded-lg p-3">
                          <p className="text-gray-500 text-xs mb-1">Starting</p>
                          <p className="text-white font-bold">${item.startingBid}</p>
                        </div>
                        <div className="bg-slate-700/50 rounded-lg p-3">
                          <p className="text-gray-500 text-xs mb-1">Current</p>
                          <p className="text-yellow-400 font-bold">${item.currentBid}</p>
                        </div>
                      </div>

                      {/* Highest Bidder */}
                      {item.highestBidder && (
                        <div className="bg-slate-700/30 rounded-lg p-2 mb-4">
                          <p className="text-gray-400 text-xs">
                            Leading bid by <span className="text-yellow-400 font-semibold">{item.highestBidder}</span>
                          </p>
                        </div>
                      )}

                      {/* Button */}
                      <Link
                        href={`/auction/${item.id}`}
                        className="w-full"
                      >
                        <button
                          disabled={item.status !== "LIVE"}
                          className={`w-full font-bold py-2 rounded-lg transition-all duration-300 ${
                            item.status === "LIVE"
                              ? "bg-gradient-to-r from-yellow-500 to-red-500 hover:from-yellow-600 hover:to-red-600 text-black group-hover:shadow-lg group-hover:shadow-yellow-500/50"
                              : "bg-gray-600 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          {item.status === "LIVE" ? "Place Bid" : item.status}
                        </button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
