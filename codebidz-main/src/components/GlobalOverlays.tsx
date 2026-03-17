"use client";

import { useUserStore } from "@/lib/store";
import { WinnerCelebration } from "@/components/WinnerCelebration";

export function GlobalOverlays() {
    const { celebration, closeCelebration } = useUserStore();

    return (
        <WinnerCelebration
            isOpen={celebration.isOpen}
            onClose={closeCelebration}
            itemName={celebration.itemName}
            imageUrl={celebration.imageUrl}
            winningBid={celebration.winningBid}
        />
    );
}
