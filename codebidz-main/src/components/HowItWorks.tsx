"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const steps = [
    {
        num: "01",
        title: "REGISTER & VERIFY",
        desc: "Create your secure account and complete identity verification in under 2 minutes. Your personal arena awaits.",
        accent: "from-cb-primary/20 to-transparent",
        borderColor: "border-cb-primary/30",
    },
    {
        num: "02",
        title: "LOAD YOUR CREDITS",
        desc: "Deposit into your encrypted credit wallet. Every credit is a weapon — use them wisely. Credits are non-refundable once placed.",
        accent: "from-[#38BDF8]/20 to-transparent",
        borderColor: "border-[#38BDF8]/30",
    },
    {
        num: "03",
        title: "PLACE YOUR BID",
        desc: "Enter the auction, track live bid activity, and strike at the perfect moment. Outbid others with precision and claim your prize.",
        accent: "from-[#FFD700]/20 to-transparent",
        borderColor: "border-[#FFD700]/30",
    },
];

export function HowItWorks() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <section id="how-it-works" className="relative w-full py-28 px-6 overflow-hidden" ref={ref}>
            {/* Background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-cb-primary/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="max-w-screen-xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.7 }}
                    className="text-center mb-16"
                >
                    <span className="inline-block font-dm-sans text-[11px] text-cb-primary uppercase tracking-[0.3em] font-bold mb-4 bg-cb-primary/10 border border-cb-primary/20 rounded-full px-4 py-1.5">
                        How It Works
                    </span>
                    <h2 className="font-bebas text-5xl sm:text-7xl text-white tracking-widest leading-none">
                        THREE MOVES<br />
                        <span className="text-cb-primary drop-shadow-[0_0_20px_rgba(0,229,255,0.3)]">TO THE WIN</span>
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {steps.map((step, i) => (
                        <motion.div
                            key={step.num}
                            initial={{ opacity: 0, y: 50 }}
                            animate={inView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.6, delay: 0.2 + i * 0.15, ease: "easeOut" }}
                            className={`relative bg-cb-surface border ${step.borderColor} rounded-3xl p-8 overflow-hidden group hover:shadow-2xl transition-shadow`}
                        >
                            {/* Background gradient */}
                            <div className={`absolute top-0 left-0 right-0 h-40 bg-gradient-to-b ${step.accent} pointer-events-none`} />

                            <div className="relative z-10">
                                <span className="font-jetbrains text-5xl font-bold text-white/10 leading-none mb-6 block">
                                    {step.num}
                                </span>
                                <h3 className="font-bebas text-2xl text-white tracking-widest mb-3">
                                    {step.title}
                                </h3>
                                <p className="font-dm-sans text-sm text-cb-muted leading-relaxed">
                                    {step.desc}
                                </p>
                            </div>

                            {/* Connector line (not on last) */}
                            {i < steps.length - 1 && (
                                <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-px bg-cb-border z-20" />
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
