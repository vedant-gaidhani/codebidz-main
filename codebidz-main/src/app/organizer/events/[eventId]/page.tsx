"use client";

import { use } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Users, Flame, Clock, ArrowRight, Trophy, Gavel, ExternalLink } from "lucide-react";

// ─── Rich shared mock data (same as dashboard + homepage) ──────────────────────
const EVENT_DATA: Record<string, {
    id: string;
    title: string;
    status: string;
    endTime: string;
    totalBids: number;
    topBid: number;
    organizers: { handle: string; role: "host" | "co-organizer" }[];
    items: {
        id: string;
        title: string;
        imageUrl: string;
        category: string;
        currentBid: number;
        bidCount: number;
        ownerOrganizer: string;
        status: string;
    }[];
}> = {
    "spring-elite-drop": {
        id: "spring-elite-drop",
        title: "Spring Elite Drop",
        status: "LIVE",
        endTime: "Mar 14, 2026",
        totalBids: 84,
        topBid: 12500,
        organizers: [
            { handle: "You (agent_k)", role: "host" },
            { handle: "Vault_HQ", role: "co-organizer" },
            { handle: "DiamondCo", role: "co-organizer" },
        ],
        items: [
            { id: "rolex-daytona", title: "Rolex Daytona 2024", imageUrl: "/assets/rolex.jpg", category: "Watches", currentBid: 5000, bidCount: 29, ownerOrganizer: "You (agent_k)", status: "LIVE" },
            { id: "gibson-les-paul", title: "Gibson Les Paul 1959", imageUrl: "/assets/guitar.jpg", category: "Collectibles", currentBid: 12500, bidCount: 12, ownerOrganizer: "You (agent_k)", status: "LIVE" },
            { id: "air-jordan-1", title: "Air Jordan 1 OG Chicago", imageUrl: "/assets/jordan.jpg", category: "Sneakers", currentBid: 2600, bidCount: 18, ownerOrganizer: "Vault_HQ", status: "LIVE" },
            { id: "macbook-pro-m3", title: "MacBook Pro M3 Max", imageUrl: "/assets/mac.jpg", category: "Electronics", currentBid: 3200, bidCount: 11, ownerOrganizer: "Vault_HQ", status: "LIVE" },
            { id: "diamond-ring", title: "2-Carat Diamond Ring", imageUrl: "/assets/ring.jpg", category: "Jewelry", currentBid: 9800, bidCount: 41, ownerOrganizer: "DiamondCo", status: "ENDED" },
            { id: "eames-lounge", title: "Eames Lounge Chair", imageUrl: "/assets/eames.jpg", category: "Collectibles", currentBid: 4200, bidCount: 8, ownerOrganizer: "DiamondCo", status: "ENDED" },
        ]
    },
    "chrome-collectives": {
        id: "chrome-collectives",
        title: "Chrome Collectives Vol. 2",
        status: "UPCOMING",
        endTime: "Mar 20, 2026",
        totalBids: 0,
        topBid: 0,
        organizers: [
            { handle: "You (agent_k)", role: "host" },
            { handle: "TechResell", role: "co-organizer" },
        ],
        items: [
            { id: "macbook-pro-m3", title: "MacBook Pro M3 Max", imageUrl: "/assets/mac.jpg", category: "Electronics", currentBid: 3200, bidCount: 0, ownerOrganizer: "You (agent_k)", status: "UPCOMING" },
            { id: "air-jordan-1", title: "Air Jordan 1 OG Chicago", imageUrl: "/assets/jordan.jpg", category: "Sneakers", currentBid: 2600, bidCount: 0, ownerOrganizer: "TechResell", status: "UPCOMING" },
            { id: "gibson-les-paul", title: "Gibson Les Paul 1959", imageUrl: "/assets/guitar.jpg", category: "Collectibles", currentBid: 12500, bidCount: 0, ownerOrganizer: "TechResell", status: "UPCOMING" },
        ]
    }
};

