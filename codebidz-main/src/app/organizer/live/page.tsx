"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Radio, Zap, Eye } from "lucide-react";

interface Bid {
    id: string;
    user: string;
    item: string;
    amount: number;
    time: string;
    isNew?: boolean;
}

const MOCK_BIDS: Bid[] = [
    { id: "b1", user: "bidder_123", item: "Rolex Daytona 2024", amount: 5000, time: "14:23:01" },
    { id: "b2", user: "collector_456", item: "Air Jordan 1 OG", amount: 2600, time: "14:22:48" },
    { id: "b3", user: "watch_fan", item: "Rolex Daytona 2024", amount: 4800, time: "14:22:33" },
    { id: "b4", user: "sneaker_head", item: "Air Jordan 1 OG", amount: 2500, time: "14:21:55" },
    { id: "b5", user: "bidder_123", item: "Rolex Daytona 2024", amount: 4900, time: "14:21:40" },
];

const USERS_BIDDING = ["bidder_123", "collector_456", "watch_fan", "sneaker_head", "crypto_whale"];
const ITEMS = ["Rolex Daytona 2024", "Air Jordan 1 OG", "Gibson Les Paul 1959"];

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

export default function OrganizerLiveMonitor() {
    const [bids, setBids] = useState<Bid[]>(MOCK_BIDS);
    const [liveCount, setLiveCount] = useState(3);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const addBidRandomly = () => {
            const newBid = generateBid();
            setBids((prev) => [newBid, ...prev].slice(0, 20));
            setLiveCount((prev) => prev + 1);
        };

        intervalRef.current = setInterval(addBidRandomly, 3000);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    return (
        <div className="p-6 sm:p-8 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-3 h-3 bg-cb-danger rounded-full animate-pulse" />
                    <p className="font-dm-sans text-[11px] text-cb-danger uppercase tracking-widest font-bold">LIVE</p>
                </div>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">LIVE MONITOR</h1>
            </motion.div>

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8"
            >
                <div className="bg-cb-surface/30 border border-cb-border/30 rounded-xl p-4">
                    <p className="text-cb-muted text-sm mb-1">Active Auctions</p>
                    <p className="font-jetbrains text-2xl font-bold text-cb-primary">{liveCount}</p>
                </div>
                <div className="bg-cb-surface/30 border border-cb-border/30 rounded-xl p-4">
                    <p className="text-cb-muted text-sm mb-1">Total Bids Today</p>
                    <p className="font-jetbrains text-2xl font-bold text-[#00E5FF]">842</p>
                </div>
                <div className="bg-cb-surface/30 border border-cb-border/30 rounded-xl p-4 col-span-2 md:col-span-1">
                    <p className="text-cb-muted text-sm mb-1">Volume Today</p>
                    <p className="font-jetbrains text-2xl font-bold text-[#FFD700]">₢234.5K</p>
                </div>
            </motion.div>

            {/* Live Bids */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl overflow-hidden"
            >
                <div className="flex items-center gap-2 px-6 py-4 border-b border-cb-border/30">
                    <Radio size={18} className="text-cb-danger animate-pulse" />
                    <h2 className="font-dm-sans font-bold text-white">Bid Activity</h2>
                </div>

                <AnimatePresence>
                    <div className="max-h-[600px] overflow-y-auto">
                        {bids.map((bid, index) => (
                            <motion.div
                                key={bid.id}
                                initial={{ opacity: 0, x: -20, backgroundColor: "rgba(0, 229, 255, 0.1)" }}
                                animate={{ opacity: 1, x: 0, backgroundColor: "transparent" }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: bid.isNew ? 0 : 0.3 }}
                                className="flex items-center justify-between px-6 py-4 border-b border-cb-border/15 hover:bg-cb-core/30 transition-colors"
                            >
                                <div className="flex items-center gap-4 flex-1">
                                    <div className={`w-2 h-2 rounded-full ${index === 0 ? "bg-cb-danger" : "bg-cb-primary"}`} />
                                    <div>
                                        <p className="text-white font-dm-sans font-bold">{bid.user}</p>
                                        <p className="text-cb-muted text-sm">{bid.item}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 text-right">
                                    <div>
                                        <p className="font-jetbrains font-bold text-[#FFD700] text-lg">₢{bid.amount.toLocaleString()}</p>
                                        <p className="text-cb-muted text-xs">{bid.time}</p>
                                    </div>
                                    {index === 0 && (
                                        <Zap size={18} className="text-cb-danger animate-pulse" />
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </AnimatePresence>
            </motion.div>

            {/* Footer Note */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mt-6 p-4 bg-cb-primary/10 border border-cb-primary/30 rounded-lg flex items-center gap-2 text-cb-primary text-sm"
            >
                <Eye size={16} />
                Live bid updates refresh automatically. Monitor your active auctions in real-time.
            </motion.div>
        </div>
    );
}
