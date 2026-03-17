"use client";

import { motion } from "framer-motion";
import { LayoutDashboard, TrendingUp, Users, Zap, DollarSign, ExternalLink, Clock } from "lucide-react";
import Link from "next/link";

const STAT_CARDS = [
    { label: "Total Auctions", value: "2,840", delta: "+12 today", icon: LayoutDashboard, color: "text-cb-primary", border: "border-cb-primary/20", bg: "from-cb-primary/8" },
    { label: "Active Now", value: "5", delta: "Live right now", icon: TrendingUp, color: "text-green-400", border: "border-green-400/20", bg: "from-green-400/8" },
    { label: "Total Bids Today", value: "348", delta: "+58 last hour", icon: Zap, color: "text-[#38BDF8]", border: "border-[#38BDF8]/20", bg: "from-[#38BDF8]/8" },
    { label: "Credits in Circulation", value: "₢9.4M", delta: "+125K today", icon: DollarSign, color: "text-[#FFD700]", border: "border-[#FFD700]/20", bg: "from-[#FFD700]/8" },
];

const RECENT_AUCTIONS = [
    { id: "jordan-1", title: "Air Jordan 1 OG", status: "LIVE", bids: 18, topBid: 2600 },
    { id: "rolex-daytona", title: "Rolex Daytona 2024", status: "LIVE", bids: 29, topBid: 5000 },
    { id: "diamond-ring", title: "2-Carat Diamond Ring", status: "ENDED", bids: 41, topBid: 9800 },
    { id: "macbook-pro", title: "MacBook Pro M3 Max", status: "UPCOMING", bids: 0, topBid: 3200 },
    { id: "gibson-1959", title: "Gibson Les Paul 1959", status: "LIVE", bids: 12, topBid: 12500 },
];

const QUICK_LINKS = [
    { label: "Create Auction", href: "/admin/create", color: "bg-cb-primary text-[#050A14]" },
    { label: "Live Monitor", href: "/admin/live", color: "bg-cb-danger/20 text-cb-danger border border-cb-danger/30" },
    { label: "Analytics", href: "/admin/analytics", color: "bg-white/5 text-white border border-white/10" },
];

export default function AdminDashboard() {
    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Admin Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">DASHBOARD</h1>
            </motion.div>

            {/* Quick actions */}
            <div className="flex flex-wrap gap-3 mb-8">
                {QUICK_LINKS.map(({ label, href, color }) => (
                    <Link key={href} href={href}>
                        <motion.span whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-dm-sans text-sm font-bold tracking-wide transition-all ${color}`}>
                            {label}
                        </motion.span>
                    </Link>
                ))}
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {STAT_CARDS.map(({ label, value, delta, icon: Icon, color, border, bg }, i) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`relative bg-cb-surface/50 border ${border} rounded-2xl p-5 overflow-hidden`}
                    >
                        <div className={`absolute top-0 left-0 right-0 h-16 bg-gradient-to-b ${bg} to-transparent pointer-events-none`} />
                        <div className={`w-9 h-9 rounded-xl ${color} bg-current/10 border ${border} flex items-center justify-center mb-3`}>
                            <Icon size={15} className={color} />
                        </div>
                        <p className={`font-jetbrains text-2xl sm:text-3xl font-bold ${color} mb-0.5`}>{value}</p>
                        <p className="font-dm-sans text-[11px] text-cb-muted font-bold uppercase tracking-wide">{label}</p>
                        <p className="font-dm-sans text-[10px] text-cb-muted/60 mt-1">{delta}</p>
                    </motion.div>
                ))}
            </div>

            {/* Recent Auctions table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-cb-surface/40 border border-cb-border/30 rounded-2xl overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-cb-border/20 flex items-center justify-between">
                    <h2 className="font-bebas text-xl text-white tracking-widest">RECENT AUCTIONS</h2>
                    <Link href="/admin/analytics" className="font-dm-sans text-xs text-cb-primary flex items-center gap-1 hover:text-white transition-colors">
                        View analytics <ExternalLink size={11} />
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-cb-border/10">
                                {["Item", "Status", "Bids", "Top Bid", "Action"].map(h => (
                                    <th key={h} className="px-6 py-3 text-left font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {RECENT_AUCTIONS.map(({ id, title, status, bids, topBid }, i) => (
                                <tr key={id} className="border-b border-cb-border/10 hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-3.5 font-dm-sans text-sm text-white font-medium">{title}</td>
                                    <td className="px-6 py-3.5">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-dm-sans text-[10px] font-bold uppercase tracking-wide ${status === "LIVE" ? "bg-cb-danger/15 text-cb-danger border border-cb-danger/25" :
                                                status === "ENDED" ? "bg-white/5 text-cb-muted border border-white/10" :
                                                    "bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20"
                                            }`}>
                                            {status === "LIVE" && <span className="w-1 h-1 rounded-full bg-cb-danger animate-pulse" />}
                                            {status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3.5 font-jetbrains text-sm text-white">{bids}</td>
                                    <td className="px-6 py-3.5 font-jetbrains text-sm text-cb-primary font-bold">{topBid.toLocaleString()} C</td>
                                    <td className="px-6 py-3.5">
                                        <Link href={`/auction/${id}`} className="font-dm-sans text-xs text-cb-primary hover:text-white flex items-center gap-1 transition-colors">
                                            View <ExternalLink size={10} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
