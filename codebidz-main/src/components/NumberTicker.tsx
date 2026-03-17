"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface NumberTickerProps {
    value: number;
    className?: string;
    prefix?: string;
    suffix?: string;
}

export function NumberTicker({ value, className = "", prefix = "", suffix = "" }: NumberTickerProps) {
    const [prev, setPrev] = useState(value);
    const [isPulsing, setIsPulsing] = useState(false);

    useEffect(() => {
        if (value !== prev) {
            setIsPulsing(true);
            const timeout = setTimeout(() => setIsPulsing(false), 200);
            setPrev(value);
            return () => clearTimeout(timeout);
        }
    }, [value, prev]);

    return (
        <div className={`relative inline-flex items-center overflow-hidden ${className}`}>
            <AnimatePresence mode="popLayout">
                <motion.span
                    key={value}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="inline-block relative z-10"
                >
                    {prefix}{value.toLocaleString()}{suffix}
                </motion.span>
            </AnimatePresence>

            <AnimatePresence>
                {isPulsing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.2 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-cb-primary rounded pointer-events-none -mx-2 z-0"
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
