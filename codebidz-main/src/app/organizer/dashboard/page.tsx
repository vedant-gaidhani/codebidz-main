"use client";

import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useUserStore } from "@/lib/store";
import { ShieldOff } from "lucide-react";
import CreateEventModal from "@/components/CreateEventModal";
import {
    LayoutDashboard, Gavel, Users, Plus, ChevronRight,
    Flame, Clock, CheckCircle2, Mail, Star, Package, Trophy
} from "lucide-react";

type EventDoc = {
    id: string;
    title: string;
    status: "LIVE" | "UPCOMING" | "ENDED";
    coOrganizerHandles: string[];
    itemCount: number;
    totalBids: number;
    topBid: number;
    endTimeLabel?: string;
};

type ItemDoc = {
    id: string;
    title: string;
    startingBid: number;
    category: string;
    imageUrl?: string;
};

const QUICK_STATS = [
    { label: "My Items Listed", value: "2", icon: Package, color: "text-cyan-400", border: "border-cyan-400/20", glow: "shadow-[0_0_20px_rgba(6,182,212,0.1)]" },
    { label: "Active Events", value: "1", icon: Flame, color: "text-red-400", border: "border-red-400/20", glow: "shadow-[0_0_20px_rgba(239,68,68,0.1)]" },
    { label: "Total Revenue", value: "₢24,500", icon: Trophy, color: "text-yellow-400", border: "border-yellow-400/20", glow: "shadow-[0_0_20px_rgba(250,204,21,0.1)]" },
    { label: "Co-Organizers", value: "3", icon: Users, color: "text-purple-400", border: "border-purple-400/20", glow: "shadow-[0_0_20px_rgba(168,85,247,0.1)]" },
];

