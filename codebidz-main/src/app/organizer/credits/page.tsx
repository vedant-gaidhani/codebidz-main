"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Coins, TrendingUp, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { collection, query, where, onSnapshot, orderBy, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

interface Earning {
    id: string;
    auctionTitle: string;
    amount: number;
    date: string;
    status: "completed" | "pending";
    timestamp: number;
}

export default function OrganizerCredits() {
    const { uid } = useUserStore();
    const [earnings, setEarnings] = useState<Earning[]>([]);
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [loading, setLoading] = useState(true);

    const [stripeConnected, setStripeConnected] = useState(false);

    useEffect(() => {
        if (!uid) return;

        // Check if user has Stripe connected
        const checkStripe = async () => {
            const docRef = doc(db, "users", uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists() && docSnap.data().stripeAccountId) {
                setStripeConnected(true);
            }
        };
        checkStripe();

        const q = query(
            collection(db, "auctions"),
            where("createdBy", "==", uid)
        );

        const unsub = onSnapshot(q, (snap) => {
            const data: Earning[] = snap.docs.map(doc => {
                const docData = doc.data();
                return {
                    id: doc.id,
                    auctionTitle: docData.title,
                    amount: docData.currentBid || docData.startingBid || 0,
                    status: (docData.status === "ENDED" ? "completed" : "pending") as "completed" | "pending",
                    date: docData.createdAt ? new Date(docData.createdAt.toMillis()).toLocaleDateString() : "Just now",
                    timestamp: docData.createdAt?.toMillis() || Date.now()
                };
            }).sort((a, b) => b.timestamp - a.timestamp);
            
            const meaningfulEarnings = data.filter(d => d.amount > 0 && d.status !== "pending"); 
            setEarnings(data);
            setLoading(false);
        });

        return () => unsub();
    }, [uid]);

    const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
    const completedEarnings = earnings
        .filter(e => e.status === "completed")
        .reduce((sum, e) => sum + e.amount, 0);

    const handleConnectStripe = async () => {
        setIsWithdrawing(true);
        try {
            const res = await fetch("/api/create-connect-account", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid })
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                toast.error(data.error || "Failed to create Connect account");
            }
        } catch (error) {
            console.error(error);
            toast.error("An error occurred connecting to Stripe");
        } finally {
            setIsWithdrawing(false);
        }
    };

    const handleWithdraw = async () => {
        setIsWithdrawing(true);
        try {
            const res = await fetch("/api/create-payout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid, creditsToWithdraw: completedEarnings })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Withdrawal initiated! Credits are transferring to your bank.");
                // User balance in DB is decremented, which they can see on refresh/sync.
            } else {
                toast.error(data.error || "Failed to process withdrawal");
            }
        } catch (error) {
            toast.error("Failed to process withdrawal");
        } finally {
            setIsWithdrawing(false);
        }
    };

    return (
        <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Organizer Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">EARNINGS & CREDITS</h1>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6"
                >
                    <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-2">Total Earnings</p>
                    <p className="font-jetbrains text-3xl font-bold text-cb-primary mb-2">₢{totalEarnings.toLocaleString()}</p>
                    <div className="flex items-center text-green-400 text-sm">
                        <TrendingUp size={16} className="mr-1" />
                        All-time earnings
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6"
                >
                    <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-2">Available</p>
                    <p className="font-jetbrains text-3xl font-bold text-[#FFD700] mb-2">₢{completedEarnings.toLocaleString()}</p>
                    <div className="flex items-center text-[#FFD700] text-sm">
                        <Coins size={16} className="mr-1" />
                        Ready to withdraw
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6"
                >
                    <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-2">Pending</p>
                    <p className="font-jetbrains text-3xl font-bold text-[#38BDF8] mb-2">₢{(totalEarnings - completedEarnings).toLocaleString()}</p>
                    <div className="flex items-center text-[#38BDF8] text-sm">
                        <AlertCircle size={16} className="mr-1" />
                        Processing...
                    </div>
                </motion.div>
            </div>

            {/* Connect / Withdraw Button */}
            {!stripeConnected ? (
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleConnectStripe}
                    disabled={isWithdrawing}
                    className="w-full bg-[#635BFF] text-white font-bold py-4 rounded-lg hover:bg-[#635BFF]/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                    {isWithdrawing ? (
                        <><Loader2 size={20} className="animate-spin" /> Preparing...</>
                    ) : (
                        <>Connect Stripe to Withdraw Earnings</>
                    )}
                </motion.button>
            ) : (
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleWithdraw}
                    disabled={isWithdrawing || completedEarnings === 0}
                    className="w-full bg-cb-primary text-cb-core font-bold py-4 rounded-lg hover:bg-cb-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                    {isWithdrawing ? (
                        <><Loader2 size={20} className="animate-spin" /> Processing...</>
                    ) : (
                        <><Coins size={20} /> Withdraw ₢{completedEarnings.toLocaleString()}</>
                    )}
                </motion.button>
            )}

            {/* Earnings History */}
            <div className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6">
                <h2 className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-4">Recent Earnings</h2>
                
                <div className="space-y-3">
                    {earnings.map((earning, i) => (
                        <motion.div
                            key={earning.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="flex items-center justify-between p-4 bg-cb-core/30 border border-cb-border/20 rounded-lg hover:border-cb-primary/30 transition-all"
                        >
                            <div>
                                <p className="text-white font-dm-sans font-bold">{earning.auctionTitle}</p>
                                <p className="text-cb-muted text-sm">{earning.date}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <p className="font-jetbrains text-lg font-bold text-[#FFD700]">+₢{earning.amount}</p>
                                {earning.status === "completed" ? (
                                    <CheckCircle2 size={20} className="text-green-400" />
                                ) : (
                                    <div className="animate-spin"><Loader2 size={20} className="text-[#38BDF8]" /></div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