// Group items by organizer for the "Collaborative Pool" section
function groupByOrganizer(items: typeof EVENT_DATA[string]["items"]) {
    const map: Record<string, typeof items> = {};
    items.forEach(item => {
        if (!map[item.ownerOrganizer]) map[item.ownerOrganizer] = [];
        map[item.ownerOrganizer].push(item);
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
    const event = EVENT_DATA[eventId];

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

    const grouped = groupByOrganizer(event.items);
    const liveItems = event.items.filter(i => i.status === "LIVE");
    const endedItems = event.items.filter(i => i.status === "ENDED");

    return (
        <div className="min-h-screen bg-[#060608] text-white pt-24 pb-24 relative overflow-hidden">
            {/* Background atmosphere */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-purple-500/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

                {/* Back Link */}
                <Link href="/organizer/dashboard" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 font-mono text-sm group">
                    <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    My Dashboard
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
                                <span className="text-xs text-gray-500 flex items-center gap-1.5">
                                    <Clock size={11} /> Ends {event.endTime}
                                </span>
                                <span className="text-xs text-gray-500 flex items-center gap-1.5">
                                    <Users size={11} /> {event.organizers.length} Organizers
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
                                    <p className="font-mono font-bold text-white text-lg leading-none">{event.totalBids}</p>
                                    <p className="text-[9px] text-gray-500 uppercase tracking-widest">Total Bids</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-5 py-3">
                                <Trophy size={16} className="text-cyan-400" />
                                <div>
                                    <p className="font-mono font-bold text-cyan-400 text-lg leading-none">{event.topBid > 0 ? `${event.topBid.toLocaleString()} C` : "—"}</p>
                                    <p className="text-[9px] text-gray-500 uppercase tracking-widest">Top Bid</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-5 py-3">
                                <Flame size={16} className="text-red-400" />
                                <div>
                                    <p className="font-mono font-bold text-white text-lg leading-none">{event.items.length}</p>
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
                        {event.organizers.map((org, idx) => {
                            const c = ORGANIZER_COLORS[idx] || ORGANIZER_COLORS[0];
                            return (
                                <div key={org.handle} className={`flex items-center gap-2.5 ${c.bg} border ${c.border} rounded-full px-4 py-2`}>
                                    <div className={`w-6 h-6 rounded-full ${c.bg} border ${c.border} flex items-center justify-center text-[10px] font-bold ${c.text}`}>
                                        {org.handle.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-bold ${c.text}`}>{org.handle}</p>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-widest">{org.role}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* ── The Killer Feature: Items Grouped by Organizer ── */}
                <div className="mb-10">
                    <h2 className="font-bebas text-3xl tracking-widest text-white mb-6 flex items-center gap-4">
                        COLLABORATIVE ITEM POOL
                        <span className="h-px bg-white/10 flex-1"></span>
                        <span className="text-sm text-gray-500 font-dm-sans font-normal normal-case tracking-normal">{event.items.length} items from {event.organizers.length} organizers</span>
                    </h2>

                    <div className="flex flex-col gap-8">
                        {grouped.map(([organizer, items], groupIdx) => {
                            const c = ORGANIZER_COLORS[groupIdx] || ORGANIZER_COLORS[0];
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
                                        <span className="text-[10px] text-gray-600">{items.length} item{items.length !== 1 ? 's' : ''}</span>
                                        <span className={`ml-auto text-[9px] ${c.bg} ${c.border} border ${c.text} px-2 py-0.5 rounded-full uppercase tracking-widest font-bold`}>
                                            {organizer.startsWith("You") ? "Host" : "Co-Organizer"}
                                        </span>
                                    </div>

                                    {/* Item cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {items.map((item, itemIdx) => (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 0.2 + groupIdx * 0.1 + itemIdx * 0.05 }}
                                                className={`group relative rounded-2xl border ${item.status === "LIVE" ? `${c.border}/40 bg-gradient-to-b from-${c.bg}/30 to-transparent` : 'border-white/5 bg-white/[0.01] opacity-70'} overflow-hidden hover:border-opacity-80 transition-all hover:-translate-y-1`}
                                            >
                                                {/* Image */}
                                                <div className="relative h-40 overflow-hidden">
                                                    <Image
                                                        src={item.imageUrl}
                                                        alt={item.title}
                                                        fill
                                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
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
                                                            {organizer.startsWith("You") ? "Mine" : organizer}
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
                                                            <p className="text-[9px] text-gray-500 uppercase tracking-widest">Bids</p>
                                                            <p className="font-mono font-bold text-base text-white">{item.bidCount}</p>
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
                            <span className="text-gray-600 mx-2">·</span>
                            <span className="text-gray-500">{event.items.length - liveItems.length - endedItems.length} upcoming</span>
                        </p>
                        <p className="text-xs text-gray-600 mt-1">All items are pooled into a single shareable event link for bidders.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:border-white/20 font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all text-xs">
                            <ExternalLink size={14} /> Share Event Link
                        </button>
                        <Link
                            href="/organizer/dashboard"
                            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-[#060608] font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all text-xs"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
