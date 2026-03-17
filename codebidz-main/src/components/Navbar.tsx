"use client";

import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Bell, ChevronDown, User, LogOut, Trophy, Clock, Zap, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";
import { NumberTicker } from "@/components/NumberTicker";

const CoinModel3D = dynamic(() => import("@/components/CoinModel3D").then(m => m.CoinModel3D), { ssr: false });

export function Navbar() {
    const { balance, role, displayName, email, uid } = useUserStore();
    const [bellShake, setBellShake] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const router = useRouter();

    const avatarLetter = displayName ? displayName.charAt(0).toUpperCase() : "?";

    const handleSignOut = async () => {
        closeAll();
        try {
            await signOut(auth);
            useUserStore.setState({ uid: "", displayName: "", email: "", balance: 0, role: "bidder" });
        } catch {
            // ignore
        }
        router.push("/login");
    };

    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 30));

    const notifications = [
        { id: 1, text: "You've been outbid on Air Jordan 1 OG", time: "2m ago", unread: true },
        { id: 2, text: "Air Jordan 1 auction ends in 5 minutes!", time: "4m ago", unread: true },
        { id: 3, text: "Rolex Daytona bid accepted", time: "12m ago", unread: false },
    ];

    const closeAll = () => {
        setDropdownOpen(false);
        setNotifOpen(false);
    };

    return (
        <motion.nav
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 right-0 z-[999]"
        >
            {/* Scrolled state transition */}
            <div className={`transition-all duration-500 ${scrolled ? "bg-[#050A14]/90 backdrop-blur-2xl shadow-[0_1px_0_rgba(0,229,255,0.1)] shadow-2xl" : "bg-transparent"}`}>

                {/* Animated top border that only shows when scrolled */}
                <motion.div
                    animate={{ scaleX: scrolled ? 1 : 0, opacity: scrolled ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                    className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cb-primary/70 to-transparent origin-center"
                />

                <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

                    {/* ── LEFT — Animated Logo ── */}
                    <Link href="/" className="flex-shrink-0 group relative" onClick={closeAll}>
                        {/* Glow flare behind logo */}
                        <motion.div
                            animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.8, 1.1, 0.8] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -inset-2 bg-cb-primary/10 rounded-xl blur-lg pointer-events-none"
                        />
                        <div className="relative flex items-center gap-2">
                            {/* Animated icon glyph */}
                            <div className="relative w-7 h-7 flex-shrink-0">
                                <motion.div
                                    animate={{ rotate: [0, 5, -5, 0] }}
                                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                    className="w-full h-full"
                                >
                                    <div className="w-full h-full border-2 border-cb-primary rounded-md flex items-center justify-center shadow-[0_0_10px_rgba(0,229,255,0.5)]">
                                        <Zap size={14} className="text-cb-primary" fill="currentColor" />
                                    </div>
                                </motion.div>
                                {/* Pulsing ring */}
                                <motion.div
                                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                                    transition={{ duration: 2.5, repeat: Infinity }}
                                    className="absolute inset-0 border border-cb-primary/40 rounded-md"
                                />
                            </div>

                            {/* Logo text */}
                            <div className="overflow-hidden">
                                <motion.span
                                    className="font-bebas text-2xl sm:text-3xl tracking-widest text-white leading-none flex"
                                >
                                    {"CODE".split("").map((c, i) => (
                                        <motion.span
                                            key={i}
                                            initial={{ y: -30, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.05 * i + 0.2, type: "spring", stiffness: 200 }}
                                            className="inline-block"
                                        >{c}</motion.span>
                                    ))}
                                    {"BIDZ".split("").map((c, i) => (
                                        <motion.span
                                            key={i}
                                            initial={{ y: 30, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.05 * i + 0.4, type: "spring", stiffness: 200 }}
                                            className="inline-block text-cb-primary drop-shadow-[0_0_8px_rgba(0,229,255,0.6)]"
                                        >{c}</motion.span>
                                    ))}
                                </motion.span>
                            </div>
                        </div>
                    </Link>

                    {/* ── CENTER — Navigation Links ── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7, duration: 0.5 }}
                        className="hidden lg:flex items-center gap-1"
                    >
                        <Link href="/" onClick={closeAll}
                            className="px-4 py-2 text-sm font-dm-sans text-neutral-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                        >
                            Auctions
                        </Link>
                        <Link href="/events" onClick={closeAll}
                            className="px-4 py-2 text-sm font-dm-sans text-neutral-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                        >
                            Events
                        </Link>
                    </motion.div>

                    {/* ── CENTER — Live Indicator ── */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.7, duration: 0.5 }}
                        className="hidden sm:flex items-center gap-2.5 bg-white/[0.04] border border-white/10 hover:border-cb-primary/30 rounded-full px-5 py-2 transition-all duration-300 cursor-default"
                    >
                        {/* Triple ring pulse */}
                        <div className="relative w-4 h-4 flex items-center justify-center flex-shrink-0">
                            <motion.div
                                animate={{ scale: [1, 2], opacity: [0.6, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="absolute inset-0 bg-green-400/30 rounded-full"
                            />
                            <motion.div
                                animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                                className="absolute inset-0 bg-green-400/40 rounded-full"
                            />
                            <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
                        </div>
                        <span className="font-dm-sans text-[11px] text-neutral-300 uppercase tracking-[0.2em] font-semibold">Live Auctions</span>
                    </motion.div>

                    {/* ── RIGHT — Controls ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                        className="flex items-center gap-2 sm:gap-3"
                    >
                        {uid ? (
                            <>
                                {/* Credit Balance Pill — 3D spinning coin */}
                                <motion.div
                                    whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(0,229,255,0.25)" }}
                                    className="hidden sm:flex items-center gap-1 bg-cb-primary/10 border border-cb-primary/25 hover:border-cb-primary/50 rounded-full pr-3 pl-0.5 py-0.5 transition-colors cursor-default"
                                >
                                    <CoinModel3D size={28} />
                                    <span className="font-jetbrains text-sm text-cb-primary font-bold">
                                        <NumberTicker value={balance} suffix=" C" />
                                    </span>
                                </motion.div>

                                {/* Notification Bell */}
                                <div className="relative">
                                    <motion.button
                                        animate={bellShake ? { rotate: [0, -18, 18, -12, 12, -6, 6, 0] } : {}}
                                        transition={{ duration: 0.5 }}
                                        whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.1)" }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => {
                                            setNotifOpen((v) => !v);
                                            setDropdownOpen(false);
                                            setBellShake(true);
                                            setTimeout(() => setBellShake(false), 600);
                                        }}
                                        className="relative w-10 h-10 flex items-center justify-center rounded-full transition-colors text-cb-muted hover:text-white"
                                    >
                                        <Bell size={14} />
                                        {/* Unread badge with pulse */}
                                        <motion.span
                                            animate={{ scale: [1, 1.2, 1] }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-cb-danger text-white text-[8px] font-bold flex items-center justify-center font-dm-sans shadow-[0_0_6px_rgba(255,59,59,0.6)]"
                                        >
                                            2
                                        </motion.span>
                                    </motion.button>

                                    <AnimatePresence>
                                        {notifOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                transition={{ duration: 0.2 }}
                                                className="absolute right-0 top-12 w-80 bg-[#0D1526]/95 backdrop-blur-xl border border-cb-border/50 rounded-2xl shadow-2xl overflow-hidden"
                                            >
                                                <div className="px-4 py-3 border-b border-cb-border/30 flex items-center justify-between">
                                                    <p className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold">Notifications</p>
                                                    <span className="font-dm-sans text-[10px] text-cb-primary bg-cb-primary/10 border border-cb-primary/20 rounded-full px-2 py-0.5">2 new</span>
                                                </div>
                                                {notifications.map((n) => (
                                                    <motion.div
                                                        key={n.id}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        className={`p-3 border-b border-cb-border/20 last:border-0 flex gap-3 hover:bg-white/5 transition-colors cursor-pointer ${n.unread ? "bg-cb-primary/5" : ""}`}
                                                    >
                                                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${n.unread ? "bg-cb-primary animate-pulse" : "bg-transparent"}`} />
                                                        <div>
                                                            <p className="font-dm-sans text-xs text-white leading-snug">{n.text}</p>
                                                            <p className="font-dm-sans text-[10px] text-cb-muted mt-0.5">{n.time}</p>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* User Avatar + Dropdown */}
                                <div className="relative">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => {
                                            setDropdownOpen((v) => !v);
                                            setNotifOpen(false);
                                        }}
                                        className="flex items-center gap-2"
                                    >
                                        {/* Glowing gradient avatar */}
                                        <div className="relative">
                                            <motion.div
                                                animate={{ opacity: dropdownOpen ? 1 : 0 }}
                                                className="absolute -inset-1 bg-cb-primary/30 rounded-full blur-md"
                                            />
                                            <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-cb-primary to-[#38BDF8] flex items-center justify-center text-[#050A14] font-bebas text-sm shadow-[0_0_12px_rgba(0,229,255,0.4)] border border-cb-primary/30">
                                                {avatarLetter}
                                            </div>
                                        </div>
                                        <motion.div animate={{ rotate: dropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                            <ChevronDown size={13} className="text-neutral-400" />
                                        </motion.div>
                                    </motion.button>

                                    <AnimatePresence>
                                        {dropdownOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                transition={{ duration: 0.2 }}
                                                className="absolute right-0 top-12 w-56 bg-[#0D1526]/95 backdrop-blur-xl border border-cb-border/50 rounded-2xl shadow-2xl overflow-hidden"
                                            >
                                                {/* User info */}
                                                <div className="p-3 border-b border-cb-border/30 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cb-primary to-[#38BDF8] flex items-center justify-center text-[#050A14] font-bebas text-sm">{avatarLetter}</div>
                                                    <div>
                                                        <p className="font-dm-sans text-xs text-white font-bold truncate max-w-[120px]">{displayName}</p>
                                                        <p className="font-dm-sans text-[10px] text-cb-muted truncate max-w-[120px]">{email}</p>
                                                    </div>
                                                </div>
                                                {[
                                                    { icon: Trophy, label: "Event Arena", href: "/events" },
                                                    { icon: User, label: "My Profile", href: "/profile" },
                                                    { icon: Trophy, label: "My Bids & Wins", href: "/profile?tab=bids" },
                                                    { icon: Clock, label: "Watchlist", href: "/profile?tab=watchlist" },
                                                    { icon: LayoutDashboard, label: "Organizer Portal", href: "/organizer/dashboard" },
                                                ].map(({ icon: Icon, label, href }) => (
                                                    <Link key={label} href={href} onClick={closeAll}
                                                        className="flex items-center gap-2.5 px-3 py-2.5 text-cb-muted hover:text-white hover:bg-white/5 transition-colors group"
                                                    >
                                                        <Icon size={12} className="group-hover:text-cb-primary transition-colors" />
                                                        <span className="font-dm-sans text-xs">{label}</span>
                                                    </Link>
                                                ))}
                                                <div className="border-t border-cb-border/30">
                                                    <button
                                                        onClick={handleSignOut}
                                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-cb-danger hover:bg-cb-danger/10 transition-colors"
                                                    >
                                                        <LogOut size={12} />
                                                        <span className="font-dm-sans text-xs">Sign Out</span>
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </>
                        ) : (
                            <Link 
                                href="/login" 
                                className="bg-cb-primary/10 border border-cb-primary text-cb-primary hover:bg-cb-primary hover:text-cb-core px-6 py-2 rounded-full font-bold uppercase tracking-wider text-xs transition-colors"
                            >
                                Login / Register
                            </Link>
                        )}
                    </motion.div>
                </div>
            </div>
        </motion.nav>
    );
}
