"use client";

import { useEffect, useState } from "react";
import { subscribeToAllEvents, AuctionEvent } from "@/lib/events";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Flame } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const STATUS_FILTERS = [
  { label: "All Events", value: "ALL" },
  { label: "Live", value: "LIVE" },
  { label: "Upcoming", value: "UPCOMING" },
  { label: "Ended", value: "ENDED" },
];

export default function EventsPage() {
  const [events, setEvents] = useState<AuctionEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "LIVE" | "UPCOMING" | "ENDED">("ALL");
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    
    const unsubscribe = subscribeToAllEvents((fetchedEvents) => {
      let filtered = fetchedEvents;
      
      if (filter !== "ALL") {
        filtered = fetchedEvents.filter((e) => e.status === filter);
      }
      
      setEvents(filtered.sort((a, b) => {
        if (a.status === "LIVE" && b.status !== "LIVE") return -1;
        if (a.status !== "LIVE" && b.status === "LIVE") return 1;
        return (b.date?.getTime?.() || 0) - (a.date?.getTime?.() || 0);
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [filter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "LIVE":
        return "bg-cb-danger/20 border border-cb-danger/60 text-cb-danger shadow-[0_0_12px_rgba(255,59,59,0.2)]";
      case "UPCOMING":
        return "bg-cb-primary/15 border border-cb-primary/50 text-cb-primary";
      case "ENDED":
        return "bg-white/5 border border-white/10 text-cb-muted";
      default:
        return "bg-white/5 border border-white/10 text-cb-muted";
    }
  };

  const formatDate = (date?: Date) => {
    if (!date) return "—";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 30, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, scale: 0.9 },
  };

  return (
    <main className="bg-cb-core min-h-screen overflow-x-hidden">
      <Navbar />

      {/* Events Section */}
      <section className="py-16 px-4 sm:px-6 pt-32">
        <div className="max-w-screen-xl mx-auto">

          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-8 gap-4 flex-wrap"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <motion.div
                  animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-cb-primary shadow-[0_0_8px_rgba(0,229,255,0.8)]"
                />
                <span className="font-dm-sans text-[11px] text-cb-primary uppercase tracking-[0.25em] font-bold">Event Arena</span>
              </div>
              <h1 className="font-bebas text-4xl sm:text-6xl text-white tracking-widest leading-none">
                AUCTION EVENTS
              </h1>
            </div>
            <p className="font-dm-sans text-sm text-cb-muted max-w-xs text-right">
              Discover exclusive auctions and live bidding events worldwide.
            </p>
          </motion.div>

          {/* Status filter row */}
          <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 flex-wrap">
            {STATUS_FILTERS.map(({ label, value }) => {
              const isActive = filter === value;
              const isLive = value === "LIVE";
              return (
                <motion.button
                  key={value}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setFilter(value as any)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full font-dm-sans text-xs font-bold uppercase tracking-widest transition-all duration-200 ${isActive
                    ? isLive
                      ? "bg-cb-danger/20 border border-cb-danger/60 text-cb-danger shadow-[0_0_12px_rgba(255,59,59,0.2)]"
                      : "bg-cb-primary/15 border border-cb-primary/50 text-cb-primary"
                    : "bg-white/5 border border-white/10 text-cb-muted hover:text-white hover:border-white/25"
                    }`}
                >
                  {isLive && isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cb-danger animate-pulse" />
                  )}
                  {isLive && <Flame size={11} />}
                  {label}
                </motion.button>
              );
            })}
          </div>

          {/* Events Grid */}
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-32"
            >
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cb-primary"></div>
            </motion.div>
          ) : events.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-32"
            >
              <p className="font-bebas text-3xl text-cb-muted tracking-widest">NO EVENTS FOUND</p>
              <p className="font-dm-sans text-sm text-cb-muted/60 mt-2">Try a different filter.</p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {events.map((event, i) => (
                  <motion.div
                    key={event.id}
                    variants={item}
                    layout
                    className="group cursor-pointer"
                    onClick={() => router.push(`/events/${event.id}`)}
                  >
                    <div className="relative h-96 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl overflow-hidden hover:border-cb-primary/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,229,255,0.1)] flex flex-col">
                      
                      {/* Event Image */}
                      {event.imageUrl && (
                        <div className="absolute inset-0">
                          <img
                            src={event.imageUrl}
                            alt={event.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050A14] via-[#050A14]/50 to-transparent" />
                        </div>
                      )}

                      {/* Status Badge */}
                      {!event.imageUrl && (
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 z-0" />
                      )}

                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className={`absolute top-4 right-4 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-dm-sans text-xs font-bold uppercase tracking-widest ${getStatusColor(event.status)}`}
                      >
                        {event.status === "LIVE" && (
                          <span className="w-1.5 h-1.5 rounded-full bg-cb-danger animate-pulse" />
                        )}
                        {event.status === "LIVE" && <Flame size={11} />}
                        {event.status === "LIVE" ? "LIVE" : event.status === "UPCOMING" ? "UPCOMING" : "ENDED"}
                      </motion.div>

                      {/* Content — positioned at bottom */}
                      <div className="relative z-10 mt-auto p-6">
                        
                        {/* Title */}
                        <h3 className="font-bebas text-2xl text-white tracking-wider mb-2 group-hover:text-cb-primary transition-colors line-clamp-2">
                          {event.title}
                        </h3>

                        {/* Description */}
                        <p className="font-dm-sans text-xs text-cb-muted mb-4 line-clamp-2">
                          {event.description}
                        </p>

                        {/* Event Meta */}
                        <div className="space-y-1.5 text-xs">
                          {event.date && (
                            <div className="flex items-center gap-2 text-cb-muted/80">
                              <span className="font-dm-sans font-semibold">📅 {formatDate(event.date)}</span>
                            </div>
                          )}
                          {event.organizerHandle && (
                            <div className="flex items-center gap-2 text-cb-muted/80">
                              <span className="font-dm-sans font-semibold">by {event.organizerHandle}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-cb-muted/80">
                            <span className="font-dm-sans font-semibold">📦 {event.auctionCount} items</span>
                          </div>
                        </div>

                        {/* View Button */}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full mt-4 bg-cb-primary text-[#050A14] font-bebas text-sm tracking-widest px-4 py-2 rounded-lg hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all duration-300"
                        >
                          VIEW EVENT →
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
