"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { XCircle, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const LIVE_AUCTIONS = [
    { id: "jordan-1", title: "Air Jordan 1 OG Chicago", topBid: 2600, bids: 18, image: "https://images.stockx.com/images/Air-Jordan-1-Retro-High-OG-Chicago-2015-Product.jpg" },
    { id: "rolex", title: "Rolex Daytona 2024 Edition", topBid: 5000, bids: 29, image: "https://images.stockx.com/images/Rolex-Daytona-116500LN-White-Dial-Product.jpg" },
    { id: "gibson", title: "Gibson Les Paul 1959", topBid: 12500, bids: 12, image: "https://images.stockx.com/images/Gibson-Les-Paul-Standard-Sunburst.jpg" },
];

export default function CloseAuctions() {
    const [auctions, setAuctions] = useState(LIVE_AUCTIONS);
    const [closing, setClosing] = useState<string | null>(null);
    const [confirm, setConfirm] = useState<string | null>(null);

    const handleClose = async (id: string) => {
        setConfirm(null);
        setClosing(id);
        await new Promise(r => setTimeout(r, 2000));
        setAuctions(prev => prev.filter(a => a.id !== id));
        setClosing(null);
        toast.success("Auction closed. Winner notified.");
    };

    return (
        <div className="p-6 sm:p-8 max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Admin Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">CLOSE AUCTIONS</h1>
                <p className="font-dm-sans text-sm text-cb-muted mt-2">Force-close live auctions and declare winners immediately.</p>
            </motion.div>

            {auctions.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-24"
                >
                    <CheckCircle2 className="text-green-400 mx-auto mb-4" size={40} />
                    <p className="font-bebas text-2xl text-white tracking-widest">ALL AUCTIONS CLOSED</p>
                    <p className="font-dm-sans text-sm text-cb-muted mt-2">No active auctions remaining.</p>
                </motion.div>
            ) : (
                <div className="space-y-4">
                    <AnimatePresence>
                        {auctions.map(({ id, title, topBid, bids }) => (
                            <motion.div
                                key={id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 60, scale: 0.95 }}
                                transition={{ duration: 0.3 }}
                                className="bg-cb-surface/40 border border-cb-border/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                            >
                                {/* Live badge */}
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 bg-cb-danger/15 border border-cb-danger/30 rounded-full px-3 py-1 flex-shrink-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-cb-danger animate-pulse" />
                                        <span className="font-dm-sans text-[10px] text-cb-danger font-bold uppercase">Live</span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-dm-sans text-base text-white font-bold truncate">{title}</p>
                                        <div className="flex items-center gap-4 mt-0.5">
                                            <span className="font-jetbrains text-xs text-cb-primary">{topBid.toLocaleString()} C top bid</span>
                                            <span className="font-dm-sans text-xs text-cb-muted">{bids} bids placed</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Close action */}
                                {confirm === id ? (
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        <div className="flex items-center gap-1.5 text-[#F59E0B]">
                                            <AlertTriangle size={14} />
                                            <span className="font-dm-sans text-xs font-bold">Confirm close?</span>
                                        </div>
                                        <button
                                            onClick={() => handleClose(id)}
                                            className="px-4 py-2 rounded-xl bg-cb-danger text-white font-dm-sans text-xs font-bold hover:bg-cb-danger/80 transition-colors"
                                        >
                                            Yes, Close
                                        </button>
                                        <button
                                            onClick={() => setConfirm(null)}
                                            className="px-4 py-2 rounded-xl bg-white/5 text-white font-dm-sans text-xs font-bold hover:bg-white/10 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={() => setConfirm(id)}
                                        disabled={closing === id}
                                        className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cb-danger/15 text-cb-danger border border-cb-danger/30 font-dm-sans text-sm font-bold hover:bg-cb-danger/25 transition-all disabled:opacity-50"
                                    >
                                        {closing === id ? (
                                            <><Loader2 size={14} className="animate-spin" />Closing…</>
                                        ) : (
                                            <><XCircle size={14} />Force Close</>
                                        )}
                                    </motion.button>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
