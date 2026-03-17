"use client";

import { motion } from "framer-motion";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Trophy, Clock, TrendingUp, Star, Package, CheckCircle } from "lucide-react";
import { useUserStore } from "@/lib/store";
import toast from "react-hot-toast";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collectionGroup, getDocs, query, where, doc, getDoc } from "firebase/firestore";

const TABS = ["My Bids", "Won", "Watchlist"] as const;

function ProfilePageInner() {
    const [activeTab, setActiveTab] = useState<typeof TABS[number]>("My Bids");
    const [loadingCredits, setLoadingCredits] = useState(false);
    
    // Data states
    const [myBids, setMyBids] = useState<any[]>([]);
    const [wins, setWins] = useState<any[]>([]);
    const [totalBidsCount, setTotalBidsCount] = useState(0);
    const [loadingData, setLoadingData] = useState(true);

    const { displayName, email, uid, balance, increaseBalance } = useUserStore();
    const searchParams = useSearchParams();

    // Verify payment and credit tokens on successful Stripe redirect
    useEffect(() => {
        const success = searchParams.get("success");
        const sessionId = searchParams.get("session_id");

        if (success === "true" && sessionId) {
            // Remove query params from URL cleanly
            window.history.replaceState({}, document.title, "/profile");

            const verifyPayment = async () => {
                try {
                    const res = await fetch("/api/payment-success", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ sessionId })
                    });
                    const data = await res.json();
                    if (data.success) {
                        if (!data.alreadyProcessed) {
                            // Sync the new balance into the Zustand store so the navbar updates immediately
                            increaseBalance(data.credits);
                            toast.success(`🎉 ${data.credits.toLocaleString()} ₢ added to your balance!`, { duration: 5000 });
                        }
                    } else {
                        toast.error(data.error || "Failed to credit tokens. Please contact support.");
                    }
                } catch (err) {
                    console.error("Failed to verify payment:", err);
                    toast.error("Payment verification failed. Please contact support.");
                }
            };

            verifyPayment();
        }

        if (searchParams.get("canceled") === "true") {
            window.history.replaceState({}, document.title, "/profile");
            toast.error("Payment was cancelled.");
        }
    }, [searchParams]);


    useEffect(() => {
        async function fetchProfileData() {
            if (!uid) return;
            setLoadingData(true);
            try {
                // 1. Fetch all bids by this user across all auctions using a collectionGroup query
                const historyQuery = query(collectionGroup(db, "history"), where("userId", "==", uid));
                const historySnapshot = await getDocs(historyQuery);

                // Collect unique auction IDs the user has bid on
                const uniqueAuctionIds = new Set<string>();
                historySnapshot.forEach((docSnap) => {
                    // doc.ref.parent is the 'history' collection. Its parent is the auction document.
                    const auctionId = docSnap.ref.parent.parent?.id;
                    if (auctionId) uniqueAuctionIds.add(auctionId);
                });

                setTotalBidsCount(uniqueAuctionIds.size);

                // 2. Fetch the actual parent auction documents for those IDs
                const fetchedBids: any[] = [];
                const fetchedWins: any[] = [];

                // Use Promise.all to fetch all auction docs concurrently
                await Promise.all(
                    Array.from(uniqueAuctionIds).map(async (auctionId) => {
                        const auctionRef = doc(db, "auctions", auctionId);
                        const auctionSnap = await getDoc(auctionRef);
                        
                        if (auctionSnap.exists()) {
                            const data = auctionSnap.data();
                            
                            // Determine user's status on this item
                            let result = "Unknown";
                            const isHighest = data.highestBidderId === uid;
                            
                            if (data.status === "ENDED") {
                                result = isHighest ? "Won" : "Outbid";
                            } else if (data.status === "LIVE" || data.status === "UPCOMING") {
                                result = isHighest ? "Leading" : "Outbid";
                            }

                            const mappedItem = {
                                id: auctionId,
                                item: data.title,
                                bid: data.currentBid || data.startingBid || 0,
                                result,
                                imageUrl: data.imageUrl || "/images/placeholder.webp",
                                status: data.status,
                                // Format time depending on if it's ended or just last bid time
                                time: data.status === "ENDED" ? "Ended" : "Live"
                            };

                            // Add to respective arrays
                            if (result === "Won") {
                                fetchedWins.push({
                                    ...mappedItem,
                                    finalBid: mappedItem.bid,
                                    wonAt: new Date(data.endTime?.toMillis() || Date.now()).toLocaleDateString()
                                });
                            } else {
                                fetchedBids.push(mappedItem);
                            }
                        }
                    })
                );

                setMyBids(fetchedBids);
                setWins(fetchedWins);
                
            } catch (error: any) {
                console.error("Error fetching profile data:", error);
                
                // If it's a missing index error, Firebase logs the link directly to the console
                if (error.message?.includes("index")) {
                    toast.error("Database index required. Please check the console for the indexing link.", { duration: 6000 });
                } else {
                    toast.error("Failed to load profile data.");
                }
            } finally {
                setLoadingData(false);
            }
        }

        fetchProfileData();
    }, [uid]);

    const handleBuyCredits = async () => {
        if (!uid) return;
        setLoadingCredits(true);
        try {
            const res = await fetch("/api/create-checkout-session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid, amount: 1000 })
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                toast.error(data.error || "Failed to create checkout session");
            }
        } catch (error) {
            console.error(error);
            toast.error("An error occurred");
        } finally {
            setLoadingCredits(false);
        }
    };

    const resultColors: Record<string, string> = {
        "Leading": "text-cb-primary",
        "Outbid": "text-cb-danger",
        "Won": "text-[#FFD700]",
    };

    return (
        <div className="min-h-screen bg-cb-core pt-20">
            <div className="max-w-screen-lg mx-auto px-4 sm:px-6 py-10">

                {/* Back nav */}
                <Link href="/" className="inline-flex items-center gap-2 text-cb-muted hover:text-white transition-colors font-dm-sans text-sm group mb-8">
                    <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Arena
                </Link>

                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="bg-cb-surface/60 backdrop-blur-xl border border-cb-border/40 rounded-3xl overflow-hidden mb-8"
                >
                    {/* Banner */}
                    <div className="h-32 bg-gradient-to-r from-[#050A14] via-cb-primary/20 to-[#050A14] relative overflow-hidden">
                        <div className="absolute inset-0"
                            style={{
                                backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,229,255,0.1) 1px, transparent 0)`,
                                backgroundSize: "30px 30px"
                            }}
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-cb-surface/60 to-transparent" />
                    </div>

                    {/* Info row */}
                    <div className="px-6 md:px-8 pb-8 -mt-12 relative z-10 w-full">
                        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 w-full">
                            {/* Left side: Avatar + Identity + Stats */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                                {/* Avatar */}
                                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cb-primary to-[#38BDF8] flex items-center justify-center text-[#050A14] font-bebas text-4xl shadow-[0_0_20px_rgba(0,229,255,0.4)] border-4 border-cb-surface flex-shrink-0 relative">
                                    {(displayName || 'B')[0].toUpperCase()}
                                </div>

                                <div className="flex flex-col gap-3 pb-1">
                                    <div>
                                        <h1 className="font-bebas text-3xl md:text-4xl text-white tracking-widest leading-none drop-shadow-md">{displayName || 'Bidder'}</h1>
                                        <p className="font-dm-sans text-sm text-cb-muted mt-1.5">{email || 'email@codebidz.io'} <span className="hidden sm:inline">·</span><span className="block sm:inline"> Joined March 2025</span></p>
                                    </div>

                            {/* Stats pills */}
                                    <div className="flex gap-2.5 flex-wrap">
                                        {[
                                            { icon: Trophy, label: `${wins.length} Wins`, color: "text-[#FFD700]", bg: "bg-[#FFD700]/10 border-[#FFD700]/20" },
                                            { icon: TrendingUp, label: `${totalBidsCount} Bids`, color: "text-cb-primary", bg: "bg-cb-primary/10 border-cb-primary/20" },
                                            { icon: Star, label: `${(balance || 0).toLocaleString()} C`, color: "text-[#38BDF8]", bg: "bg-[#38BDF8]/10 border-[#38BDF8]/20" },
                                        ].map(({ icon: Icon, label, color, bg }) => (
                                            <div key={label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${bg} whitespace-nowrap`}>
                                                <Icon size={12} className={color} />
                                                <span className={`font-dm-sans text-xs font-bold ${color}`}>{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Right side: Actions */}
                            <div className="w-full md:w-auto mt-2 md:mt-0 md:pb-1 flex-shrink-0">
                                <button
                                    onClick={handleBuyCredits}
                                    disabled={loadingCredits}
                                    className="w-full md:w-auto px-8 py-3 bg-cb-primary text-[#050A14] font-bold font-dm-sans text-sm rounded-xl uppercase tracking-widest hover:shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap"
                                >
                                    {loadingCredits ? "Processing..." : "Buy 1,000 ₢ / $10"}
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-1 bg-white/5 border border-cb-border/30 rounded-full p-1 w-fit mb-8">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2 rounded-full font-dm-sans text-xs uppercase tracking-widest font-bold transition-all duration-300 ${activeTab === tab
                                    ? "bg-cb-primary text-[#050A14] shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                                    : "text-cb-muted hover:text-white"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                {loadingData ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cb-primary"></div>
                    </div>
                ) : (
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {activeTab === "My Bids" && (
                            <div className="space-y-3">
                                {myBids.length === 0 ? (
                                    <div className="border border-dashed border-cb-border/40 rounded-3xl p-20 text-center">
                                        <TrendingUp size={32} className="text-cb-muted/30 mx-auto mb-4" />
                                        <p className="font-dm-sans text-sm text-cb-muted/40 mt-2">No active bids found.</p>
                                    </div>
                                ) : (
                                    myBids.map((bid, i) => (
                                        <Link href={`/auction/${bid.id}`} key={i} className="bg-cb-surface/60 border border-cb-border/40 rounded-2xl p-4 flex items-center gap-4 hover:border-cb-primary/40 transition-colors cursor-pointer">
                                            <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-cb-core">
                                                <img src={bid.imageUrl} alt={bid.item} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-dm-sans text-sm text-white font-bold truncate">{bid.item}</p>
                                                <p className="font-dm-sans text-xs text-cb-muted">{bid.time}</p>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="font-jetbrains text-sm text-cb-primary font-bold">{bid.bid.toLocaleString()} C</p>
                                                <p className={`font-dm-sans text-xs font-bold ${resultColors[bid.result] || 'text-cb-muted'}`}>{bid.result}</p>
                                            </div>
                                        </Link>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === "Won" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {wins.length === 0 ? (
                                    <div className="col-span-1 md:col-span-2 border border-dashed border-cb-border/40 rounded-3xl p-20 text-center">
                                        <Trophy size={32} className="text-cb-muted/30 mx-auto mb-4" />
                                        <p className="font-dm-sans text-sm text-cb-muted/40 mt-2">You haven't won any auctions yet.</p>
                                    </div>
                                ) : (
                                    wins.map((win, i) => (
                                        <Link href={`/auction/${win.id}`} key={i} className="bg-cb-surface/60 border border-[#FFD700]/20 rounded-2xl overflow-hidden group cursor-pointer hover:border-[#FFD700]/50 transition-colors">
                                            <div className="h-44 overflow-hidden relative">
                                                <img src={win.imageUrl} alt={win.item} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-cb-core/80 to-transparent" />
                                                <div className="absolute top-3 left-3 bg-[#FFD700]/20 border border-[#FFD700]/30 rounded-full px-2.5 py-1 flex items-center gap-1.5">
                                                    <Trophy size={10} className="text-[#FFD700]" />
                                                    <span className="font-dm-sans text-[10px] text-[#FFD700] font-bold uppercase tracking-widest">Won</span>
                                                </div>
                                            </div>
                                            <div className="p-4">
                                                <p className="font-bebas text-lg text-white tracking-wider">{win.item}</p>
                                                <div className="flex items-center justify-between mt-1">
                                                    <span className="font-jetbrains text-sm text-[#FFD700] font-bold">{win.finalBid.toLocaleString()} C</span>
                                                    <span className="font-dm-sans text-xs text-cb-muted">{win.wonAt}</span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === "Watchlist" && (
                            <div className="border border-dashed border-cb-border/40 rounded-3xl p-20 text-center">
                                <Package size={32} className="text-cb-muted/30 mx-auto mb-4" />
                                <p className="font-bebas text-xl text-cb-muted/40 tracking-widest">WATCHLIST COMING SOON</p>
                                <p className="font-dm-sans text-sm text-cb-muted/30 mt-2">Ability to save items for later bidding</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-cb-core" />}>
            <ProfilePageInner />
        </Suspense>
    );
}
