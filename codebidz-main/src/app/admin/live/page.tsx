"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Radio, Zap } from "lucide-react";

interface Bid {
    id: string;
    user: string;
    item: string;
    amount: number;
    time: string;
    isNew?: boolean;
}

const MOCK_BIDS: Bid[] = [
    { id: "b1", user: "agent_k", item: "Rolex Daytona 2024", amount: 5000, time: "04:23:01" },
    { id: "b2", user: "cyber_phantom", item: "2-Carat Diamond Ring", amount: 9800, time: "04:22:48" },
    { id: "b3", user: "neon_bidder", item: "Air Jordan 1 OG", amount: 2600, time: "04:22:33" },
    { id: "b4", user: "vault_raider", item: "Gibson Les Paul 1959", amount: 12500, time: "04:22:10" },
    { id: "b5", user: "agent_k", item: "Air Jordan 1 OG", amount: 2500, time: "04:21:55" },
    { id: "b6", user: "cyber_phantom", item: "Rolex Daytona 2024", amount: 4800, time: "04:21:40" },
    { id: "b7", user: "neon_bidder", item: "Gibson Les Paul 1959", amount: 12200, time: "04:21:20" },
    { id: "b8", user: "vault_raider", item: "2-Carat Diamond Ring", amount: 9600, time: "04:21:05" },
];

const USERS_BIDDING = ["agent_k", "cyber_phantom", "neon_bidder", "vault_raider", "shadow_bid"];
const ITEMS = ["Rolex Daytona 2024", "Air Jordan 1 OG", "Gibson Les Paul 1959", "MacBook Pro M3"];

function generateBid(): Bid {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, "0");
    const m = now.getMinutes().toString().padStart(2, "0");
    const s = now.getSeconds().toString().padStart(2, "0");
    return {
        id: Math.random().toString(36).slice(2),
        user: USERS_BIDDING[Math.floor(Math.random() * USERS_BIDDING.length)],
        item: ITEMS[Math.floor(Math.random() * ITEMS.length)],
        amount: Math.floor(Math.random() * 15000) + 500,
        time: `${h}:${m}:${s}`,
        isNew: true,
    };
}

export default function LiveMonitor() {
    const [bids, setBids] = useState<Bid[]>(MOCK_BIDS);
    const [liveCount, setLiveCount] = useState(18);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        intervalRef.current = setInterval(() => {
            const newBid = generateBid();
            setBids(prev => [newBid, ...prev.slice(0, 29)]);
            setLiveCount(c => c + 1);
            // Remove isNew after flash duration
            setTimeout(() => {
                setBids(prev => prev.map(b => b.id === newBid.id ? { ...b, isNew: false } : b));
            }, 1200);
        }, 2800);
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, []);

    return (
        <div className="p-6 sm:p-8 max-w-5xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-start justify-between">
                <div>
                    <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Admin Console</p>
                    <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">LIVE MONITOR</h1>
                </div>
                <div className="flex items-center gap-2.5 bg-cb-danger/10 border border-cb-danger/30 rounded-full px-4 py-2">
                    <span className="w-2 h-2 rounded-full bg-cb-danger animate-pulse shadow-[0_0_6px_rgba(255,59,59,0.8)]" />
                    <Radio size={12} className="text-cb-danger" />
                    <span className="font-jetbrains text-sm text-cb-danger font-bold">{liveCount} BIDS</span>
                </div>
            </motion.div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                    { label: "Active Auctions", value: "5", color: "text-green-400" },
                    { label: "Live Bidders", value: USERS_BIDDING.length.toString(), color: "text-cb-primary" },
                    { label: "Bids This Session", value: liveCount.toString(), color: "text-[#FFD700]" },
                ].map(({ label, value, color }) => (
                    <div key={label} className="bg-cb-surface/40 border border-cb-border/20 rounded-2xl p-4 text-center">
                        <p className={`font-jetbrains text-2xl font-bold ${color}`}>{value}</p>
                        <p className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold mt-1">{label}</p>
                    </div>
                ))}
            </div>

            {/* Live bid table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-cb-surface/40 border border-cb-border/30 rounded-2xl overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-cb-border/20 flex items-center gap-2">
                    <Zap size={14} className="text-cb-primary" />
                    <h2 className="font-bebas text-xl text-white tracking-widest">LIVE BID FEED</h2>
                    <span className="ml-auto font-dm-sans text-[10px] text-cb-muted">Newest bids at top — auto-refreshing</span>
                </div>

                <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                    <table className="w-full">
                        <thead className="sticky top-0 bg-[#0a1220] z-10">
                            <tr>
                                {["Time", "User", "Item", "Bid Amount"].map(h => (
                                    <th key={h} className="px-5 py-3 text-left font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold border-b border-cb-border/10">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence initial={false}>
                                {bids.map((bid) => (
                                    <motion.tr
                                        key={bid.id}
                                        initial={{ opacity: 0, x: -20, backgroundColor: "rgba(0,229,255,0.08)" }}
                                        animate={{
                                            opacity: 1,
                                            x: 0,
                                            backgroundColor: bid.isNew ? "rgba(0,229,255,0.04)" : "rgba(0,0,0,0)",
                                        }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="border-b border-cb-border/10 last:border-0"
                                    >
                                        <td className="px-5 py-3 font-jetbrains text-[11px] text-cb-muted">{bid.time}</td>
                                        <td className="px-5 py-3">
                                            <span className="font-dm-sans text-sm text-white font-medium">{bid.user}</span>
                                            {bid.isNew && (
                                                <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-cb-primary animate-pulse align-middle" />
                                            )}
                                        </td>
                                        <td className="px-5 py-3 font-dm-sans text-sm text-cb-muted">{bid.item}</td>
                                        <td className="px-5 py-3">
                                            <span className="font-jetbrains text-sm text-cb-primary font-bold">
                                                {bid.amount.toLocaleString()} C
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
