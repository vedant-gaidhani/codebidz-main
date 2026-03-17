import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Auction {
    id: string;
    title: string;
    description: string;
    startingBid: number;
    currentBid: number;
    highestBidder: string | null;
    endTime: number;
    status: "LIVE" | "UPCOMING" | "ENDED";
    imageUrl: string;
}

export function useAuctions() {
    const [auctions, setAuctions] = useState<Auction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        // Build query to fetch auctions ordered by end time
        const q = query(
            collection(db, "auctions"),
            orderBy("endTime", "asc")
        );

        // onSnapshot sets up a secure, real-time WebSocket connection to the requested Firestore payload
        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const fetchedAuctions = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Auction[];

                setAuctions(fetchedAuctions);
                setLoading(false);
            },
            (err) => {
                console.error("Error fetching auctions real-time list:", err);
                setError(err);
                setLoading(false);
            }
        );

        // Cleanup listener on unmount
        return () => unsubscribe();
    }, []);

    return { auctions, loading, error };
}
