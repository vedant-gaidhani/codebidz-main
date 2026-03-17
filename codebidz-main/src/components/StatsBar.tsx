"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { BarChart2, Users, Coins, Trophy } from "lucide-react";

interface StatItem {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    label: string;
    value: number;
    suffix: string;
    prefix?: string;
    decimals?: number;
    color: string;
    border: string;
    glow: string;
}

const STATS: StatItem[] = [
    { icon: BarChart2, label: "Items Auctioned", value: 2840, suffix: "+", color: "text-cb-primary", border: "border-cb-primary/20", glow: "rgba(0,229,255,0.15)" },
    { icon: Users, label: "Active Bidders", value: 1200, suffix: "+", color: "text-[#38BDF8]", border: "border-[#38BDF8]/20", glow: "rgba(56,189,248,0.15)" },
    { icon: Coins, label: "Credits Traded", value: 9.4, suffix: "M", prefix: "₢", decimals: 1, color: "text-[#FFD700]", border: "border-[#FFD700]/20", glow: "rgba(255,215,0,0.15)" },
    { icon: Trophy, label: "Auctions Won", value: 5100, suffix: "+", color: "text-green-400", border: "border-green-400/20", glow: "rgba(74,222,128,0.15)" },
];

function CountUp({ to, decimals = 0, duration = 2000 }: { to: number; decimals?: number; duration?: number }) {
    const [current, setCurrent] = useState(0);
    const ref = useRef<number | null>(null);

    useEffect(() => {
        const start = performance.now();
        const easeOutExpo = (t: number) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

        const frame = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            setCurrent(easeOutExpo(progress) * to);
            if (progress < 1) ref.current = requestAnimationFrame(frame);
        };

        ref.current = requestAnimationFrame(frame);
        return () => { if (ref.current) cancelAnimationFrame(ref.current); };
    }, [to, duration]);

    return <>{current.toFixed(decimals)}</>;
}

function StatCard({ stat, index }: { stat: StatItem; index: number }) {
    const cardRef = useRef<HTMLDivElement>(null);
    const inView = useInView(cardRef, { once: true, margin: "-60px" });
    const Icon = stat.icon;

    return (
        <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: index * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={`relative bg-cb-surface/50 border ${stat.border} rounded-2xl p-6 overflow-hidden group hover:scale-[1.02] transition-transform duration-300 cursor-default`}
        >
            {/* Animated shimmer */}
            <motion.div
                animate={{ x: ["-120%", "220%"] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "linear", delay: index * 0.5 }}
                className="absolute inset-0 w-1/3 h-full bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 pointer-events-none"
            />

            {/* Glow */}
            <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${stat.glow} 0%, transparent 70%)` }}
            />

            <div className={`w-10 h-10 rounded-xl mb-4 border ${stat.border} flex items-center justify-center`}
                style={{ background: stat.glow }}>
                <Icon size={18} className={stat.color} />
            </div>

            <p className={`font-jetbrains text-3xl sm:text-4xl font-bold ${stat.color} mb-1`}>
                {inView && (
                    <>
                        {stat.prefix}
                        <CountUp to={stat.value} decimals={stat.decimals} />
                        {stat.suffix}
                    </>
                )}
            </p>
            <p className="font-dm-sans text-sm text-cb-muted uppercase tracking-widest font-bold">{stat.label}</p>
        </motion.div>
    );
}

export function StatsBar() {
    const sectionRef = useRef<HTMLElement>(null);
    const inView = useInView(sectionRef, { once: true, margin: "-100px" });

    return (
        <section ref={sectionRef} className="py-20 px-4 sm:px-6">
            <div className="max-w-screen-xl mx-auto">
                {/* Title */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    className="text-center mb-12"
                >
                    <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-[0.3em] font-bold mb-2">Platform at a Glance</p>
                    <h2 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">THE NUMBERS</h2>
                </motion.div>

                {/* Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {STATS.map((stat, i) => (
                        <StatCard key={stat.label} stat={stat} index={i} />
                    ))}
                </div>
            </div>
        </section>
    );
}
