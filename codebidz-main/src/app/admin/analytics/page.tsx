"use client";

import { motion } from "framer-motion";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie, Legend,
    LineChart, Line, CartesianGrid,
} from "recharts";

const STAT_CARDS = [
    { label: "Total Auctions", value: "2,840", sparkData: [12, 18, 15, 22, 19, 28, 24, 30, 26, 33] },
    { label: "Active Now", value: "5", sparkData: [3, 4, 5, 3, 6, 5, 7, 5, 6, 5] },
    { label: "Total Bids Today", value: "348", sparkData: [20, 35, 28, 42, 38, 55, 49, 62, 58, 71] },
    { label: "Credits in Circulation", value: "9.4M", sparkData: [7.1, 7.4, 7.8, 8.0, 8.3, 8.6, 8.9, 9.0, 9.2, 9.4] },
];

const BAR_DATA = [
    { name: "Jordan 1", bids: 18, fill: "#00E5FF" },
    { name: "Rolex", bids: 29, fill: "#00E5FF" },
    { name: "Diamond", bids: 41, fill: "#00E5FF" },
    { name: "MacBook", bids: 7, fill: "#00E5FF" },
    { name: "Gibson", bids: 12, fill: "#00E5FF" },
    { name: "Eames Chair", bids: 19, fill: "#00E5FF" },
];

const PIE_DATA = [
    { name: "agent_k", value: 34, fill: "#00E5FF" },
    { name: "cyber_phantom", value: 22, fill: "#38BDF8" },
    { name: "neon_bidder", value: 18, fill: "#FFD700" },
    { name: "vault_raider", value: 16, fill: "#F59E0B" },
    { name: "others", value: 10, fill: "#334155" },
];

const tooltipStyle = {
    contentStyle: { background: "#0D1526", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "12px", color: "#fff", fontFamily: "DM Sans" },
    labelStyle: { color: "#64748b", fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.1em" },
};

function SparkLine({ data }: { data: number[] }) {
    const points = data.map((v, i) => ({ v }));
    return (
        <ResponsiveContainer width="100%" height={40}>
            <LineChart data={points} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                <Line type="monotone" dataKey="v" stroke="#00E5FF" strokeWidth={1.5} dot={false} />
            </LineChart>
        </ResponsiveContainer>
    );
}

export default function Analytics() {
    return (
        <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Admin Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">ANALYTICS</h1>
            </motion.div>

            {/* 4 Stat cards with sparklines */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {STAT_CARDS.map(({ label, value, sparkData }, i) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="bg-cb-surface/50 border border-cb-primary/15 rounded-2xl p-5 overflow-hidden"
                    >
                        <p className="font-jetbrains text-2xl sm:text-3xl text-cb-primary font-bold mb-0.5">{value}</p>
                        <p className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold mb-2">{label}</p>
                        <SparkLine data={sparkData} />
                    </motion.div>
                ))}
            </div>

            {/* Main bar chart + donut — side by side on large screens */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Bar chart — 2/3 width */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="xl:col-span-2 bg-cb-surface/40 border border-cb-border/30 rounded-2xl p-6"
                >
                    <h2 className="font-bebas text-xl text-white tracking-widest mb-6">BIDS PER AUCTION</h2>
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={BAR_DATA} barSize={32}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11, fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: "#64748b", fontSize: 11, fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
                            <Tooltip {...tooltipStyle} cursor={{ fill: "rgba(0,229,255,0.04)" }} />
                            <Bar dataKey="bids" radius={[6, 6, 0, 0]}>
                                {BAR_DATA.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 2 ? "#00E5FF" : "rgba(0,229,255,0.35)"} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <p className="font-dm-sans text-[10px] text-cb-muted/60 text-center mt-2">Highlighted bar = highest bidded item</p>
                </motion.div>

                {/* Donut chart — 1/3 width */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="bg-cb-surface/40 border border-cb-border/30 rounded-2xl p-6"
                >
                    <h2 className="font-bebas text-xl text-white tracking-widest mb-4">BID SHARE</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={PIE_DATA}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={80}
                                dataKey="value"
                                paddingAngle={3}
                                stroke="none"
                            >
                                {PIE_DATA.map((entry, i) => (
                                    <Cell key={i} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip {...tooltipStyle} />
                        </PieChart>
                    </ResponsiveContainer>
                    {/* Custom legend */}
                    <div className="space-y-1.5 mt-2">
                        {PIE_DATA.map(({ name, value, fill }) => (
                            <div key={name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: fill }} />
                                    <span className="font-dm-sans text-[11px] text-cb-muted">{name}</span>
                                </div>
                                <span className="font-jetbrains text-[11px] text-white">{value}%</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
