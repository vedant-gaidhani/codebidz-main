"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Fingerprint, Lock, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { placeBid } from "@/lib/bidding";
import { auth } from "@/lib/firebase";
import confetti from "canvas-confetti";
import { showCustomToast } from "@/utils/toast";
import { useUserStore } from "@/lib/store";

const buttonVariants = {
    IDLE: { width: "100%", backgroundColor: "#FFFFFF", color: "#030508", x: 0 },
    LOADING: { width: "64px", backgroundColor: "#00E5FF", color: "#0A0E17", x: 0, borderRadius: "32px" },
    SUCCESS: { width: "100%", backgroundColor: "#22C55E", color: "#FFFFFF", x: 0 },
    ERROR: {
        width: "100%",
        backgroundColor: "#FF3B3B",
        color: "#FFFFFF",
        x: [-8, 8, -6, 6, 0],
        transition: { duration: 0.4 }
    }
};

interface BidModalProps {
    isOpen: boolean;
    onClose: () => void;
    auctionId: string;
    auctionTitle: string;
    currentBid: number;
}

export function BidModal({ isOpen, onClose, auctionId, auctionTitle, currentBid }: BidModalProps) {
    const [amount, setAmount] = useState<string>("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [status, setStatus] = useState<"IDLE" | "SUCCESS" | "ERROR">("IDLE");
    const [errorMsg, setErrorMsg] = useState("");

    const decreaseBalance = useUserStore((state) => state.decreaseBalance);

    const minBid = currentBid + 100; // Require at least 100 C increment

    const handeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const bidValue = parseInt(amount.replace(/,/g, ""), 10);

        if (isNaN(bidValue) || bidValue < minBid) {
            setErrorMsg(`Minimum bid is ${minBid.toLocaleString()} C`);
            setStatus("ERROR");
            return;
        }

        setIsProcessing(true);
        setStatus("IDLE");

        try {
            const user = auth.currentUser;
            if (!user) {
                setStatus("ERROR");
                setErrorMsg("You must be logged in to place a bid.");
                return;
            }

            const result = await placeBid({
                auctionId,
                userId: user.uid,
                userName: user.displayName || user.email || "Bidder",
                bidAmount: bidValue
            });

            if (result.success) {
                // High-end luxury confetti burst
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#00E5FF', '#FFFFFF', '#080B12']
                });

                // Mechanically tick down the global balance
                decreaseBalance(bidValue);

                showCustomToast({
                    message: `Bid placed! -${bidValue.toLocaleString()} C`,
                    type: "BID_PLACED"
                });

                setStatus("SUCCESS");
                setTimeout(() => {
                    onClose();
                    setStatus("IDLE");
                    setAmount("");
                }, 2000);
            } else {
                setStatus("ERROR");
                setErrorMsg(result.message || "Transaction failed");
            }
        } catch (err: any) {
            setStatus("ERROR");
            setErrorMsg(err.message || "System error during transaction");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-cb-core/80 backdrop-blur-md z-[100]"
                    />

                    {/* Modal Content */}
                    <div className="fixed inset-0 pointer-events-none z-[101] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="pointer-events-auto w-full max-w-md bg-[#0A0E17] border border-cb-border/50 rounded-3xl overflow-hidden shadow-2xl relative"
                        >
                            {/* Decorative Top Glow */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cb-primary to-transparent opacity-50" />

                            <div className="p-6 sm:p-8">
                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <h3 className="font-bebas text-3xl tracking-wide text-white">AUTHORIZE BID</h3>
                                        <p className="font-dm-sans text-cb-muted text-xs uppercase tracking-widest mt-1">
                                            {auctionTitle}
                                        </p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-cb-muted hover:text-white hover:bg-white/10 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>

                                <div className="bg-cb-surface/50 rounded-xl p-4 mb-8 flex justify-between items-center border border-white/5">
                                    <span className="font-dm-sans text-xs text-cb-muted uppercase font-bold tracking-widest">Target Asset Value</span>
                                    <span className="font-jetbrains text-lg font-bold text-cb-primary">
                                        {currentBid.toLocaleString()} C
                                    </span>
                                </div>

                                <form onSubmit={handeSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="font-dm-sans text-[10px] text-cb-muted uppercase font-bold tracking-widest ml-1">
                                            Your Bid Amount (Min. {minBid.toLocaleString()})
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={amount}
                                                onChange={(e) => {
                                                    setStatus("IDLE");
                                                    setAmount(e.target.value);
                                                }}
                                                placeholder={minBid.toString()}
                                                className="w-full bg-cb-core border border-cb-border focus:border-cb-primary/50 text-white font-jetbrains text-xl px-5 py-4 rounded-xl outline-none transition-colors"
                                                autoFocus
                                            />
                                            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-cb-primary font-jetbrains font-bold">
                                                C
                                            </div>
                                        </div>
                                        {status === "ERROR" && (
                                            <motion.p
                                                initial={{ opacity: 0, y: -5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="text-cb-danger text-xs font-dm-sans ml-1"
                                            >
                                                {errorMsg}
                                            </motion.p>
                                        )}
                                    </div>

                                    <div className="flex justify-center w-full">
                                        <motion.button
                                            type="submit"
                                            disabled={isProcessing || status === "SUCCESS"}
                                            variants={buttonVariants}
                                            initial="IDLE"
                                            animate={isProcessing ? "LOADING" : status}
                                            className="h-14 rounded-xl font-bebas text-xl tracking-widest flex items-center justify-center gap-3 hover:shadow-[0_0_30px_rgba(0,229,255,0.3)] transition-shadow disabled:cursor-not-allowed group relative overflow-hidden"
                                        >
                                            {isProcessing ? (
                                                <div className="w-6 h-6 border-2 border-[#0A0E17]/30 border-t-[#0A0E17] rounded-full animate-spin" />
                                            ) : status === "SUCCESS" ? (
                                                <CheckCircle2 size={24} />
                                            ) : (
                                                <>
                                                    <Fingerprint size={20} className="group-hover:scale-110 transition-transform" />
                                                    <span className="whitespace-nowrap">CONFIRM TRANSACTION</span>
                                                </>
                                            )}
                                        </motion.button>
                                    </div>

                                    <div className="flex items-center justify-center gap-2 text-[10px] text-cb-muted font-dm-sans uppercase tracking-widest opacity-50">
                                        <Lock size={10} />
                                        Smart Contract Secured
                                    </div>
                                </form>

                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
