"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface CountdownTimerProps {
    endTime: number;
    status: "LIVE" | "UPCOMING" | "ENDED";
}

export function CountdownTimer({ endTime, status }: CountdownTimerProps) {
    const [timeLeft, setTimeLeft] = useState<{ m: string, s: string } | null>(null);
    const [distance, setDistance] = useState<number>(1000000); // initial safe value

    useEffect(() => {
        if (status === "ENDED") return;

        const computeTimeLeft = () => {
            const now = Date.now();
            const dist = endTime - now;
            setDistance(dist);

            if (dist < 0) return { m: "00", s: "00" };
            const m = Math.floor((dist / 1000) / 60);
            const s = Math.floor((dist / 1000) % 60);

            return {
                m: String(m).padStart(2, '0'),
                s: String(s).padStart(2, '0')
            };
        };

        setTimeLeft(computeTimeLeft());
        const interval = setInterval(() => {
            setTimeLeft(computeTimeLeft());
        }, 1000);

        return () => clearInterval(interval);
    }, [endTime, status]);

    if (status === "ENDED") {
        return (
            <span className="font-jetbrains text-xl sm:text-2xl font-bold text-cb-muted mix-blend-screen">
                00:00
            </span>
        );
    }

    if (!timeLeft) {
        return <span className="font-jetbrains text-xl sm:text-2xl font-bold text-white mix-blend-screen">--:--</span>;
    }

    // Determine phase based on distance (milliseconds)
    const minutesLeft = distance / 1000 / 60;

    let phaseContext = {
        color: "#E2E8F0", // text-white approx
        pulseDuration: 4,
        scaleMax: 1.02,
        shadow: "none"
    };

    if (minutesLeft < 1) {
        // Phase 3 — Critical (< 60s): color transitions to red #FF3B3B over 0.5s, fast heartbeat pulse every 0.8s
        phaseContext = {
            color: "#FF3B3B",
            pulseDuration: 0.8,
            scaleMax: 1.06,
            shadow: "0 0 20px rgba(255, 59, 59, 0.4)"
        };
    } else if (minutesLeft < 5) {
        // Phase 2 — Warning (< 5 min): color transitions to amber #F59E0B over 1s, pulse every 2s
        phaseContext = {
            color: "#F59E0B",
            pulseDuration: 2,
            scaleMax: 1.04,
            shadow: "none"
        };
    }

    return (
        <motion.span
            animate={{
                color: phaseContext.color,
                scale: [1.0, phaseContext.scaleMax, 1.0],
            }}
            transition={{
                color: { duration: minutesLeft < 1 ? 0.5 : 1 },
                scale: { duration: phaseContext.pulseDuration, repeat: Infinity, ease: "easeInOut" }
            }}
            style={{ textShadow: phaseContext.shadow }}
            className="font-jetbrains text-xl sm:text-2xl font-bold mix-blend-screen inline-block origin-left"
        >
            {timeLeft.m}:{timeLeft.s}
        </motion.span>
    );
}
