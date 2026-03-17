"use client";

import { motion } from "framer-motion";
import { Clock, Eye } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

import { BidModal } from "@/components/BidModal";
import { NumberTicker } from "@/components/NumberTicker";
import { CountdownTimer } from "@/components/CountdownTimer";
import { useUserStore } from "@/lib/store";

interface StackCardProps {
    id: string;
    title: string;
    currentBid: number;
    highestBidder: string | null;
    imageUrl: string;
    status: "LIVE" | "UPCOMING" | "ENDED";
    endTime: number;
    index: number;
    totalCards: number;
}

export function StackCard({ id, title, currentBid, highestBidder, imageUrl, status, endTime, index, totalCards }: StackCardProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const triggerCelebration = useUserStore((state) => state.triggerCelebration);

    // Map firestore generic titles to premium local assets
    const assetMap: Record<string, string> = {
        "Jordan": "/images/jordan.webp",
        "Rolex": "/images/rolex.webp",
        "MacBook": "/images/macbook.webp",
        "Diamond": "/images/ring.webp",
        "Gibson": "/images/guitar.webp",
        "PS5": "/images/ps5.webp",
        "Aeron": "/images/ps5.webp",
        "Eames": "/images/Lv-bag.webp",
        "Bag": "/images/Lv-bag.webp",
    };

    const getLocalImage = () => {
        for (const [key, val] of Object.entries(assetMap)) {
            if (title.includes(key)) return val;
        }
        return imageUrl;
    };

    const finalImage = getLocalImage();

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 + (index * 0.08), ease: "easeOut" }}
            className="group relative flex flex-col bg-[#0D1526] border border-[#1E3A5F]/60 rounded-2xl overflow-hidden hover:border-cb-primary/30 hover:shadow-[0_0_40px_rgba(0,229,255,0.08)] transition-all duration-500"
        >
            {/* Image */}
            <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#080B12]">
                {finalImage && (
                    <img
                        src={finalImage}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                )}
                {/* Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1526]/90 via-transparent to-transparent" />

                {/* Status badge */}
                <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md border ${status === "LIVE"
                    ? "bg-cb-danger/20 border-cb-danger/30 text-cb-danger"
                    : status === "UPCOMING"
                        ? "bg-[#38BDF8]/20 border-[#38BDF8]/30 text-[#38BDF8]"
                        : "bg-white/5 border-white/10 text-white/40"
                    }`}>
                    {status === "LIVE" && <span className="w-1.5 h-1.5 rounded-full bg-cb-danger animate-pulse shadow-[0_0_6px_rgba(255,59,59,0.8)]" />}
                    <span className="font-dm-sans text-[10px] font-bold uppercase tracking-widest">{status}</span>
                </div>

                {/* View detail link */}
                <Link
                    href={`/auction/${id}`}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white/60 hover:text-white hover:bg-black/60 transition-all opacity-0 group-hover:opacity-100"
                >
                    <Eye size={13} />
                </Link>
            </div>

            {/* Card body */}
            <div className="flex flex-col flex-1 p-5">
                <h3 className="font-dm-sans text-base font-bold text-white mb-1 leading-snug truncate">{title}</h3>
                {highestBidder && (
                    <span className="font-jetbrains text-[10px] text-cb-primary mb-3 flex items-center gap-1.5">
                        <span className="w-1 h-1 bg-cb-primary rounded-full animate-pulse shadow-[0_0_6px_#00E5FF]" />
                        {highestBidder}
                    </span>
                )}

                {/* Bid & Timer row */}
                <div className="mt-auto pt-4 border-t border-white/5">
                    <div className="flex items-end justify-between mb-4">
                        <div>
                            <span className="font-dm-sans text-[9px] text-cb-muted uppercase tracking-widest font-bold block mb-0.5">Current Bid</span>
                            <span className="font-jetbrains text-xl font-bold text-cb-primary">
                                <NumberTicker value={currentBid} suffix=" C" />
                            </span>
                        </div>
                        <div className="text-right">
                            <span className="font-dm-sans text-[9px] text-cb-muted uppercase tracking-widest font-bold flex items-center justify-end gap-1 mb-0.5">
                                <Clock size={9} /> Time Left
                            </span>
                            <CountdownTimer endTime={endTime} status={status} />
                        </div>
                    </div>

                    {/* CTA */}
                    {status === "ENDED" ? (
                        <button
                            onClick={() => triggerCelebration({ itemName: title, imageUrl: finalImage, winningBid: currentBid })}
                            className="w-full py-3 rounded-xl font-bebas text-base tracking-widest bg-[#FFD700] text-[#050A14] hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,215,0,0.4)] transition-all duration-300"
                        >
                            CLAIM WIN
                        </button>
                    ) : (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="w-full py-3 rounded-xl font-bebas text-base tracking-widest border border-cb-primary/30 text-white hover:bg-cb-primary hover:text-[#050A14] hover:border-cb-primary hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all duration-300"
                        >
                            PLACE BID
                        </button>
                    )}
                </div>
            </div>

            <BidModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                auctionId={id}
                auctionTitle={title}
                currentBid={currentBid}
            />
        </motion.div>
    );
}
