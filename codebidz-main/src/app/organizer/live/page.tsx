"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Radio, Zap, Eye, ChevronDown } from "lucide-react";
import { collection, query, where, onSnapshot, orderBy, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

interface Bid {
    id: string;
    user: string;
    amount: number;
    time: string;
    timestamp: number;
    isNew?: boolean;
}

interface AuctionOption {
    id: string;
    title: string;
}

export default function OrganizerLiveMonitor() {
    const { uid } = useUserStore();
    const [auctions, setAuctions] = useState<AuctionOption[]>([]);
    const [selectedAuctionId, setSelectedAuctionId] = useState<string>("");
    
    const [bids, setBids] = useState<Bid[]>([]);
    const [liveCount, setLiveCount] = useState(0); // active auctions count
    const [totalBidsToday, setTotalBidsToday] = useState(0);
    const [volumeToday, setVolumeToday] = useState(0);

    // Fetch live auctions for dropdown
    useEffect(() => {
        if (!uid) return;
        const q = query(
            collection(db, "auctions"),
            where("createdBy", "==", uid)
        );

        const unsub = onSnapshot(q, (snap) => {
            const data: AuctionOption[] = snap.docs
                .map(doc => {
                    const docData = doc.data() as any;
                    return {
                        id: doc.id,
                        title: docData.title || "Untitled Auction",
                        status: docData.status
                    };
                })
                .filter(data => data.status !== "ENDED")
                .map(data => ({
                    id: data.id,
                    title: data.title
                }));
            
            setAuctions(data);
            setLiveCount(data.length);
            
            // Auto-select first if none selected
            if (data.length > 0 && !selectedAuctionId) {
                setSelectedAuctionId(data[0].id);
            }
        });
        return () => unsub();
    }, [uid, selectedAuctionId]);

    // Fetch bids for selected auction
    useEffect(() => {
        if (!selectedAuctionId) {
            setBids([]);
            setTotalBidsToday(0);
            setVolumeToday(0);
            return;
        }

        const historyRef = collection(db, "auctions", selectedAuctionId, "history");
        const bidsQuery = query(historyRef, orderBy("timestamp", "desc"));

        const unsub = onSnapshot(bidsQuery, (snap) => {
            let totalVol = 0;
            const fetchedBids: Bid[] = snap.docs.map(d => {
                const data = d.data();
                const amount = data.amount || 0;
                totalVol += amount;
                return {
                    id: d.id,
                    user: data.userName || "Unknown Bidder",
                    amount: amount,
                    time: data.timestamp ? new Date(data.timestamp.toMillis()).toLocaleTimeString() : "Just now",
                    timestamp: data.timestamp?.toMillis() || Date.now(),
                    isNew: false // Could augment logic here to flash new bids
                };
            });
            setBids(fetchedBids);
            setTotalBidsToday(fetchedBids.length);
            setVolumeToday(totalVol);
        });

        return () => unsub();
    }, [selectedAuctionId]);

    return (
        <div className="p-6 sm:p-8 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-3 h-3 bg-cb-danger rounded-full animate-pulse" />
                        <p className="font-dm-sans text-[11px] text-cb-danger uppercase tracking-widest font-bold">LIVE</p>
                    </div>
                    <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">LIVE MONITOR</h1>
                </div>

                {/* Auction Selector */}
                <div className="w-full sm:w-64 relative z-20">
                    <label className="block text-xs text-gray-500 uppercase tracking-widest font-bold mb-2">Select Auction</label>
                    <div className="relative">
                        <select
                            value={selectedAuctionId}
                            onChange={(e) => setSelectedAuctionId(e.target.value)}
                            className="w-full appearance-none bg-cb-surface/50 border border-cb-border/50 text-white text-sm rounded-xl pl-4 pr-10 py-3 outline-none focus:border-cb-primary transition-colors cursor-pointer"
                        >
                            <option value="" disabled className="bg-[#0A0D14]">-- Choose an Auction --</option>
                            {auctions.map(a => (
                                <option key={a.id} value={a.id} className="bg-[#0A0D14]">{a.title}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8"
            >
                <div className="bg-cb-surface/30 border border-cb-border/30 rounded-xl p-4">
                    <p className="text-cb-muted text-sm mb-1">Your Live Auctions</p>
                    <p className="font-jetbrains text-2xl font-bold text-cb-primary">{liveCount}</p>
                </div>
                <div className="bg-cb-surface/30 border border-cb-border/30 rounded-xl p-4">
                    <p className="text-cb-muted text-sm mb-1">Total Bids (Selected)</p>
                    <p className="font-jetbrains text-2xl font-bold text-[#00E5FF]">{totalBidsToday}</p>
                </div>
                <div className="bg-cb-surface/30 border border-cb-border/30 rounded-xl p-4 col-span-2 md:col-span-1">
                    <p className="text-cb-muted text-sm mb-1">Volume (Selected)</p>
                    <p className="font-jetbrains text-2xl font-bold text-[#FFD700]">C {volumeToday.toLocaleString()}</p>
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
                    <h2 className="font-dm-sans font-bold text-white">Bid Activity {selectedAuctionId && `- ${auctions.find(a => a.id === selectedAuctionId)?.title}`}</h2>
                </div>
                <div className="p-2 sm:p-4 min-h-[400px]">
                    <AnimatePresence initial={false}>
                        {bids.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center p-12 text-center text-gray-500">
                                <Eye size={32} className="opacity-20 mb-3" />
                                <p>No bids yet for this auction.</p>
                            </motion.div>
                        ) : (
                            bids.map((bid) => (
                                <motion.div
                                    key={bid.id}
                                    initial={{ opacity: 0, x: -20, backgroundColor: "rgba(0, 229, 255, 0.1)" }}
                                    animate={{ opacity: 1, x: 0, backgroundColor: "rgba(255, 255, 255, 0)" }}
                                    transition={{ duration: 0.8 }}
                                    className="grid grid-cols-4 items-center px-4 py-3 sm:py-4 border-b border-white/5 last:border-0 hover:bg-white/5 group"
                                >
                                    <div className="col-span-1 flex items-center gap-3">
                                        <div className="hidden sm:flex w-8 h-8 rounded-full bg-cb-primary/10 border border-cb-primary/30 items-center justify-center text-cb-primary font-bold text-xs uppercase tracking-wider">
                                            {bid.user.slice(0, 2)}
                                        </div>
                                        <div>
                                            <p className="font-dm-sans text-xs sm:text-sm text-white font-bold truncate max-w-[100px] sm:max-w-none">
                                                @{bid.user}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-2 pr-4 pl-4 sm:pl-0">
                                        <p className="font-dm-sans text-[11px] sm:text-xs text-cb-muted line-clamp-1">{auctions.find(a => a.id === selectedAuctionId)?.title}</p>
                                    </div>
                                    <div className="col-span-1 text-right">
                                        <p className="font-jetbrains text-sm sm:text-base font-bold text-cb-primary">C {bid.amount.toLocaleString()}</p>
                                        <p className="font-dm-sans text-[10px] text-gray-500 group-hover:text-gray-400 transition-colors uppercase tracking-widest">{bid.time}</p>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </AnimatePresence>
                </div>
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
