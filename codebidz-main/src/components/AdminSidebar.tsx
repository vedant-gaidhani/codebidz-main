"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    PlusCircle,
    Coins,
    Radio,
    BarChart3,
    XCircle,
    Menu,
    X,
    Zap,
    Shield,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Create Auction", href: "/admin/create", icon: PlusCircle },
    { label: "Manage Credits", href: "/admin/credits", icon: Coins },
    { label: "Live Monitor", href: "/admin/live", icon: Radio },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Close Auctions", href: "/admin/close", icon: XCircle },
];

export function AdminSidebar() {
    const path = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="px-5 py-5 border-b border-white/5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md border-2 border-cb-primary flex items-center justify-center shadow-[0_0_8px_rgba(0,229,255,0.4)]">
                    <Zap size={14} className="text-cb-primary" fill="currentColor" />
                </div>
                <div>
                    <span className="font-bebas text-xl tracking-widest text-white">CODE<span className="text-cb-primary">BIDZ</span></span>
                    <p className="font-dm-sans text-[9px] text-cb-muted uppercase tracking-widest -mt-0.5">Admin Console</p>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                    const isActive = path === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-dm-sans text-sm transition-all duration-200 group"
                            style={{
                                color: isActive ? "#00E5FF" : "rgba(148,163,184,0.8)",
                                background: isActive ? "rgba(0,229,255,0.06)" : "transparent",
                            }}
                        >
                            {/* Active left border */}
                            {isActive && (
                                <motion.div
                                    layoutId="admin-active-bar"
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 bg-cb-primary rounded-r-full shadow-[0_0_8px_rgba(0,229,255,0.6)]"
                                />
                            )}
                            <Icon
                                size={16}
                                className="flex-shrink-0 transition-colors"
                                style={{ color: isActive ? "#00E5FF" : undefined }}
                            />
                            <span className="font-bold tracking-wide">{label}</span>
                            {/* Live pulse for Live Monitor */}
                            {label === "Live Monitor" && (
                                <span className="ml-auto w-2 h-2 rounded-full bg-cb-danger animate-pulse shadow-[0_0_6px_rgba(255,59,59,0.8)]" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Admin badge */}
            <div className="px-5 py-4 border-t border-white/5">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cb-danger/70 to-red-800 flex items-center justify-center flex-shrink-0">
                        <Shield size={14} className="text-white" />
                    </div>
                    <div>
                        <p className="font-dm-sans text-xs text-white font-bold">Admin</p>
                        <span className="inline-flex items-center gap-1 bg-cb-danger/20 border border-cb-danger/40 rounded-full px-2 py-0.5">
                            <span className="w-1 h-1 rounded-full bg-cb-danger" />
                            <span className="font-dm-sans text-[9px] text-cb-danger uppercase tracking-wider font-bold">CodeBidz Admin</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside
                className="hidden lg:flex flex-col h-screen sticky top-0 flex-shrink-0 border-r border-white/5"
                style={{ width: 240, background: "#030711" }}
            >
                <SidebarContent />
            </aside>

            {/* Mobile hamburger */}
            <div className="lg:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setMobileOpen(true)}
                    className="w-10 h-10 bg-[#030711] border border-white/10 rounded-xl flex items-center justify-center text-white"
                >
                    <Menu size={18} />
                </button>
            </div>

            {/* Mobile drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
                        />
                        <motion.aside
                            initial={{ x: -280 }}
                            animate={{ x: 0 }}
                            exit={{ x: -280 }}
                            transition={{ type: "spring", damping: 28, stiffness: 260 }}
                            className="lg:hidden fixed left-0 top-0 bottom-0 z-50 border-r border-white/5"
                            style={{ width: 260, background: "#030711" }}
                        >
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1"
                            >
                                <X size={18} />
                            </button>
                            <SidebarContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
