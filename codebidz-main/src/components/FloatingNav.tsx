"use client";

import { motion, AnimatePresence } from "framer-motion";
import { User, Wallet, Loader2 } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { NumberTicker } from "@/components/NumberTicker";
import toast from "react-hot-toast";

import { useUserStore } from "@/lib/store";
import { auth, db } from "@/lib/firebase";
import { doc, updateDoc, increment } from "firebase/firestore";

export function FloatingNav() {
    const balance = useUserStore((state) => state.balance);
    const increaseBalance = useUserStore((state) => state.increaseBalance);
    const prevBalanceRef = useRef(balance);
    const [deltas, setDeltas] = useState<{ id: number; amount: number }[]>([]);
    const [addOpen, setAddOpen] = useState(false);
    const [amount, setAmount] = useState("");
    const [loadingStripe, setLoadingStripe] = useState(false);

    useEffect(() => {
        if (balance !== prevBalanceRef.current) {
            const difference = balance - prevBalanceRef.current;
            const newDelta = { id: Date.now(), amount: difference };
            setDeltas((prev) => [...prev, newDelta]);

            // Remove flash after animation completes
            setTimeout(() => {
                setDeltas((prev) => prev.filter((d) => d.id !== newDelta.id));
            }, 1000);

            prevBalanceRef.current = balance;
        }
    }, [balance]);

    // A subtle floating entrance animation
    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
        >
            <div className="bg-cb-surface/80 backdrop-blur-xl border border-cb-border/50 shadow-2xl shadow-cb-primary/10 rounded-full px-6 py-3 flex items-center gap-6">

                {/* User Stats / Balance */}
                <div className="flex items-center gap-3 relative">
                    <div className="w-8 h-8 rounded-full bg-cb-primary/10 flex items-center justify-center border border-cb-primary/30">
                        <User size={14} className="text-cb-primary" />
                    </div>
                    <div className="flex flex-col relative">
                        <span className="text-[10px] text-cb-muted font-dm-sans uppercase tracking-widest font-bold">Balance</span>
                        <span className="text-sm text-white font-jetbrains relative">
                            <NumberTicker value={balance} suffix=" C" />

                            {/* Delta Flash Action */}
                            <AnimatePresence>
                                {deltas.map((delta) => (
                                    <motion.div
                                        key={delta.id}
                                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, y: -25, scale: 1.2 }}
                                        exit={{ opacity: 0, y: -40, scale: 1 }}
                                        transition={{ duration: 0.8, ease: "easeOut" }}
                                        className={`absolute right-0 bottom-full mb-1 font-jetbrains text-sm font-bold pointer-events-none drop-shadow-md whitespace-nowrap ${delta.amount < 0 ? "text-cb-danger" : "text-cb-primary"
                                            }`}
                                    >
                                        {delta.amount > 0 ? "+" : ""}{delta.amount.toLocaleString()}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                        </span>
                    </div>
                </div>

                {/* Separator */}
                <div className="w-px h-8 bg-cb-border" />

                {/* Action icons */}
                <div className="flex items-center gap-4">
                    <button
                        className="relative text-cb-muted hover:text-white transition-colors group"
                        onClick={() => setAddOpen(true)}
                    >
                        <Wallet size={18} />
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-cb-primary rounded-full animate-pulse" />
                    </button>
                </div>

            </div>

            {/* Add credits modal (Stripe-ready placeholder) */}
            <AnimatePresence>
                {addOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 10, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.95, y: 10, opacity: 0 }}
                            className="w-full max-w-sm bg-[#0D1526] border border-cb-border/40 rounded-2xl p-6"
                        >
                            <p className="text-[10px] text-cb-muted uppercase tracking-widest font-bold mb-2">
                                Add Credits (Stripe-ready)
                            </p>
                            <input
                                type="number"
                                min={1}
                                className="w-full bg-[#0a1220] border border-cb-border/40 rounded-xl px-3 py-2 text-sm text-white mb-4"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Amount in credits"
                            />
                            <button
                                disabled={loadingStripe || !amount}
                                onClick={async () => {
                                    const val = Number(amount);
                                    if (!val || val <= 0) return;
                                    const user = auth.currentUser;
                                    if (!user) {
                                        toast.error("You must be logged in to purchase credits.");
                                        return;
                                    }

                                    setLoadingStripe(true);
                                    try {
                                        const res = await fetch("/api/create-checkout-session", {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ uid: user.uid, amount: val })
                                        });
                                        const data = await res.json();
                                        if (data.url) {
                                            window.location.href = data.url;
                                        } else {
                                            toast.error(data.error || "Failed to create checkout session");
                                            setLoadingStripe(false);
                                        }
                                    } catch (error) {
                                        console.error(error);
                                        toast.error("An error occurred connecting to Stripe.");
                                        setLoadingStripe(false);
                                    }
                                }}
                                className="w-full bg-cb-primary hover:bg-cyan-400 text-[#050A14] py-3 flex items-center justify-center rounded-xl text-xs font-bold uppercase tracking-widest disabled:opacity-50 transition-colors"
                            >
                                {loadingStripe ? <Loader2 size={16} className="animate-spin" /> : "Purchase Credits"}
                            </button>
                            <button
                                onClick={() => setAddOpen(false)}
                                className="w-full mt-2 bg-white/5 text-cb-muted py-2 rounded-xl text-xs font-bold uppercase tracking-widest"
                            >
                                Cancel
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
