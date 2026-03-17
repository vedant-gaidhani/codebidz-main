"use client";

import { useAuctions } from "@/hooks/useAuctions";
import { Zap } from "lucide-react";

export function LiveTicker() {
    const { auctions, loading } = useAuctions();

    if (loading || !auctions.length) return null;

    // Filter only live auctions for the ticker
    const liveAuctions = auctions.filter((a: any) => a.status === "LIVE");

    // We render the span track twice to create an infinite CSS loop
    return (
        <div className="w-full flex whitespace-nowrap animate-marquee">
            <div className="flex items-center min-w-full justify-around">
                {liveAuctions.map((item: any, i: number) => (
                    <span key={`primary-${i}`} className="inline-flex items-center mx-12 text-sm md:text-xl font-bebas tracking-[0.2em] text-cb-muted uppercase">
                        <Zap size={16} className="text-cb-primary mr-3" />
                        {item.highestBidder ? `${item.highestBidder} bid ${item.currentBid.toLocaleString()} C on ${item.title}` : `New listing: ${item.title} at ${item.currentBid.toLocaleString()} C`}
                    </span>
                ))}
            </div>
            <div className="flex items-center min-w-full justify-around">
                {liveAuctions.map((item: any, i: number) => (
                    <span key={`secondary-${i}`} className="inline-flex items-center mx-12 text-sm md:text-xl font-bebas tracking-[0.2em] text-cb-muted uppercase">
                        <Zap size={16} className="text-cb-primary mr-3" />
                        {item.highestBidder ? `${item.highestBidder} bid ${item.currentBid.toLocaleString()} C on ${item.title}` : `New listing: ${item.title} at ${item.currentBid.toLocaleString()} C`}
                    </span>
                ))}
            </div>
        </div>
    );
}
