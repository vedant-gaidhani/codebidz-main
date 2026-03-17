"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Flame } from "lucide-react";

import { StackCard } from "@/components/StackCard";
import { HowItWorks } from "@/components/HowItWorks";
import { StatsBar } from "@/components/StatsBar";
import { Footer } from "@/components/Footer";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { calculateAuctionStatus, type AuctionStatus } from "@/lib/auctionStatus";

const HammerHero = dynamic(() => import("@/components/HammerHero").then(m => m.HammerHero), { ssr: false });

interface AuctionCardData {
    id: string;
    title: string;
    currentBid: number;
    highestBidder: string | null;
    imageUrl: string;
    status: AuctionStatus;
    endTime: number;
    category: string;
}

const CATEGORIES = ["All", "Sneakers", "Watches", "Electronics", "Jewelry", "Collectibles"];
const STATUS_FILTERS = [
    { label: "All Items", value: "ALL" },
    { label: "Live", value: "LIVE" },
    { label: "Ended", value: "ENDED" },
];

export default function Home() {
    const [activeCategory, setActiveCategory] = useState("All");
    const [activeStatus, setActiveStatus] = useState("ALL");
    const [auctions, setAuctions] = useState<AuctionCardData[]>([]);

    useEffect(() => {
        const q = query(collection(db, "auctions"), orderBy("endTime", "asc"));
        const unsub = onSnapshot(q, (snap) => {
            const mapped: AuctionCardData[] = snap.docs.map((d) => {
                const data = d.data() as any;
                const ts = data.endTime;
                const endTimeMs =
                    typeof ts?.toMillis === "function"
                        ? ts.toMillis()
                        : typeof ts === "number"
                        ? ts
                        : Date.now() + 1000 * 60 * 30;
                
                // Calculate actual status based on endTime, not database status
                const actualStatus = calculateAuctionStatus(endTimeMs);
                
                return {
                    id: d.id,
                    title: data.title ?? d.id,
                    currentBid: data.currentBid ?? data.startingBid ?? 0,
                    highestBidder: data.highestBidder ?? null,
                    imageUrl: data.imageUrl ?? "",
                    status: actualStatus,
                    endTime: endTimeMs,
                    category: data.category ?? "Collectibles",
                };
            });
            setAuctions(mapped);
        });
        return () => unsub();
    }, []);

    const filtered = auctions.filter(a => {
        // Always hide ENDED auctions from main carousel
        if (a.status === "ENDED" && activeStatus === "ALL") {
            return false;
        }
        
        const matchCat = activeCategory === "All" || a.category === activeCategory;
        const matchStatus = activeStatus === "ALL" || a.status === activeStatus;
        return matchCat && matchStatus;
    });

    return (
        <main className="bg-cb-core min-h-screen overflow-x-hidden">
            {/* ── HERO ── full viewport, HammerHero is absolute inset-0 background ── */}
            <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden">
                {/* 3D hammer — absolute fills this section */}
                <HammerHero />

                {/* Dark gradient overlay so text is readable */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#050A14]/30 via-transparent to-[#050A14] pointer-events-none z-[1]" />

                {/* Hero content */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-[2] text-center px-6 max-w-3xl mx-auto"
                >
                    <span className="inline-block font-dm-sans text-[11px] text-cb-primary uppercase tracking-[0.3em] font-bold mb-5 bg-cb-primary/10 border border-cb-primary/25 rounded-full px-4 py-1.5">
                        High-Stakes Auction Arena
                    </span>
                    <h1 className="font-bebas text-6xl sm:text-8xl lg:text-9xl text-white tracking-widest leading-none mb-6 drop-shadow-[0_0_40px_rgba(0,229,255,0.1)]">
                        BID BOLD.<br />
                        <span className="text-cb-primary drop-shadow-[0_0_30px_rgba(0,229,255,0.4)]">WIN LEGENDARY.</span>
                    </h1>
                    <p className="font-dm-sans text-base sm:text-lg text-cb-muted max-w-lg mx-auto mb-10">
                        Real-money feel auctions. Elite items. Only the sharpest bidders win.
                    </p>
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        <a
                            href="#auctions"
                            className="inline-flex items-center gap-2 bg-cb-primary text-[#050A14] font-bebas text-xl tracking-widest px-8 py-4 rounded-2xl hover:shadow-[0_0_30px_rgba(0,229,255,0.4)] transition-all duration-300 hover:scale-105"
                        >
                            ENTER THE ARENA →
                        </a>
                        <a
                            href="#how-it-works"
                            className="inline-flex items-center gap-2 bg-white/5 text-white border border-white/15 font-bebas text-xl tracking-widest px-8 py-4 rounded-2xl hover:bg-white/10 transition-all duration-300"
                        >
                            HOW IT WORKS
                        </a>
                    </div>
                </motion.div>

                {/* Scroll indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-[2]"
                >
                    <span className="font-dm-sans text-[10px] text-cb-muted/50 uppercase tracking-widest">Scroll</span>
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="w-px h-8 bg-gradient-to-b from-cb-primary/50 to-transparent"
                    />
                </motion.div>
            </section>

            {/* ── LIVE AUCTIONS GRID ── */}
            <section id="auctions" className="py-16 px-4 sm:px-6">
                <div className="max-w-screen-xl mx-auto">

                    {/* Section header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex items-end justify-between mb-8 gap-4 flex-wrap"
                    >
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <motion.div
                                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                    className="w-2 h-2 rounded-full bg-cb-danger shadow-[0_0_8px_rgba(255,59,59,0.8)]"
                                />
                                <span className="font-dm-sans text-[11px] text-cb-danger uppercase tracking-[0.25em] font-bold">Live Now</span>
                            </div>
                            <h2 className="font-bebas text-4xl sm:text-6xl text-white tracking-widest leading-none">
                                LIVE AUCTIONS
                            </h2>
                        </div>
                        <p className="font-dm-sans text-sm text-cb-muted max-w-xs text-right">
                            Real-time bidding. Every second counts.
                        </p>
                    </motion.div>

                    {/* Status filter row */}
                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                        {STATUS_FILTERS.map(({ label, value }) => {
                            const isActive = activeStatus === value;
                            const isLive = value === "LIVE";
                            return (
                                <motion.button
                                    key={value}
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => setActiveStatus(value)}
                                    className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full font-dm-sans text-xs font-bold uppercase tracking-widest transition-all duration-200 ${isActive
                                        ? isLive
                                            ? "bg-cb-danger/20 border border-cb-danger/60 text-cb-danger shadow-[0_0_12px_rgba(255,59,59,0.2)]"
                                            : "bg-cb-primary/15 border border-cb-primary/50 text-cb-primary"
                                        : "bg-white/5 border border-white/10 text-cb-muted hover:text-white hover:border-white/25"
                                        }`}
                                >
                                    {isLive && isActive && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-cb-danger animate-pulse" />
                                    )}
                                    {isLive && <Flame size={11} />}
                                    {label}
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Category filter row */}
                    <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide flex-wrap">
                        {CATEGORIES.map(cat => (
                            <motion.button
                                key={cat}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setActiveCategory(cat)}
                                className={`flex-shrink-0 px-4 py-1.5 rounded-full font-dm-sans text-xs font-bold uppercase tracking-widest transition-all duration-200 ${activeCategory === cat
                                    ? "bg-cb-primary text-[#050A14] shadow-[0_0_14px_rgba(0,229,255,0.35)]"
                                    : "bg-white/5 border border-white/10 text-cb-muted hover:text-white hover:border-white/25"
                                    }`}
                            >
                                {cat}
                            </motion.button>
                        ))}
                    </div>

                    {/* Auction grid — 2 columns */}
                    <AnimatePresence mode="popLayout">
                        {filtered.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="col-span-2 text-center py-24"
                            >
                                <p className="font-bebas text-3xl text-cb-muted tracking-widest">NO AUCTIONS FOUND</p>
                                <p className="font-dm-sans text-sm text-cb-muted/60 mt-2">Try a different filter or category.</p>
                            </motion.div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {filtered.map((auction, i) => (
                                    <motion.div
                                        key={auction.id}
                                        layout
                                        initial={{ opacity: 0, y: 30, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                                    >
                                        <StackCard
                                            id={auction.id}
                                            title={auction.title}
                                            currentBid={auction.currentBid}
                                            highestBidder={auction.highestBidder}
                                            imageUrl={auction.imageUrl}
                                            status={auction.status}
                                            endTime={auction.endTime}
                                            index={i}
                                            totalCards={filtered.length}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </section>

            {/* ── STATS BAR ── */}
            <StatsBar />

            {/* ── HOW IT WORKS ── */}
            <HowItWorks />

            {/* ── FOOTER ── */}
            <Footer />
        </main>
    );
}
