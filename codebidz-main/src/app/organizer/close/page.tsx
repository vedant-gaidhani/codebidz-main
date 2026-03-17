"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { XCircle, AlertTriangle, CheckCircle2, Loader2, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

interface Auction {
    id: string;
    title: string;
    currentBid: number;
    bidsCount: number;
    image?: string;
}

export default function OrganizerCloseAuctions() {
    const { uid } = useUserStore();
    const [auctions, setAuctions] = useState<Auction[]>([]);
    const [closing, setClosing] = useState<string | null>(null);
    const [confirm, setConfirm] = useState<string | null>(null);

    useEffect(() => {
        if (!uid) return;

        const q = query(
            collection(db, "auctions"),
            where("createdBy", "==", uid)
        );

        const unsub = onSnapshot(q, (snap) => {
            const data: Auction[] = snap.docs
                .map(doc => {
                    const docData = doc.data();
                    return {
                        id: doc.id,
                        title: docData.title || "Untitled",
                        currentBid: docData.currentBid || docData.startingBid || 0,
                        bidsCount: docData.bidsCount || 0,
                        image: docData.imageUrl || null,
                        status: docData.status
                    };
                })
                .filter(item => item.status !== "ENDED");
            setAuctions(data);
        });

        return () => unsub();
    }, [uid]);

    const handleClose = async (id: string) => {
        setConfirm(null);
        setClosing(id);

        try {
            const auctionRef = doc(db, "auctions", id);
            await updateDoc(auctionRef, {
                status: "ENDED"
            });
            toast.success("Auction ended successfully!");
        } catch (error) {
            console.error(error);
            toast.error("Failed to close auction");
        } finally {
            setClosing(null);
        }
    };

    return (
        <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Organizer Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">CLOSE AUCTIONS</h1>
                <p className="text-cb-muted text-sm mt-2">End your live auctions and declare winners</p>
            </motion.div>

            {/* Active Auctions */}
            <AnimatePresence>
                {auctions.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {auctions.map((auction) => (
                            <motion.div
                                key={auction.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6 hover:border-cb-primary/30 transition-all"
                            >
                                <div className="flex items-start justify-between mb-4 gap-4">
                                    <div className="flex-1">
                                        <h3 className="font-dm-sans font-bold text-white text-lg leading-tight mb-2">{auction.title}</h3>
                                        <p className="text-cb-muted text-sm">{auction.bidsCount} bids • Top: <span className="text-cb-primary font-bold">₢{auction.currentBid.toLocaleString()}</span></p>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center">
                                            {auction.image ? (
                                                <img src={auction.image} alt={auction.title} className="w-full h-full object-cover" />
                                            ) : (
                                                <ImageIcon size={24} className="text-cb-muted/50" />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Confirmation Dialog */}
                                {confirm === auction.id ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="mt-4 p-4 bg-cb-danger/10 border border-cb-danger/30 rounded-xl"
                                    >
                                        <div className="flex items-start gap-3 mb-4">
                                            <AlertTriangle size={20} className="text-cb-danger flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold text-white">Are you sure?</p>
                                                <p className="text-cb-muted text-sm mt-1">This will end the auction and permanently seal the final bid. This action cannot be undone.</p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => handleClose(auction.id)}
                                                disabled={closing === auction.id}
                                                className="flex-1 bg-cb-danger text-white font-bold py-2 rounded-lg hover:bg-cb-danger/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                            >
                                                {closing === auction.id ? (
                                                    <><Loader2 size={16} className="animate-spin" /> Closing...</>
                                                ) : (
                                                    <><XCircle size={16} /> Confirm</>
                                                )}
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => setConfirm(null)}
                                                className="flex-1 bg-cb-surface/30 border border-cb-border/30 text-white font-bold py-2 rounded-lg hover:bg-white/10 transition-all"
                                            >
                                                Cancel
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setConfirm(auction.id)}
                                        className="w-full bg-cb-danger/10 border border-cb-danger/30 text-cb-danger font-bold py-2.5 rounded-xl hover:bg-cb-danger/20 transition-all flex items-center justify-center gap-2 mt-4"
                                    >
                                        <XCircle size={16} /> Close Auction
                                    </motion.button>
                                )}
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20 bg-cb-surface/10 border border-cb-border/20 rounded-2xl"
                    >
                        <CheckCircle2 size={48} className="mx-auto mb-4 text-green-400 opacity-60" />
                        <p className="text-cb-muted text-lg font-dm-sans">No active auctions to close</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
