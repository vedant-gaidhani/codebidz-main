"use client";

import { motion } from "framer-motion";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie, Legend,
    LineChart, Line, CartesianGrid,
} from "recharts";

const STAT_CARDS = [
    { label: "My Auctions", value: "12", sparkData: [2, 3, 2, 4, 3, 5, 4, 6, 5, 7] },
    { label: "Active Now", value: "2", sparkData: [1, 1, 2, 1, 2, 2, 1, 2, 1, 2] },
    { label: "Total Bids", value: "156", sparkData: [10, 15, 12, 18, 14, 22, 19, 28, 25, 32] },
    { label: "Credits Earned", value: "₢2.1M", sparkData: [1.2, 1.4, 1.6, 1.8, 1.9, 2.0, 2.05, 2.08, 2.1, 2.12] },
];

const BAR_DATA = [
    { name: "Mon", bids: 12, fill: "#00E5FF" },
    { name: "Tue", bids: 19, fill: "#00E5FF" },
    { name: "Wed", bids: 15, fill: "#00E5FF" },
    { name: "Thu", bids: 22, fill: "#00E5FF" },
    { name: "Fri", bids: 18, fill: "#00E5FF" },
    { name: "Sat", bids: 25, fill: "#00E5FF" },
    { name: "Sun", bids: 20, fill: "#00E5FF" },
];

const PIE_DATA = [
    { name: "Jewelry", value: 35, fill: "#00E5FF" },
    { name: "Watches", value: 25, fill: "#38BDF8" },
    { name: "Sneakers", value: 20, fill: "#FFD700" },
    { name: "Electronics", value: 15, fill: "#F59E0B" },
    { name: "Other", value: 5, fill: "#334155" },
];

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

export default function OrganizerAnalytics() {
    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Organizer Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">ANALYTICS</h1>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {STAT_CARDS.map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-4 space-y-3 hover:border-cb-primary/50 transition-all"
                    >
                        <p className="font-dm-sans text-sm text-cb-muted uppercase tracking-widest font-bold">{stat.label}</p>
                        <p className="font-jetbrains text-3xl font-bold text-cb-primary">{stat.value}</p>
                        <SparkLine data={stat.sparkData} />
                    </motion.div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bids Over Time */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6"
                >
                    <h2 className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-4">Bids This Week</h2>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={BAR_DATA}>
                            <XAxis dataKey="name" stroke="#64748b" />
                            <YAxis stroke="#64748b" />
                            <Tooltip {...tooltipStyle} />
                            <Bar dataKey="bids" fill="#00E5FF" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Category Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6"
                >
                    <h2 className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-4">Category Distribution</h2>
                    <ResponsiveContainer width="100%" height={240}>
                        <PieChart>
                            <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value">
                                {PIE_DATA.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>
        </div>
    );
}
