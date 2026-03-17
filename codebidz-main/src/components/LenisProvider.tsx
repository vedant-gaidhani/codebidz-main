"use client";

import { ReactLenis } from "@studio-freight/react-lenis";
import { useEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

// Register ScrollTrigger globally
gsap.registerPlugin(ScrollTrigger);

export function LenisProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        // Keep GSAP in sync with Lenis
        function update(time: number) {
            gsap.updateRoot(time / 1000);
        }

        gsap.ticker.add(update);

        return () => {
            gsap.ticker.remove(update);
        };
    }, []);

    return (
        <ReactLenis root options={{ lerp: 0.08 }}>
            <>{children}</>
        </ReactLenis>
    );
}
