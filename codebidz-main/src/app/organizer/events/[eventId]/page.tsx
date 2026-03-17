"use client";

import { use, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Users, Flame, Clock, ArrowRight, Trophy, Gavel, ExternalLink, Plus } from "lucide-react";
import { getEventById, subscribeToEventItems, addItemToEvent, AuctionEvent, EventItem } from "@/lib/events";
import { useUserStore } from "@/lib/store";
import toast from "react-hot-toast";

// Group items by organizer for the "Collaborative Pool" section
function groupByOrganizer(items: EventItem[]) {
    const map: Record<string, typeof items> = {};
    items.forEach(item => {
        const handle = item.createdByHandle || "Unknown";
        if (!map[handle]) map[handle] = [];
        map[handle].push(item);
    });
    return Object.entries(map);
}

const ORGANIZER_COLORS: Record<number, { text: string; bg: string; border: string }> = {
    0: { text: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30" },
    1: { text: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/30" },
    2: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
};

export default function EventDetailPage({ params }: { params: Promise<{ eventId: string }> }) {
    const { eventId } = use(params);
    const { uid, displayName, email, role } = useUserStore();
    const user = { uid, displayName, email, role };
    
    const [event, setEvent] = useState<AuctionEvent | null>(null);
    const [items, setItems] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        category: "Collectibles",
        description: "",
        startingBid: 0,
        imageUrl: "",
        durationHours: 24,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        let unsubscribeItems: (() => void) | undefined;

        async function init() {
            setLoading(true);
            const fetchedEvent = await getEventById(eventId);
            setEvent(fetchedEvent);
            
            if (fetchedEvent) {
                unsubscribeItems = subscribeToEventItems(eventId, (newItems) => {
                    setItems(newItems);
                });
            }
            setLoading(false);
        }

        init();

        return () => {
            if (unsubscribeItems) unsubscribeItems();
        };
    }, [eventId]);

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || user.role !== "organizer") return alert("Only organizers can add items.");
        
        setIsSubmitting(true);
        try {
            await addItemToEvent({
                eventId: eventId,
                auctionId: "", // Automatically generated
                title: formData.title,
                category: formData.category,
                startingBid: Number(formData.startingBid),
                imageUrl: formData.imageUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=2370",
                description: formData.description,
                durationHours: Number(formData.durationHours),
                organizerId: user.uid,
                organizerHandle: user.displayName || user.email || user.uid,
            });
            setShowAddItemModal(false);
            setFormData({
                title: "",
                category: "Collectibles",
                description: "",
                startingBid: 0,
                imageUrl: "",
                durationHours: 24,
            });
        } catch (error) {
            console.error("Error adding item:", error);
            alert("Failed to add item. Check console.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#060608] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cyan-400"></div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-[#060608] flex items-center justify-center">
                <div className="text-center">
                    <h1 className="font-bebas text-5xl text-white tracking-widest mb-3">EVENT NOT FOUND</h1>
                    <Link href="/organizer/dashboard" className="text-cyan-400 hover:text-white transition-colors font-mono text-sm">← Back to Dashboard</Link>
                </div>
            </div>
        );
    }

    const grouped = groupByOrganizer(items);
    const liveItems = items.filter(i => i.status === "LIVE");
    const endedItems = items.filter(i => i.status === "ENDED");
    const totalBids = items.reduce((acc, curr) => acc + (curr.highestBidder ? 1 : 0), 0); // Simplified total bids
    const topBid = items.reduce((acc, curr) => curr.currentBid > acc ? curr.currentBid : acc, 0);

    return (
        <div className="min-h-screen bg-[#060608] text-white pt-24 pb-24 relative overflow-hidden">
            {/* Background atmosphere */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-purple-500/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

                {/* Back Link */}
                <Link href="/organizer/events" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 font-mono text-sm group">
                    <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Events
                </Link>

                {/* ── Event Header ── */}
                <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-3 flex-wrap">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border flex items-center gap-1.5 ${event.status === "LIVE" ? "text-red-400 bg-red-500/10 border-red-500/20" : event.status === "UPCOMING" ? "text-blue-400 bg-blue-500/10 border-blue-500/20" : "text-gray-400 bg-white/5 border-white/10"}`}>
                                    {event.status === "LIVE" && <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />}
                                    {event.status}
                                </span>
                                {event.endTime && (
                                    <span className="text-xs text-gray-500 flex items-center gap-1.5">
                                        <Clock size={11} /> Ends {event.endTime}
                                    </span>
                                )}
                                <span className="text-xs text-gray-500 flex items-center gap-1.5">
                                    <Users size={11} /> {grouped.length} Organizers
                                </span>
                            </div>
                            <h1 className="font-bebas text-5xl sm:text-7xl tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-gray-400 leading-tight">
                                {event.title}
                            </h1>
                        </div>

                        {/* Stat Pills */}
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3">
                                <Gavel size={16} className="text-cyan-400" />
                                <div>
                                    <p className="font-mono font-bold text-white text-lg leading-none">{totalBids}</p>
                                    <p className="text-[9px] text-gray-500 uppercase tracking-widest">Est. Bids</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-5 py-3">
                                <Trophy size={16} className="text-cyan-400" />
                                <div>
                                    <p className="font-mono font-bold text-cyan-400 text-lg leading-none">{topBid > 0 ? `${topBid.toLocaleString()} C` : "—"}</p>
                                    <p className="text-[9px] text-gray-500 uppercase tracking-widest">Top Bid</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3">
                                <Flame size={16} className="text-red-400" />
                                <div>
                                    <p className="font-mono font-bold text-white text-lg leading-none">{items.length}</p>
                                    <p className="text-[9px] text-gray-500 uppercase tracking-widest">Items Pooled</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ── Organizer Syndicate Row ── */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-10 p-5 rounded-[1.5rem] border border-white/8 bg-white/[0.02]"
                >
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-4">Auction Syndicate</p>
                    <div className="flex flex-wrap gap-3">
                        {grouped.map(([orgHandle, orgItems], idx) => {
                            const c = ORGANIZER_COLORS[idx % 3];
                            return (
                                <div key={orgHandle} className={`flex items-center gap-2.5 ${c.bg} border ${c.border} rounded-full px-4 py-2`}>
                                    <div className={`w-6 h-6 rounded-full ${c.bg} border ${c.border} flex items-center justify-center text-[10px] font-bold ${c.text}`}>
                                        {orgHandle.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-bold ${c.text}`}>{orgHandle}</p>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-widest">{orgItems.length} items</p>
                                    </div>
                                </div>
                            );
                        })}
                        {grouped.length === 0 && (
                            <p className="text-sm text-gray-500">No organizers have added items yet.</p>
                        )}
                    </div>
                </motion.div>

                {/* ── The Killer Feature: Items Grouped by Organizer ── */}
                <div className="mb-10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h2 className="font-bebas text-3xl tracking-widest text-white flex items-center gap-4">
                            COLLABORATIVE ITEM POOL
                            <span className="hidden sm:inline-block w-24 h-px bg-white/10 max-w-[100px]"></span>
                        </h2>
                        
                        <button
                            onClick={() => setShowAddItemModal(true)}
                            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white px-6 py-2.5 rounded-xl font-bold transition-all hover:scale-[1.02] shadow-lg shadow-purple-500/20"
                        >
                            <Plus size={18} />
                            Add Item to Pool
                        </button>
                    </div>

                    <div className="flex flex-col gap-8">
                        {grouped.length === 0 ? (
                             <motion.div
                             initial={{ opacity: 0 }}
                             animate={{ opacity: 1 }}
                             className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-2xl border border-dashed border-slate-700 p-12 text-center"
                           >
                             <p className="text-gray-400 text-xl mb-4">No items have been added to this event yet.</p>
                             <p className="text-sm text-gray-500 mb-6">Be the first organizer to pool an item into {event.title}.</p>
                             <button
                               onClick={() => setShowAddItemModal(true)}
                               className="flex items-center gap-2 bg-cb-primary text-slate-900 hover:bg-cb-primary/90 px-6 py-2 rounded-lg font-semibold transition-all mx-auto"
                             >
                               <Plus size={20} />
                               Add First Item
                             </button>
                           </motion.div>
                        ) : grouped.map(([organizer, orgItems], groupIdx) => {
                            const c = ORGANIZER_COLORS[groupIdx % 3];
                            const isMe = user?.displayName === organizer || user?.email === organizer || user?.uid === organizer;
                            return (
                                <motion.div
                                    key={organizer}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 + groupIdx * 0.1 }}
                                >
                                    {/* Organizer section header */}
                                    <div className={`flex items-center gap-3 mb-4 pb-3 border-b ${c.border}/40`}>
                                        <div className={`w-7 h-7 rounded-full ${c.bg} border ${c.border} flex items-center justify-center text-[11px] font-bold ${c.text}`}>
                                            {organizer.charAt(0).toUpperCase()}
                                        </div>
                                        <p className={`font-bold uppercase tracking-widest text-sm ${c.text}`}>{organizer}</p>
                                        <span className="text-[10px] text-gray-600">{orgItems.length} item{orgItems.length !== 1 ? 's' : ''}</span>
                                        <span className={`ml-auto text-[9px] ${c.bg} ${c.border} border ${c.text} px-2 py-0.5 rounded-full uppercase tracking-widest font-bold`}>
                                            {isMe ? "Host" : "Co-Organizer"}
                                        </span>
                                    </div>

                                    {/* Item cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {orgItems.map((item, itemIdx) => (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 0.2 + groupIdx * 0.1 + itemIdx * 0.05 }}
                                                className={`group relative rounded-2xl border ${item.status === "LIVE" ? `${c.border}/40 bg-gradient-to-b from-${c.bg}/30 to-transparent` : 'border-white/5 bg-white/[0.01] opacity-70'} overflow-hidden hover:border-opacity-80 transition-all hover:-translate-y-1`}
                                            >
                                                {/* Image */}
                                                <div className="relative h-40 overflow-hidden">
                                                    <img
                                                        src={item.imageUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=2370"}
                                                        alt={item.title}
                                                        className="object-cover group-hover:scale-105 transition-transform duration-500 w-full h-full absolute inset-0"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-transparent to-transparent" />

                                                    {/* Status badge */}
                                                    <div className="absolute top-3 left-3">
                                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border ${item.status === "LIVE" ? "text-red-400 bg-red-500/20 border-red-500/30 backdrop-blur-sm" : item.status === "UPCOMING" ? "text-blue-400 bg-blue-500/20 border-blue-500/30 backdrop-blur-sm" : "text-gray-400 bg-black/50 border-white/10 backdrop-blur-sm"}`}>
                                                            {item.status === "LIVE" && <span className="inline-block w-1 h-1 rounded-full bg-red-400 animate-pulse mr-1" />}
                                                            {item.status}
                                                        </span>
                                                    </div>

                                                    {/* Organizer tag */}
                                                    <div className="absolute top-3 right-3">
                                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest ${c.bg} ${c.border} border ${c.text} backdrop-blur-sm`}>
                                                            {isMe ? "Mine" : organizer}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Info */}
                                                <div className="p-4">
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">{item.category}</p>
                                                    <p className="font-bold text-white text-base leading-snug mb-3">{item.title}</p>
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-[9px] text-gray-500 uppercase tracking-widest">Current Bid</p>
                                                            <p className={`font-mono font-bold text-base ${c.text}`}>{item.currentBid.toLocaleString()} C</p>
                                                        </div>
                                                        <div className="text-right">
                                                            {item.highestBidder ? (
                                                              <p className="text-[9px] text-green-400 uppercase tracking-widest">{item.highestBidder}</p>
                                                            ) : (
                                                              <p className="text-[9px] text-gray-500 uppercase tracking-widest">Bids</p>
                                                            )}
                                                            <p className="font-mono font-bold text-base text-white">{item.highestBidder ? '1+' : '0'}</p>
                                                        </div>
                                                    </div>

                                                    <Link
                                                        href={`/auction/${item.id}`}
                                                        className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white hover:border-white/30 transition-all group/btn"
                                                    >
                                                        View Auction <ArrowRight size={12} className="group-hover/btn:translate-x-1 transition-transform" />
                                                    </Link>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Summary Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="p-6 rounded-[1.5rem] border border-white/8 bg-white/[0.02] flex items-center justify-between flex-wrap gap-4"
                >
                    <div>
                        <p className="text-gray-400 text-sm font-dm-sans">
                            <span className="text-green-400 font-bold">{liveItems.length} items live</span>
                            <span className="text-gray-600 mx-2">·</span>
                            <span className="text-gray-500">{endedItems.length} ended</span>
                        </p>
                        <p className="text-xs text-gray-600 mt-1">All items are pooled into a single shareable event link for bidders.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => {
                                const url = `${window.location.origin}/events/${eventId}`;
                                navigator.clipboard.writeText(url);
                                toast.success("Event link copied to clipboard!");
                            }}
                            className="flex items-center gap-2 bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:border-white/20 font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all text-xs"
                        >
                            <ExternalLink size={14} /> Share Event Link
                        </button>
                        <Link
                            href="/organizer/events"
                            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-[#060608] font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all text-xs"
                        >
                            Back to Events List
                        </Link>
                    </div>
                </motion.div>
            </div>

            {/* Add Item Modal */}
            {showAddItemModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
                    >
                        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                            <h3 className="text-2xl font-bold text-white">Add Item to Pool</h3>
                            <button onClick={() => setShowAddItemModal(false)} className="text-gray-400 hover:text-white">✕</button>
                        </div>
                        
                        <form onSubmit={handleAddItem} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Item Title</label>
                                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:outline-none" placeholder="e.g. Vintage Rolex Submariner" />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                                    <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:outline-none">
                                        <option value="Watches">Watches</option>
                                        <option value="Collectibles">Collectibles</option>
                                        <option value="Jewelry">Jewelry</option>
                                        <option value="Electronics">Electronics</option>
                                        <option value="Sneakers">Sneakers</option>
                                        <option value="Vehicles">Vehicles</option>
                                        <option value="Art">Art</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Starting Bid (C)</label>
                                    <input required type="number" min="1" value={formData.startingBid} onChange={e => setFormData({...formData, startingBid: Number(e.target.value)})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:outline-none" />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:outline-none min-h-[80px]" />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Image URL</label>
                                <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:outline-none" placeholder="https://example.com/image.jpg (Optional)" />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Duration (Hours)</label>
                                <select required value={formData.durationHours} onChange={e => setFormData({...formData, durationHours: Number(e.target.value)})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 focus:outline-none">
                                    <option value="1">1 Hour</option>
                                    <option value="6">6 Hours</option>
                                    <option value="12">12 Hours</option>
                                    <option value="24">24 Hours</option>
                                    <option value="48">48 Hours</option>
                                    <option value="168">7 Days</option>
                                </select>
                            </div>
                            
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setShowAddItemModal(false)} className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white rounded-lg font-bold transition-all disabled:opacity-50">
                                    {isSubmitting ? "Adding..." : "Add to Pool"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
