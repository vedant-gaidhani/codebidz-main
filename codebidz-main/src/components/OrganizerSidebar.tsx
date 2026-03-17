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
  Users,
  Calendar,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/organizer/dashboard", icon: LayoutDashboard },
  { label: "Create Auction", href: "/organizer/create", icon: PlusCircle },
  { label: "Events", href: "/organizer/events", icon: Calendar },
  { label: "Manage Credits", href: "/organizer/credits", icon: Coins },
  { label: "Live Monitor", href: "/organizer/live", icon: Radio },
  { label: "Analytics", href: "/organizer/analytics", icon: BarChart3 },
  { label: "Close Auctions", href: "/organizer/close", icon: XCircle },
];

export function OrganizerSidebar() {
  const path = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const uid = useUserStore((s) => s.uid);
  const role = useUserStore((s) => s.role);
  const displayName = useUserStore((s) => s.displayName);

  // Route guard: redirect if not authenticated or not an organizer
  useEffect(() => {
    // Wait for AuthInitializer to resolve (uid will be empty string initially)
    // We check auth.currentUser to distinguish "not yet loaded" vs "logged out"
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        router.replace("/login");
      } else if (role !== "organizer") {
        router.replace("/");
      }
    });
    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/5 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-md border-2 border-cb-primary flex items-center justify-center shadow-[0_0_8px_rgba(0,229,255,0.4)]">
          <Zap size={14} className="text-cb-primary" fill="currentColor" />
        </div>
        <div>
          <span className="font-bebas text-xl tracking-widest text-white">
            CODE<span className="text-cb-primary">BIDZ</span>
          </span>
          <p className="font-dm-sans text-[9px] text-cb-muted uppercase tracking-widest -mt-0.5">
            Organizer Portal
          </p>
        </div>
      </div>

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
              {isActive && (
                <motion.div
                  layoutId="organizer-active-bar"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 bg-cb-primary rounded-r-full shadow-[0_0_8px_rgba(0,229,255,0.6)]"
                />
              )}
              <Icon
                size={16}
                className="flex-shrink-0 transition-colors"
                style={{ color: isActive ? "#00E5FF" : undefined }}
              />
              <span className="font-bold tracking-wide">{label}</span>
              {label === "Live Monitor" && (
                <span className="ml-auto w-2 h-2 rounded-full bg-cb-danger animate-pulse shadow-[0_0_6px_rgba(255,59,59,0.8)]" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/70 to-indigo-900 flex items-center justify-center flex-shrink-0">
            <Users size={14} className="text-white" />
          </div>
          <div>
            <p className="font-dm-sans text-xs text-white font-bold truncate max-w-[140px]">{displayName || "Organizer"}</p>
            <span className="inline-flex items-center gap-1 bg-purple-500/20 border border-purple-500/40 rounded-full px-2 py-0.5">
              <span className="w-1 h-1 rounded-full bg-purple-400" />
              <span className="font-dm-sans text-[9px] text-purple-300 uppercase tracking-wider font-bold">
                Event Owner
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className="hidden lg:flex flex-col h-screen sticky top-0 flex-shrink-0 border-r border-white/5"
        style={{ width: 240, background: "#030711" }}
      >
        <SidebarContent />
      </aside>

      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileOpen(true)}
          className="w-10 h-10 bg-[#030711] border border-white/10 rounded-xl flex items-center justify-center text-white"
        >
          <Menu size={18} />
        </button>
      </div>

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