// Invite Modal
function InviteModal({ onClose, events }: { onClose: () => void; events: EventDoc[] }) {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [eventId, setEventId] = useState("");

    const handleSend = async () => {
        if (!email.trim() || !eventId) return;
        const trimmed = email.trim().toLowerCase();
        // Look up user by handle or email
        const usersCol = collection(db, "users");
        const q1 = query(usersCol, where("handle", "==", trimmed));
        const q2 = query(usersCol, where("email", "==", trimmed));
        let targetId: string | null = null;
        const snap1 = await (await import("firebase/firestore")).getDocs(q1);
        if (!snap1.empty) {
            targetId = snap1.docs[0].id;
        } else {
            const snap2 = await (await import("firebase/firestore")).getDocs(q2);
            if (!snap2.empty) targetId = snap2.docs[0].id;
        }
        if (!targetId) return;

        await updateDoc(doc(db, "events", eventId), {
            coOrganizerIds: arrayUnion(targetId),
        });
        setSent(true);
        setTimeout(onClose, 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-[#0D1117] border border-purple-500/30 rounded-[2rem] p-8 max-w-md w-full relative shadow-[0_0_60px_rgba(168,85,247,0.15)]"
            >
                <button onClick={onClose} className="absolute top-5 right-5 text-gray-500 hover:text-white transition-colors text-xl font-bold">✕</button>

                <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center mb-5 shadow-[0_0_25px_rgba(168,85,247,0.3)]">
                    <Mail size={24} className="text-purple-300" />
                </div>

                <h2 className="text-3xl font-bebas tracking-widest text-white mb-2">INVITE CO-ORGANIZER</h2>
                <p className="text-gray-400 text-sm mb-7 leading-relaxed">Send a digital invite to another organizer's email to collaborate on your event and pool your items into a single shared drop.</p>

                {sent ? (
                    <div className="flex flex-col items-center gap-3 py-6">
                        <CheckCircle2 size={40} className="text-green-400" />
                        <p className="text-green-400 font-bold tracking-widest uppercase text-sm">Invite Sent Successfully!</p>
                    </div>
                ) : (
                    <>
                        <label className="block text-xs text-gray-500 uppercase tracking-widest font-bold mb-2">Organizer Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="organizer@codebidz.io"
                            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-purple-500/50 focus:bg-purple-500/5 transition-all font-mono placeholder:text-gray-600 mb-4"
                        />
                        <select
                            className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-purple-500/50 transition-all mb-6 text-sm"
                            value={eventId}
                            onChange={e => setEventId(e.target.value)}
                        >
                            <option value="">Select event</option>
                            {events.map(e => (
                                <option key={e.id} value={e.id}>{e.title}</option>
                            ))}
                        </select>
                        <button
                            onClick={handleSend}
                            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold uppercase tracking-widest py-4 rounded-xl transition-all transform hover:-translate-y-1 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_40px_rgba(168,85,247,0.5)]"
                        >
                            Send Invite →
                        </button>
                    </>
                )}
            </motion.div>
        </div>
    );
}


// Main Organizer Dashboard
export default function OrganizerDashboard() {
    const [showInvite, setShowInvite] = useState(false);
    const [showCreateEvent, setShowCreateEvent] = useState(false);
    const [events, setEvents] = useState<EventDoc[]>([]);
    const [items, setItems] = useState<ItemDoc[]>([]);
    const role = useUserStore((s) => s.role);
    const router = useRouter();

    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;

        const evCol = collection(db, "events");
        const qHost = query(evCol, where("organizerId", "==", user.uid));
        const qCo = query(evCol, where("coOrganizerIds", "array-contains", user.uid));

        const unsubHost = onSnapshot(qHost, snap => {
            const docs = snap.docs.map(d => {
                const data = d.data() as any;
                return {
                    id: d.id,
                    title: data.title,
                    status: (data.status ?? "UPCOMING") as EventDoc["status"],
                    coOrganizerHandles: data.coOrganizerHandles ?? [],
                    itemCount: data.itemCount ?? 0,
                    totalBids: data.totalBids ?? 0,
                    topBid: data.topBid ?? 0,
                    endTimeLabel: data.endTimeLabel,
                } as EventDoc;
            });
            setEvents(prev => [...docs, ...prev.filter(e => !docs.find(x => x.id === e.id))]);
        });

        const unsubCo = onSnapshot(qCo, snap => {
            const docs = snap.docs.map(d => {
                const data = d.data() as any;
                return {
                    id: d.id,
                    title: data.title,
                    status: (data.status ?? "UPCOMING") as EventDoc["status"],
                    coOrganizerHandles: data.coOrganizerHandles ?? [],
                    itemCount: data.itemCount ?? 0,
                    totalBids: data.totalBids ?? 0,
                    topBid: data.topBid ?? 0,
                    endTimeLabel: data.endTimeLabel,
                } as EventDoc;
            });
            setEvents(prev => [...prev.filter(e => !docs.find(x => x.id === e.id)), ...docs]);
        });

        const aucCol = collection(db, "auctions");
        const qItems = query(aucCol, where("createdBy", "==", user.uid));
        const unsubItems = onSnapshot(qItems, snap => {
            const docs = snap.docs.map(d => {
                const data = d.data() as any;
                return {
                    id: d.id,
                    title: data.title,
                    startingBid: data.startingBid ?? 0,
                    category: data.category ?? "Collectibles",
                    imageUrl: data.imageUrl,
                } as ItemDoc;
            });
            setItems(docs);
        });

        return () => {
            unsubHost();
            unsubCo();
            unsubItems();
        };
    }, []);

    // ── RBAC Guard ──
    if (role !== 'organizer') {
        return (
            <div className="min-h-screen bg-[#060608] flex items-center justify-center px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-sm"
                >
                    <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
                        <ShieldOff size={36} className="text-red-400" />
                    </div>
                    <h1 className="font-bebas text-5xl tracking-widest text-white mb-3">ACCESS DENIED</h1>
                    <p className="text-gray-400 text-sm leading-relaxed mb-8">
                        This portal is restricted to verified <span className="text-red-400 font-bold">Organizers</span> only. Your current role is <span className="font-mono bg-white/10 px-2 py-0.5 rounded text-white">{role}</span>.
                    </p>
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => router.push('/')}
                            className="w-full bg-cyan-500 hover:bg-cyan-400 text-[#060608] font-bold uppercase tracking-widest py-3 rounded-xl transition-all"
                        >
                            Return to Auctions
                        </button>
                        <p className="text-gray-600 text-xs">To demo organizer access, set <span className="font-mono text-gray-400">role: 'organizer'</span> in <span className="font-mono text-gray-400">store.ts</span></p>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#060608] text-white pt-24 pb-20">
            <AnimatePresence>
                {showInvite && <InviteModal events={events} onClose={() => setShowInvite(false)} />}
                <CreateEventModal isOpen={showCreateEvent} onClose={() => setShowCreateEvent(false)} onSuccess={() => {}} />
            </AnimatePresence>

            {/* Background glow */}
            <div className="fixed top-0 left-0 w-full h-[400px] bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
                    <div className="flex items-end justify-between flex-wrap gap-4">
                        <div>
                            <span className="inline-block text-[10px] text-purple-400 uppercase tracking-[0.3em] font-bold bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-3">Organizer Portal</span>
                            <h1 className="font-bebas text-5xl sm:text-7xl text-white tracking-widest leading-none">MY <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">DASHBOARD</span></h1>
                            <p className="text-gray-400 mt-2 font-dm-sans">Create drops, invite co-organizers, and manage your auction events.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowInvite(true)}
                                className="flex items-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold uppercase tracking-wider px-5 py-3 rounded-xl transition-all text-sm"
                            >
                                <Users size={16} />
                                Invite Co-Organizer
                            </button>
                            <button
                                onClick={() => setShowCreateEvent(true)}
                                className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-[#060608] font-bold uppercase tracking-wider px-5 py-3 rounded-xl transition-all hover:-translate-y-1 transform shadow-[0_0_20px_rgba(6,182,212,0.3)] text-sm"
                            >
                                <Plus size={16} />
                                Create Event
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    {QUICK_STATS.map(({ label, value, icon: Icon, color, border, glow }, i) => (
                        <motion.div
                            key={label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.07 }}
                            className={`bg-white/[0.02] border ${border} rounded-2xl p-5 relative overflow-hidden ${glow}`}
                        >
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${color} bg-current/10`}>
                                <Icon size={16} className={color} />
                            </div>
                            <p className={`font-mono text-2xl font-bold ${color} mb-1`}>{value}</p>
                            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">{label}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* My Events Table */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bebas text-2xl tracking-widest text-white flex items-center gap-3">
                                MY EVENTS
                                <span className="h-px bg-white/10 flex-1 w-12 hidden sm:block"></span>
                            </h2>
                        </div>
                        <div className="flex flex-col gap-4">
                            {events.map((event, i) => (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.08 + 0.2 }}
                                    className="bg-white/[0.02] border border-white/8 rounded-[1.5rem] p-6 hover:bg-white/[0.04] hover:border-white/15 transition-all group"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${event.status === "LIVE" ? "text-red-400 bg-red-500/10 border-red-500/20" : "text-blue-400 bg-blue-500/10 border-blue-500/20"}`}>
                                                    {event.status === "LIVE" && <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse mr-1.5"></span>}
                                                    {event.status}
                                                </span>
                                                <span className="text-xs text-gray-500 flex items-center gap-1.5"><Clock size={11} /> Ends {event.endTimeLabel || "—"}</span>
                                            </div>
                                            <h3 className="font-bebas text-2xl tracking-widest text-white">{event.title}</h3>
                                        </div>
                                        <Link href={`/organizer/events/${event.id}`} className="text-cyan-400 hover:text-white transition-colors">
                                            <ChevronRight size={20} className="transform group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>

                                    {/* Stats Row */}
                                    <div className="grid grid-cols-3 gap-4 mb-4">
                                        <div className="text-center bg-white/5 rounded-xl py-2.5">
                                            <p className="font-mono font-bold text-lg text-white">{event.itemCount}</p>
                                            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Items</p>
                                        </div>
                                        <div className="text-center bg-white/5 rounded-xl py-2.5">
                                            <p className="font-mono font-bold text-lg text-white">{event.totalBids}</p>
                                            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Total Bids</p>
                                        </div>
                                        <div className="text-center bg-cyan-500/10 rounded-xl py-2.5 border border-cyan-500/20">
                                            <p className="font-mono font-bold text-lg text-cyan-400">{event.topBid > 0 ? event.topBid.toLocaleString() : '—'} C</p>
                                            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Top Bid</p>
                                        </div>
                                    </div>

                                    {/* Co-Organizers */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Co-Organizers:</span>
                                            {event.coOrganizerHandles?.map(co => (
                                                <span key={co} className="text-[10px] bg-purple-500/10 text-purple-300 px-2.5 py-1 rounded-full border border-purple-500/20 font-bold">{co}</span>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => setShowInvite(true)}
                                            className="text-xs text-purple-400 hover:text-white transition-colors flex items-center gap-1"
                                        >
                                            <Plus size={12} /> Invite
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Right Column: My Items */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bebas text-2xl tracking-widest text-white">MY ITEMS</h2>
                            <Link href="/organizer/create" className="text-xs text-cyan-400 hover:text-white transition-colors flex items-center gap-1 font-bold uppercase tracking-widest">
                                <Plus size={12} />Add
                            </Link>
                        </div>
                        <div className="flex flex-col gap-4">
                            {items.map((item, i) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 + 0.3 }}
                                    className="bg-white/[0.02] border border-white/8 rounded-2xl hover:bg-white/[0.05] hover:border-cyan-500/20 transition-all group overflow-hidden"
                                >
                                    <Link href={`/auction/${item.id}`} className="flex items-center gap-4 p-4 w-full h-full">
                                        <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden flex-shrink-0 border border-white/10">
                                            <Star size={20} className="text-cyan-400 opacity-60" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-white font-bold text-sm truncate">{item.title}</p>
                                            <p className="text-gray-500 text-[10px] uppercase tracking-wider mt-0.5">{item.category}</p>
                                            <p className="text-cyan-400 font-mono font-bold text-sm mt-1">Starting {item.startingBid.toLocaleString()} C</p>
                                        </div>
                                        <ChevronRight size={16} className="text-gray-600 group-hover:text-white transition-colors flex-shrink-0" />
                                    </Link>
                                </motion.div>
                            ))}
                            <div className="text-center py-4 border border-dashed border-white/10 rounded-2xl text-gray-600 text-sm hover:border-cyan-500/30 hover:text-cyan-400 transition-all cursor-pointer group" onClick={() => { }}>
                                <Plus size={20} className="mx-auto mb-1 group-hover:scale-110 transition-transform" />
                                List a new item
                            </div>
                        </div>

                        {/* Role Badge */}
                        <div className="mt-6 p-4 rounded-2xl border border-purple-500/20 bg-purple-500/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                                    <LayoutDashboard size={18} className="text-purple-300" />
                                </div>
                                <div>
                                    <p className="text-white font-bold text-sm">Verified Organizer</p>
                                    <p className="text-gray-500 text-[10px] uppercase tracking-wider">Role: event_organizer</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
