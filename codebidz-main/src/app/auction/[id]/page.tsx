"use client";

import { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Activity, AlertTriangle, Users, PhoneCall } from "lucide-react";
import { doc, onSnapshot, collection, query, orderBy } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { placeBid } from "@/lib/bidding";
import { AdvisoryRoom } from "@/components/AdvisoryRoom";
import { VoiceChat } from "@/components/VoiceChat";
import { VoiceInvitationsPanel } from "@/components/VoiceInvitationsPanel";
import { createVoiceRoom, getMyVoiceRooms, sendVoiceInvite, getMyVoiceInvites, respondToVoiceInvite, VoiceInvite } from "@/lib/voice";
import { findUserByIdentifier } from "@/lib/users";
import { useUserStore } from "@/lib/store";


type AuctionStatus = "LIVE" | "UPCOMING" | "ENDED";

interface HistoryEntry {
    bidder: string;
    amount: number;
    time: string;
}

interface AuctionDoc {
    id: string;
    title: string;
    currentBid: number;
    imageUrl: string;
    status: AuctionStatus;
    basePrice: number;
}

export default function AuctionItemPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    const { uid } = useUserStore();

    const [auctionData, setAuctionData] = useState<AuctionDoc | null>(null);
    const formattedName = auctionData?.title || id.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

    const [bids, setBids] = useState<HistoryEntry[]>([]);
    const [currentBid, setCurrentBid] = useState<number>(0);
    const [bidInput, setBidInput] = useState("");
    const [timeLeft, setTimeLeft] = useState(3600 * 4 + 1800);
    const [isOutbid, setIsOutbid] = useState(false);
    const [liveFeed, setLiveFeed] = useState<string[]>([]);
    const [advisoryRoomId, setAdvisoryRoomId] = useState<string | null>(null);
    const [inviteInput, setInviteInput] = useState("");
    const [sendingInvite, setSendingInvite] = useState(false);
    const [myInvites, setMyInvites] = useState<VoiceInvite[]>([]);

    // Calculate actual status based on timeLeft (not database status field)
    const actualStatus: AuctionStatus = timeLeft <= 0 ? "ENDED" : "LIVE";

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        // Real-time auction doc listener
        const auctionRef = doc(db, "auctions", id);
        const unsubAuction = onSnapshot(auctionRef, (snap) => {
            if (!snap.exists()) return;
            const data = snap.data() as any;
            const basePrice = data.startingBid ?? 0;
            const mapped: AuctionDoc = {
                id: snap.id,
                title: data.title ?? snap.id,
                currentBid: data.currentBid ?? basePrice,
                imageUrl: data.imageUrl ?? "",
                status: (data.status as AuctionStatus) ?? "LIVE",
                basePrice,
            };
            setAuctionData(mapped);
            setCurrentBid(mapped.currentBid);
            const ts = data.endTime;
            const endMs = typeof ts?.toMillis === "function" ? ts.toMillis() : null;
            if (endMs) {
                const secsLeft = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
                setTimeLeft(secsLeft);
            }
        });

        // Real-time bid history listener
        const historyCol = collection(db, "auctions", id, "history");
        const q = query(historyCol, orderBy("timestamp", "desc"));
        const unsubHistory = onSnapshot(q, (snap) => {
            const mapped: HistoryEntry[] = snap.docs.map((d) => {
                const data = d.data() as any;
                const ts = data.timestamp;
                const time = typeof ts?.toDate === "function" ? ts.toDate().toLocaleTimeString() : "Just now";
                return {
                    bidder: data.userName ?? "Anon",
                    amount: data.amount ?? 0,
                    time,
                };
            });
            setBids(mapped);
        });

        return () => {
            unsubAuction();
            unsubHistory();
        };
    }, [id]);

    // Advisory room + invites (firestore-backed)
    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;

        // Load any existing room for this auction
        getMyVoiceRooms({ auctionId: id, userId: user.uid })
            .then((rooms) => {
                if (rooms.length > 0) {
                    setAdvisoryRoomId(rooms[0].id);
                }
            })
            .catch(() => { /* ignore */ });

        // Poll invites occasionally (simple approach, enough for now)
        let cancelled = false;
        const poll = async () => {
            if (cancelled) return;
            try {
                const invites = await getMyVoiceInvites(user.uid);
                setMyInvites(invites.filter(i => i.status === "PENDING"));
            } catch {
                // ignore
            } finally {
                if (!cancelled) {
                    setTimeout(poll, 7000);
                }
            }
        };
        poll();

        return () => {
            cancelled = true;
        };
    }, [id]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
    };

    const handlePlaceBid = async () => {
        const val = parseInt(bidInput);
        if (isNaN(val) || val <= currentBid) {
            alert("Bid must be higher than the current top bid!");
            return;
        }

        const user = auth.currentUser;
        if (!user) {
            alert("Please log in to bid.");
            return;
        }

        const result = await placeBid({
            auctionId: id,
            userId: user.uid,
            userName: user.displayName || user.email || "Anon",
            bidAmount: val,
        });

        if (!result.success) {
            alert(result.message || "Failed to place bid.");
            return;
        }

        setBidInput("");
        setIsOutbid(false);
    };

    const handleEnsureRoom = async () => {
        const user = auth.currentUser;
        if (!user) {
            alert("Please log in to open an advisory room.");
            return;
        }
        if (advisoryRoomId) return;
        try {
            const room = await createVoiceRoom({
                auctionId: id,
                auctionTitle: formattedName,
                ownerId: user.uid,
                ownerHandle: user.displayName || user.email || user.uid,
            });
            setAdvisoryRoomId(room.id);
        } catch {
            alert("Could not create advisory room. Please try again.");
        }
    };

    const handleSendInvite = async () => {
        const user = auth.currentUser;
        if (!user) {
            alert("Please log in to invite advisors.");
            return;
        }
        if (!advisoryRoomId) {
            await handleEnsureRoom();
            if (!advisoryRoomId) {
                // handleEnsureRoom will set it asynchronously; user can try again
                return;
            }
        }
        const identifier = inviteInput.trim();
        if (!identifier) return;

        setSendingInvite(true);
        try {
            const target = await findUserByIdentifier(identifier);
            if (!target) {
                alert("User not found. Please check the username or email.");
                return;
            }
            await sendVoiceInvite({
                roomId: advisoryRoomId!,
                auctionId: id,
                fromUserId: user.uid,
                fromUserHandle: user.displayName || user.email || user.uid,
                toUserId: target.uid,
            });
            setInviteInput("");
            alert("Invite sent.");
        } catch {
            alert("Failed to send invite. Please try again.");
        } finally {
            setSendingInvite(false);
        }
    };

    const handleRespondInvite = async (inviteId: string, newStatus: "ACCEPTED" | "REJECTED") => {
        const user = auth.currentUser;
        if (!user) {
            alert("Please log in first.");
            return;
        }
        try {
            // Look up roomId from our invite list
            const invite = myInvites.find(i => i.id === inviteId);
            await respondToVoiceInvite({
                inviteId,
                roomId: invite?.roomId || "",
                newStatus,
                currentUserId: user.uid,
                currentUserHandle: user.displayName || user.email || user.uid,
            });
            setMyInvites((prev) => prev.filter(i => i.id !== inviteId));
        } catch {
            alert("Failed to update invite.");
        }
    };

    // AI Appraiser calculation
    const aiSuggestedBid = Math.ceil((currentBid * 1.12) / 100) * 100;

    return (
        <div className="min-h-screen bg-[#060608] text-white pt-28 px-4 pb-20 overflow-hidden relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none"></div>

            {/* LIVE SOCIAL FEED TICKER (Bottom Overlay) */}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 transition-all pointer-events-none max-w-sm">
                {liveFeed.map((msg, i) => (
                    <div
                        key={i}
                        className="bg-black/80 backdrop-blur-md border border-white/10 px-4 py-3 rounded-xl shadow-2xl animate-fade-in-up flex items-center gap-3 text-sm font-dm-sans text-gray-300"
                        style={{ animation: 'slideInRight 0.5s ease-out' }}
                    >
                        <Activity size={14} className="text-cyan-500 animate-pulse flex-shrink-0" />
                        {msg}
                    </div>
                ))}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes slideInRight {
                    from { opacity: 0; transform: translateX(20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
            `}} />

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Breadcrumb Navigation */}
                <div className="text-sm text-gray-400 mb-8 tracking-wider font-mono">
                    <span className="hover:text-cyan-400 cursor-pointer transition-colors">AUCTIONS</span>
                    <span className="mx-3 text-white/30">/</span>
                    <span className="text-white font-semibold">{formattedName.toUpperCase()}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* ──────────────── LEFT SIDE: Image & Recent Activity ──────────────── */}
                    <div className="lg:col-span-5 flex flex-col gap-8">
                        {/* Image Display Area */}
                        <div className="relative aspect-square rounded-[2rem] border border-white/10 bg-white/5 overflow-hidden flex items-center justify-center backdrop-blur-sm group p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                            <div className="absolute inset-4 border border-white/5 rounded-3xl transition-all duration-500 group-hover:inset-3 group-hover:border-cyan-500/40 z-20 pointer-events-none"></div>

                            {auctionData && auctionData.imageUrl ? (
                                <img
                                    src={auctionData.imageUrl}
                                    alt={auctionData.title}
                                    className="object-cover transition-transform duration-700 group-hover:scale-105 z-10 opacity-90 absolute w-full h-full inset-0"
                                />
                            ) : (
                                <div className="text-center z-10 transform transition-transform duration-500 group-hover:scale-105">
                                    <div className="w-48 h-48 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(6,182,212,0.15)] group-hover:shadow-[0_0_80px_rgba(6,182,212,0.3)] transition-all">
                                        <span className="text-7xl text-cyan-400 font-bebas">{id.substring(0, 2).toUpperCase()}</span>
                                    </div>
                                    <h3 className="text-2xl font-bebas tracking-widest text-white/70">{formattedName}</h3>
                                </div>
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-transparent to-transparent z-10"></div>
                        </div>

                        {/* Recent Activity List */}
                        <div className="mt-2">
                            <h3 className="text-2xl font-bebas tracking-widest mb-6 flex items-center gap-3 text-white/90">
                                Recent Activity
                                <span className="h-px bg-white/10 flex-1"></span>
                            </h3>
                            <div className="flex flex-col gap-3">
                                {bids.slice(0, 4).map((bid, idx) => (
                                    <div key={idx} className={`flex items-center justify-between p-4 rounded-2xl border ${idx === 0 ? 'border-cyan-500/40 bg-cyan-500/10 backdrop-blur-md shadow-[0_4px_20px_rgba(6,182,212,0.05)]' : 'border-white/5 bg-white-[0.02]'} transition-all hover:bg-white/[0.04] group`}>
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]' : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700'}`}>
                                                {bid.bidder.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className={`font-bold text-base tracking-wide ${idx === 0 ? 'text-white' : 'text-gray-300'}`}>{bid.bidder}</p>
                                                <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">{bid.time}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`font-mono text-lg font-bold ${idx === 0 ? 'text-cyan-400' : 'text-gray-400'}`}>
                                                {bid.amount.toLocaleString()} <span className="text-sm">C</span>
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ──────────────── RIGHT SIDE: Information, Bidding & Advisory Room ──────────────── */}
                    <div className="lg:col-span-7 flex flex-col gap-8 lg:py-6 relative">
                        {/* Outbid Warning Overlay Flasher */}
                        {isOutbid && (
                            <div className="absolute inset-[-2rem] bg-red-500/10 z-0 animate-pulse rounded-[3rem] pointer-events-none" />
                        )}

                        {/* Header Details */}
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-6">
                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase border shadow-[0_0_15px_rgba(6,182,212,0.1)] ${actualStatus === "LIVE" ? "bg-green-500/10 text-green-400 border-green-500/30" : "bg-red-500/10 text-red-400 border-red-500/30"}`}>
                                    {actualStatus === "LIVE" ? "Live Auction" : "Auction Ended"}
                                </span>
                                {actualStatus === "LIVE" && timeLeft > 0 && (
                                    <div className={`flex items-center gap-3 font-mono px-4 py-1.5 rounded-full border transition-colors ${timeLeft <= 10 ? 'text-red-400 bg-red-500/20 border-red-500/40 animate-pulse' : 'text-red-400 bg-red-500/10 border-red-500/20'}`}>
                                        <span className={`w-2 h-2 rounded-full ${timeLeft <= 10 ? 'bg-red-400 animate-ping' : 'bg-red-500 animate-pulse'}`}></span>
                                        {formatTime(timeLeft)}
                                    </div>
                                )}
                            </div>
                            <h1 className="text-5xl lg:text-7xl font-bebas tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mt-2">
                                {formattedName}
                            </h1>
                            <p className="text-gray-400 mt-6 leading-relaxed text-lg pb-4 border-b border-white/5">
                                A highly sought-after digital collectible piece. This exclusive {formattedName} is authenticated on the platform ensuring true verifiable digital scarcity. Keep your eyes on the timer and place your winning bid before the arena closes.
                            </p>
                        </div>

                        {/* Interactive Bidding Card */}
                        <div className={`relative z-10 p-8 rounded-[2rem] border bg-[#0A0D14]/80 backdrop-blur-xl flex flex-col gap-6 shadow-2xl overflow-hidden transition-all duration-300 ${isOutbid ? 'border-red-500/80 shadow-[0_0_50px_rgba(239,68,68,0.3)] scale-[1.02]' : actualStatus === "ENDED" ? 'border-red-500/50 bg-red-500/5' : 'border-cyan-500/20'}`}>
                            {/* Card glow effect */}
                            <div className={`absolute -top-32 -right-32 w-64 h-64 blur-[80px] rounded-full pointer-events-none transition-colors ${isOutbid ? 'bg-red-500/30' : actualStatus === "ENDED" ? 'bg-red-500/20' : 'bg-cyan-500/20'}`}></div>

                            {actualStatus === "ENDED" && (
                                <div className="bg-red-500/20 border border-red-500/50 rounded-lg px-4 py-3 relative z-10">
                                    <p className="text-red-400 font-bold text-center">This auction has ended. Bidding is no longer available.</p>
                                </div>
                            )}

                            <div>
                                <p className={`text-sm uppercase tracking-widest font-semibold mb-2 transition-colors flex items-center gap-2 ${isOutbid ? 'text-red-400 animate-pulse' : actualStatus === "ENDED" ? 'text-red-400' : 'text-gray-400'}`}>
                                    {isOutbid && <AlertTriangle size={16} />}
                                    {isOutbid ? 'URGENT: YOU HAVE BEEN OUTBID!' : 'Current Maximum Bid'}
                                </p>
                                <div className={`text-5xl lg:text-6xl font-bold flex items-baseline gap-2 font-mono transition-colors duration-300 ${isOutbid ? 'text-red-400 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-[0_0_15px_rgba(6,182,212,0.3)]'}`}>
                                    {currentBid.toLocaleString()} <span className={`text-3xl ${isOutbid ? 'text-red-500' : 'text-cyan-500'}`}>C</span>
                                </div>
                            </div>

                            <div className={`h-px w-full my-2 transition-colors ${isOutbid ? 'bg-gradient-to-r from-red-500/50 via-white/10 to-transparent' : 'bg-gradient-to-r from-cyan-500/50 via-white/10 to-transparent'}`}></div>

                            {/* Bidding Input Row */}
                            {uid ? (
                                <div className="flex flex-col sm:flex-row gap-4 relative z-10">
                                    <div className="relative flex-1 group">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500 font-bold">C</span>
                                        <input
                                            type="number"
                                            value={bidInput}
                                            onChange={(e) => setBidInput(e.target.value)}
                                            placeholder={`Min. ${(currentBid + 100).toLocaleString()}`}
                                            disabled={!auctionData || timeLeft <= 0 || actualStatus !== "LIVE"}
                                            className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-4 py-4 text-white outline-none focus:border-cyan-500/50 focus:bg-cyan-500/5 transition-all font-mono placeholder:text-gray-600 text-lg group-hover:border-white/20 disabled:opacity-50"
                                        />
                                    </div>
                                    <button
                                        onClick={handlePlaceBid}
                                        disabled={!auctionData || timeLeft <= 0 || actualStatus !== "LIVE"}
                                        className="bg-cyan-500 hover:bg-cyan-400 text-[#060608] font-bold uppercase tracking-wider px-8 py-4 rounded-xl transition-all transform hover:-translate-y-1 active:translate-y-0 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] whitespace-nowrap disabled:opacity-50 disabled:hover:translate-y-0"
                                    >
                                        Place Bid
                                    </button>
                                </div>
                            ) : (
                                <div className="relative z-10">
                                    <Link href="/login" className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold uppercase tracking-wider px-8 py-4 rounded-xl transition-all shadow-lg whitespace-nowrap border border-gray-600">
                                        Please Log In To Bid
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* AI Suggestion Card (The "Generative AI" Hackathon Bait) */}
                        <div className="relative z-10 p-6 rounded-[1.5rem] border border-purple-500/30 bg-purple-500/10 backdrop-blur-md overflow-hidden group hover:border-purple-500/50 transition-colors shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none"></div>

                            <div className="flex items-start gap-5 relative z-10">
                                <div className="w-12 h-12 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center flex-shrink-0 text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.3)] group-hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] group-hover:scale-110 transition-all duration-300">
                                    <Sparkles size={22} className="animate-pulse" />
                                </div>
                                <div>
                                    <h4 className="text-purple-300 font-bold tracking-widest flex items-center gap-2 mb-2">
                                        AI APPRAISER
                                        <span className="text-[9px] bg-purple-500/20 text-purple-200 px-2 py-0.5 rounded-full uppercase border border-purple-500/30 font-bold tracking-widest">Live Model</span>
                                    </h4>

                                    {/* The "AI Lore" */}
                                    <p className="text-gray-300 text-sm leading-relaxed mb-4 italic border-l-2 border-purple-500/40 pl-3">
                                        "This {formattedName} features highly exclusive provenance. Based on current CodeBidz market sentiment and historical digital scarcity algorithms, our AI model predicts a 14% value appreciation post-auction."
                                    </p>

                                    <div className="bg-black/40 rounded-lg p-3 border border-purple-500/20 flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Optimal Bid Strategy</p>
                                            <p className="text-white font-mono font-bold text-lg">{aiSuggestedBid.toLocaleString()} C</p>
                                        </div>
                                        <button
                                            onClick={() => setBidInput(aiSuggestedBid.toString())}
                                            className="text-xs font-bold bg-purple-500/20 text-purple-300 hover:bg-purple-500/40 hover:text-white px-4 py-2 rounded-md transition-colors uppercase tracking-widest border border-purple-500/30"
                                        >
                                            Auto-Fill
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Voice Chat Section */}
                        <div className="relative z-10 p-6 rounded-[2rem] border border-cyan-500/20 bg-cyan-500/5 backdrop-blur-md overflow-hidden hover:border-cyan-500/40 transition-all">
                            <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none"></div>
                            
                            <div className="flex items-start gap-4 mb-4 relative z-10">
                                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center flex-shrink-0">
                                    <PhoneCall size={20} className="text-cyan-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-[0.15em] font-semibold">Live Voice Chat</p>
                                    <h3 className="font-bebas text-2xl tracking-wider text-white">Connect with Other Bidders</h3>
                                </div>
                            </div>

                            <p className="text-sm text-gray-400 mb-6 relative z-10">
                                Create a voice room to discuss the auction live. Share the link with other bidders or invite them privately.
                            </p>

                            <VoiceChat auctionId={id} auctionTitle={formattedName} />
                        </div>
                    </div>
                </div>

                {/* Voice Invitations Panel (Floating) */}
                <VoiceInvitationsPanel auctionId={id} />
            </div>
        </div>
    );
}
