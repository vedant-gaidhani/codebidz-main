"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowLeft, Trophy, Clock, TrendingUp, Star, Package } from "lucide-react";
import Link from "next/link";

const TABS = ["My Bids", "Won", "Watchlist"] as const;

const MY_BIDS = [
    { item: "Air Jordan 1 OG", bid: 2600, result: "Leading", time: "2m ago", imageUrl: "/images/jordan.webp", status: "LIVE" },
    { item: "Rolex Daytona", bid: 4100, result: "Outbid", time: "18m ago", imageUrl: "/images/rolex.webp", status: "LIVE" },
    { item: "Gibson Les Paul", bid: 1200, result: "Won", time: "2h ago", imageUrl: "/images/guitar.webp", status: "ENDED" },
];

const WINS = [
    { item: "Gibson Les Paul", finalBid: 1200, wonAt: "2h ago", imageUrl: "/images/guitar.webp" },
    { item: "LV Bag", finalBid: 3400, wonAt: "3 days ago", imageUrl: "/images/Lv-bag.webp" },
];

export default function ProfilePage() {
    const [activeTab, setActiveTab] = useState<typeof TABS[number]>("My Bids");

    const resultColors: Record<string, string> = {
        "Leading": "text-cb-primary",
        "Outbid": "text-cb-danger",
        "Won": "text-[#FFD700]",
    };

    return (
        <div className="min-h-screen bg-cb-core pt-20">
            <div className="max-w-screen-lg mx-auto px-4 sm:px-6 py-10">

                {/* Back nav */}
                <Link href="/" className="inline-flex items-center gap-2 text-cb-muted hover:text-white transition-colors font-dm-sans text-sm group mb-8">
                    <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Arena
                </Link>

                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="bg-cb-surface/60 backdrop-blur-xl border border-cb-border/40 rounded-3xl overflow-hidden mb-8"
                >
                    {/* Banner */}
                    <div className="h-32 bg-gradient-to-r from-[#050A14] via-cb-primary/20 to-[#050A14] relative overflow-hidden">
                        <div className="absolute inset-0"
                            style={{
                                backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,229,255,0.1) 1px, transparent 0)`,
                                backgroundSize: "30px 30px"
                            }}
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-cb-surface/60 to-transparent" />
                    </div>

                    {/* Info row */}
                    <div className="px-8 pb-8 -mt-10">
                        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                            {/* Avatar */}
                            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cb-primary to-[#38BDF8] flex items-center justify-center text-[#050A14] font-bebas text-3xl shadow-[0_0_20px_rgba(0,229,255,0.4)] border-4 border-cb-surface flex-shrink-0">
                                A
                            </div>

                            <div className="flex-1">
                                <h1 className="font-bebas text-3xl text-white tracking-widest">agent_k</h1>
                                <p className="font-dm-sans text-sm text-cb-muted">agent@codebidz.io · Joined March 2025</p>
                            </div>

                            {/* Stats pills */}
                            <div className="flex gap-3 flex-wrap">
                                {[
                                    { icon: Trophy, label: "2 Wins", color: "text-[#FFD700]", bg: "bg-[#FFD700]/10 border-[#FFD700]/20" },
                                    { icon: TrendingUp, label: "24 Bids", color: "text-cb-primary", bg: "bg-cb-primary/10 border-cb-primary/20" },
                                    { icon: Star, label: "25,000 C", color: "text-[#38BDF8]", bg: "bg-[#38BDF8]/10 border-[#38BDF8]/20" },
                                ].map(({ icon: Icon, label, color, bg }) => (
                                    <div key={label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${bg}`}>
                                        <Icon size={12} className={color} />
                                        <span className={`font-dm-sans text-xs font-bold ${color}`}>{label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-1 bg-white/5 border border-cb-border/30 rounded-full p-1 w-fit mb-8">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2 rounded-full font-dm-sans text-xs uppercase tracking-widest font-bold transition-all duration-300 ${activeTab === tab
                                    ? "bg-cb-primary text-[#050A14] shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                                    : "text-cb-muted hover:text-white"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {activeTab === "My Bids" && (
                        <div className="space-y-3">
                            {MY_BIDS.map((bid, i) => (
                                <div key={i} className="bg-cb-surface/60 border border-cb-border/40 rounded-2xl p-4 flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-cb-core">
                                        <img src={bid.imageUrl} alt={bid.item} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-dm-sans text-sm text-white font-bold truncate">{bid.item}</p>
                                        <p className="font-dm-sans text-xs text-cb-muted">{bid.time}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="font-jetbrains text-sm text-cb-primary font-bold">{bid.bid.toLocaleString()} C</p>
                                        <p className={`font-dm-sans text-xs font-bold ${resultColors[bid.result]}`}>{bid.result}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === "Won" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {WINS.map((win, i) => (
                                <div key={i} className="bg-cb-surface/60 border border-[#FFD700]/20 rounded-2xl overflow-hidden">
                                    <div className="h-44 overflow-hidden relative">
                                        <img src={win.imageUrl} alt={win.item} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-cb-core/80 to-transparent" />
                                        <div className="absolute top-3 left-3 bg-[#FFD700]/20 border border-[#FFD700]/30 rounded-full px-2.5 py-1 flex items-center gap-1.5">
                                            <Trophy size={10} className="text-[#FFD700]" />
                                            <span className="font-dm-sans text-[10px] text-[#FFD700] font-bold uppercase tracking-widest">Won</span>
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <p className="font-bebas text-lg text-white tracking-wider">{win.item}</p>
                                        <div className="flex items-center justify-between mt-1">
                                            <span className="font-jetbrains text-sm text-[#FFD700] font-bold">{win.finalBid.toLocaleString()} C</span>
                                            <span className="font-dm-sans text-xs text-cb-muted">{win.wonAt}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === "Watchlist" && (
                        <div className="border border-dashed border-cb-border/40 rounded-3xl p-20 text-center">
                            <Package size={32} className="text-cb-muted/30 mx-auto mb-4" />
                            <p className="font-bebas text-xl text-cb-muted/40 tracking-widest">WATCHLIST COMING SOON</p>
                            <p className="font-dm-sans text-sm text-cb-muted/30 mt-2">Ability to save items for later bidding</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
