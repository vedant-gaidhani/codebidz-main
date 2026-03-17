"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Instagram, Twitter, MessageSquare, Github, ArrowUpRight } from "lucide-react";

const footerLinks = {
    Platform: [
        { label: "Live Auctions", href: "/" },
        { label: "How It Works", href: "/#how-it-works" },
        { label: "Credit Store", href: "#" },
        { label: "Leaderboard", href: "#" },
    ],
    Company: [
        { label: "About Us", href: "#" },
        { label: "Careers", href: "#" },
        { label: "Press Kit", href: "#" },
        { label: "Contact", href: "#" },
    ],
    Legal: [
        { label: "Privacy Policy", href: "#" },
        { label: "Terms of Service", href: "#" },
        { label: "Cookie Policy", href: "#" },
    ],
};

const socials = [
    { Icon: Twitter, label: "Twitter", href: "#" },
    { Icon: Instagram, label: "Instagram", href: "#" },
    { Icon: MessageSquare, label: "Discord", href: "#" },
    { Icon: Github, label: "GitHub", href: "#" },
];

export function Footer() {
    return (
        <footer className="relative bg-[#030508] border-t border-cb-border/30 mt-24">
            {/* Neon top line */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cb-primary/50 to-transparent" />

            <div className="max-w-screen-xl mx-auto px-6 pt-16 pb-8">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-14">

                    {/* Brand col */}
                    <div className="col-span-2">
                        <Link href="/">
                            <span className="font-bebas text-3xl tracking-widest text-white drop-shadow-[0_0_10px_rgba(0,229,255,0.3)]">
                                CODE<span className="text-cb-primary">BIDZ</span>
                            </span>
                        </Link>
                        <p className="font-dm-sans text-sm text-cb-muted mt-3 leading-relaxed max-w-xs">
                            The most immersive real-time auction arena. Every second is a chance to seize the win.
                        </p>

                        {/* Socials */}
                        <div className="flex items-center gap-3 mt-6">
                            {socials.map(({ Icon, label, href }) => (
                                <motion.a
                                    key={label}
                                    href={href}
                                    whileHover={{ scale: 1.15, y: -2 }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-cb-muted hover:text-cb-primary hover:border-cb-primary/30 hover:bg-cb-primary/10 transition-all"
                                    aria-label={label}
                                >
                                    <Icon size={14} />
                                </motion.a>
                            ))}
                        </div>
                    </div>

                    {/* Link cols */}
                    {Object.entries(footerLinks).map(([section, links]) => (
                        <div key={section}>
                            <h4 className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold mb-4">{section}</h4>
                            <ul className="space-y-2.5">
                                {links.map(({ label, href }) => (
                                    <li key={label}>
                                        <Link
                                            href={href}
                                            className="font-dm-sans text-sm text-neutral-400 hover:text-white transition-colors group flex items-center gap-1"
                                        >
                                            {label}
                                            <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Stats row */}
                <div className="border-t border-cb-border/20 pt-8 mb-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        {[
                            { label: "Items Auctioned", value: "2,840+" },
                            { label: "Active Bidders", value: "1,200+" },
                            { label: "Credits Traded", value: "₢9.4M" },
                            { label: "Auctions Won", value: "5,100+" },
                        ].map(({ label, value }) => (
                            <div key={label}>
                                <p className="font-jetbrains text-xl text-cb-primary font-bold">{value}</p>
                                <p className="font-dm-sans text-xs text-cb-muted mt-0.5 uppercase tracking-widest">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Copyright */}
                <div className="border-t border-cb-border/20 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-center">
                    <p className="font-dm-sans text-xs text-cb-muted/60">
                        © 2025 CodeBidz. All rights reserved.
                    </p>
                    <p className="font-jetbrains text-xs text-cb-muted/40 tracking-widest">
                        BUILT FOR THE ARENA
                    </p>
                </div>
            </div>
        </footer>
    );
}
