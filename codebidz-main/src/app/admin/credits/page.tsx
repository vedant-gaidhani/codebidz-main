"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Coins, Plus, Minus, CheckCircle2, Loader2, Search } from "lucide-react";
import toast from "react-hot-toast";

const MOCK_USERS = [
    { id: "u1", handle: "agent_k", balance: 25000, totalBids: 47 },
    { id: "u2", handle: "cyber_phantom", balance: 18500, totalBids: 29 },
    { id: "u3", handle: "neon_bidder", balance: 9200, totalBids: 18 },
    { id: "u4", handle: "vault_raider", balance: 32000, totalBids: 63 },
    { id: "u5", handle: "shadow_bid", balance: 4500, totalBids: 11 },
    { id: "u6", handle: "iron_oracle", balance: 16700, totalBids: 34 },
];

export default function ManageCredits() {
    const [search, setSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState(MOCK_USERS);

    const filtered = users.filter(u => u.handle.toLowerCase().includes(search.toLowerCase()));
    const selected = users.find(u => u.id === selectedUser);

    const handleCredit = async (type: "add" | "deduct") => {
        if (!selected || !amount) return;
        setLoading(true);
        await new Promise(r => setTimeout(r, 1400));
        const delta = parseInt(amount) * (type === "add" ? 1 : -1);
        setUsers(prev => prev.map(u => u.id === selectedUser ? { ...u, balance: Math.max(0, u.balance + delta) } : u));
        toast.success(`${type === "add" ? "+" : "-"}${amount} credits ${type === "add" ? "added to" : "deducted from"} ${selected.handle}`);
        setAmount("");
        setLoading(false);
    };

    return (
        <div className="p-6 sm:p-8 max-w-5xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Admin Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">MANAGE CREDITS</h1>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* User list */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-3 bg-cb-surface/40 border border-cb-border/30 rounded-2xl overflow-hidden"
                >
                    <div className="px-5 py-4 border-b border-cb-border/20">
                        <div className="relative">
                            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-cb-muted" />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search users…"
                                className="w-full bg-[#0a1220] border border-cb-border/40 rounded-xl pl-9 pr-4 py-2.5 font-dm-sans text-sm text-white placeholder:text-cb-muted/50 focus:outline-none focus:border-cb-primary/50 transition-all"
                            />
                        </div>
                    </div>

                    <div className="divide-y divide-cb-border/10 max-h-[480px] overflow-y-auto">
                        {filtered.map(user => (
                            <motion.button
                                key={user.id}
                                whileHover={{ backgroundColor: "rgba(255,255,255,0.03)" }}
                                onClick={() => setSelectedUser(user.id)}
                                className={`w-full flex items-center justify-between px-5 py-4 text-left transition-colors ${selectedUser === user.id ? "bg-cb-primary/8 border-l-4 border-cb-primary" : "border-l-4 border-transparent"}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cb-primary/30 to-[#38BDF8]/20 flex items-center justify-center text-cb-primary font-bebas text-sm">
                                        {user.handle[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-dm-sans text-sm text-white font-bold">{user.handle}</p>
                                        <p className="font-dm-sans text-[11px] text-cb-muted">{user.totalBids} total bids</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-jetbrains text-sm text-cb-primary font-bold">{user.balance.toLocaleString()} C</p>
                                    <p className="font-dm-sans text-[10px] text-cb-muted">balance</p>
                                </div>
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                {/* Credit action panel */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 bg-cb-surface/40 border border-cb-border/30 rounded-2xl p-6 flex flex-col gap-5"
                >
                    <div>
                        <p className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold mb-3">Selected User</p>
                        {selected ? (
                            <div className="flex items-center gap-3 p-3 bg-cb-primary/8 border border-cb-primary/20 rounded-xl">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cb-primary to-[#38BDF8] flex items-center justify-center text-[#050A14] font-bebas text-lg">
                                    {selected.handle[0].toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-dm-sans text-sm text-white font-bold">{selected.handle}</p>
                                    <p className="font-jetbrains text-xs text-cb-primary">{selected.balance.toLocaleString()} C</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-16 border border-dashed border-cb-border/30 rounded-xl">
                                <p className="font-dm-sans text-xs text-cb-muted">Select a user from the list</p>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                            <Coins size={11} /> Credit Amount
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            placeholder="e.g. 5000"
                            className="w-full bg-[#0a1220] border border-cb-border/40 rounded-xl px-4 py-3 font-jetbrains text-sm text-white placeholder:text-cb-muted/50 focus:outline-none focus:border-cb-primary/50 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleCredit("add")}
                            disabled={!selected || !amount || loading}
                            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-green-400/15 text-green-400 border border-green-400/30 font-dm-sans text-sm font-bold hover:bg-green-400/25 transition-all disabled:opacity-40"
                        >
                            {loading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                            Add
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleCredit("deduct")}
                            disabled={!selected || !amount || loading}
                            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-cb-danger/15 text-cb-danger border border-cb-danger/30 font-dm-sans text-sm font-bold hover:bg-cb-danger/25 transition-all disabled:opacity-40"
                        >
                            {loading ? <Loader2 size={14} className="animate-spin" /> : <Minus size={14} />}
                            Deduct
                        </motion.button>
                    </div>

                    <p className="font-dm-sans text-[10px] text-cb-muted/60 text-center">
                        Credits will be applied instantly to the user's wallet
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
