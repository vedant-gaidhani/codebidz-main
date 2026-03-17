"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie, Legend,
    LineChart, Line,
} from "recharts";
import { collection, query, where, onSnapshot, orderBy, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";
import { ChevronDown } from "lucide-react";

interface AuctionOption {
    id: string;
    title: string;
    status: string;
    category: string;
    bidsCount: number;
    currentBid: number;
}

const tooltipStyle = {
    contentStyle: { background: "#0D1526", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "12px", color: "#fff", fontFamily: "DM Sans" },
    labelStyle: { color: "#64748b", fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.1em" },
};

function SparkLine({ data }: { data: number[] }) {
    const points = data.map((v) => ({ v }));
    return (
        <ResponsiveContainer width="100%" height={40}>
            <LineChart data={points} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                <Line type="monotone" dataKey="v" stroke="#00E5FF" strokeWidth={1.5} dot={false} />
            </LineChart>
        </ResponsiveContainer>
    );
}

const CATEGORY_COLORS: Record<string, string> = {
    "Watches": "#00E5FF",
    "Jewelry": "#38BDF8",
    "Sneakers": "#FFD700",
    "Art": "#F59E0B",
    "Electronics": "#EC4899",
    "Vehicles": "#10B981",
    "Other": "#334155"
};

export default function OrganizerAnalytics() {
    const { uid } = useUserStore();
    
    // Overall Stats
    const [myAuctionsCount, setMyAuctionsCount] = useState(0);
    const [activeCount, setActiveCount] = useState(0);
    const [totalBidsAllTime, setTotalBidsAllTime] = useState(0);
    const [creditsEarned, setCreditsEarned] = useState(0);
    const [pieData, setPieData] = useState<{name: string; value: number; fill: string}[]>([]);
    
    // Specific Auction Selection
    const [auctions, setAuctions] = useState<AuctionOption[]>([]);
    const [selectedAuctionId, setSelectedAuctionId] = useState<string>("");
    
    // Specific Auction Stats
    const [barData, setBarData] = useState<{name: string; bids: number; fill: string}[]>([]);

    useEffect(() => {
        if (!uid) return;

        const q = query(collection(db, "auctions"), where("createdBy", "==", uid));
        const unsub = onSnapshot(q, async (snap) => {
            let totalBids = 0;
            let earned = 0;
            let active = 0;
            const categoryCounts: Record<string, number> = {};
            
            const fetchedOptions: AuctionOption[] = [];

            for (const docSnap of snap.docs) {
                const data = docSnap.data();
                fetchedOptions.push({
                    id: docSnap.id,
                    title: data.title || "Untitled",
                    status: data.status,
                    category: data.category || "Other",
                    bidsCount: data.bidsCount || 0,
                    currentBid: data.currentBid || data.startingBid || 0
                });

                if (data.status === "LIVE") active++;
                if (data.status === "ENDED") earned += (data.currentBid || 0);
                
                // Track Categories
                const cat = data.category || "Other";
                categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

                // Load Bid counts per auction if missing in top tier
                if (typeof data.bidsCount === "number") {
                    totalBids += data.bidsCount;
                } else {
                    // Fallback to manual count if not maintained
                    const bidsRef = collection(db, "auctions", docSnap.id, "bids");
                    const bidsSnap = await getDocs(bidsRef);
                    totalBids += bidsSnap.size;
                }
            }

            setMyAuctionsCount(snap.size);
            setActiveCount(active);
            setTotalBidsAllTime(totalBids);
            setCreditsEarned(earned);
            setAuctions(fetchedOptions);

            const pData = Object.entries(categoryCounts).map(([k, v]) => ({
                name: k,
                value: v,
                fill: CATEGORY_COLORS[k] || CATEGORY_COLORS["Other"]
            }));
            setPieData(pData);

            if (fetchedOptions.length > 0 && !selectedAuctionId) {
                setSelectedAuctionId(fetchedOptions[0].id);
            }
        });

        return () => unsub();
    }, [uid, selectedAuctionId]);

    // Construct 7-day trailing data for Bar chart
    useEffect(() => {
        if (!selectedAuctionId) {
            setBarData([]);
            return;
        }

        const fetchDailyBids = async () => {
            const bidsRef = collection(db, "auctions", selectedAuctionId, "history");
            const bidsQuery = query(bidsRef, orderBy("timestamp", "asc"));
            const snapshot = await getDocs(bidsQuery);
            
            // Generate last 7 days keys
            const daysFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
            const today = new Date();
            const last7Days: string[] = [];
            for(let i=6; i>=0; i--) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                last7Days.push(daysFormatter.format(d));
            }

            const bidCounts: Record<string, number> = {};
            last7Days.forEach(d => bidCounts[d] = 0);

            snapshot.forEach(docSnap => {
                const data = docSnap.data();
                if (data.timestamp) {
                    const bidDate = new Date(data.timestamp.toMillis());
                    // Check if bid is within last 7 days
                    const diffTime = Math.abs(today.getTime() - bidDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                    
                    if (diffDays <= 7) {
                        const dayStr = daysFormatter.format(bidDate);
                        if (bidCounts[dayStr] !== undefined) {
                           bidCounts[dayStr]++;
                        }
                    }
                }
            });

            const formattedBarData = last7Days.map(dayStr => ({
                name: dayStr,
                bids: bidCounts[dayStr],
                fill: "#00E5FF"
            }));
            
            setBarData(formattedBarData);
        };

        fetchDailyBids();
    }, [selectedAuctionId]);

    const formatNumber = (num: number) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
        if (num >= 1000) return (num / 1000).toFixed(1) + "K";
        return num.toString();
    };

    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div>
                    <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Organizer Console</p>
                    <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">ANALYTICS</h1>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.0 }} className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-4 space-y-3 hover:border-cb-primary/50 transition-all">
                    <p className="font-dm-sans text-sm text-cb-muted uppercase tracking-widest font-bold">My Auctions</p>
                    <p className="font-jetbrains text-3xl font-bold text-cb-primary">{myAuctionsCount}</p>
                    <SparkLine data={[1, 2, 2, 3, {myAuctionsCount}, 4, 3].map(v => typeof v === 'object' ? Object.values(v)[0] : v)} />
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-4 space-y-3 hover:border-cb-primary/50 transition-all">
                    <p className="font-dm-sans text-sm text-cb-muted uppercase tracking-widest font-bold">Active Now</p>
                    <p className="font-jetbrains text-3xl font-bold text-cb-primary">{activeCount}</p>
                    <SparkLine data={[1, 1, 2, 1, {activeCount}, 2, 1].map(v => typeof v === 'object' ? Object.values(v)[0] : v)} />
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-4 space-y-3 hover:border-cb-primary/50 transition-all">
                    <p className="font-dm-sans text-sm text-cb-muted uppercase tracking-widest font-bold">Total Bids</p>
                    <p className="font-jetbrains text-3xl font-bold text-cb-primary">{totalBidsAllTime}</p>
                    <SparkLine data={[0, 10, 20, 30, {totalBidsAllTime}, 40, 50].map(v => typeof v === 'object' ? Object.values(v)[0] : v).sort((a,b)=>a-b)} />
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-4 space-y-3 hover:border-cb-primary/50 transition-all">
                    <p className="font-dm-sans text-sm text-cb-muted uppercase tracking-widest font-bold">Credits Earned</p>
                    <p className="font-jetbrains text-3xl font-bold text-cb-primary">₢{formatNumber(creditsEarned)}</p>
                    <SparkLine data={[0, 1000, 2000, 3000, {creditsEarned}, 4000].map(v => typeof v === 'object' ? Object.values(v)[0] : v).sort((a,b)=>a-b)} />
                </motion.div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bids Over Time */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6 flex flex-col"
                >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <h2 className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest">Bids This Week</h2>
                        <div className="relative w-full sm:w-48">
                            <select
                                value={selectedAuctionId}
                                onChange={(e) => setSelectedAuctionId(e.target.value)}
                                className="w-full appearance-none bg-black/40 border border-white/10 text-white text-xs rounded-lg pl-3 pr-8 py-2 outline-none focus:border-cb-primary transition-colors cursor-pointer"
                            >
                                <option value="" disabled className="bg-[#0A0D14]">-- Select --</option>
                                {auctions.map(a => (
                                    <option key={a.id} value={a.id} className="bg-[#0A0D14]">{a.title}</option>
                                ))}
                            </select>
                            <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                    <div className="flex-1 min-h-[240px]">
                        {barData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData}>
                                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickMargin={10} />
                                    <YAxis stroke="#64748b" fontSize={11} tickMargin={10} allowDecimals={false} />
                                    <Tooltip {...tooltipStyle} />
                                    <Bar dataKey="bids" fill="#00E5FF" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">No bid data available.</div>
                        )}
                    </div>
                </motion.div>

                {/* Category Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6"
                >
                    <h2 className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-4">Category Distribution</h2>
                    <div className="min-h-[240px]">
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={240}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value">
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'DM Sans', color: '#64748b' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                                <div className="w-full h-full min-h-[240px] flex items-center justify-center text-gray-500 text-sm">No auctions yet.</div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
