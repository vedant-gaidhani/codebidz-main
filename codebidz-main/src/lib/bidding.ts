import { db } from "./firebase";
import { doc, runTransaction, collection, addDoc, serverTimestamp, Timestamp } from "firebase/firestore";

interface PlaceBidInput {
    auctionId: string;
    userId: string;
    userName: string;
    bidAmount: number;
}

interface BidResult {
    success: boolean;
    message?: string;
}

export async function placeBid({ auctionId, userId, userName, bidAmount }: PlaceBidInput): Promise<BidResult> {
    const auctionRef = doc(db, "auctions", auctionId);
    const historyRef = collection(db, "auctions", auctionId, "history");

    try {
        await runTransaction(db, async (transaction) => {
            const auctionDoc = await transaction.get(auctionRef);

            if (!auctionDoc.exists()) {
                throw new Error("Auction not found.");
            }

            const data = auctionDoc.data() as any;
            const currentBid = data.currentBid || data.startingBid || 0;
            const status = data.status as string;
            const endTime = data.endTime;

            const now = new Date();
            const endMs = typeof endTime?.toMillis === "function" ? endTime.toMillis() : undefined;

            // ✅ FIX: Check if auction has ended
            if (status === "ENDED" || (endMs && now.getTime() >= endMs)) {
                throw new Error("This auction has ended. Bidding is no longer available.");
            }

            if (bidAmount <= currentBid) {
                throw new Error(`Bid must be higher than current bid of ${currentBid} C.`);
            }

            // Write the new high bid to the auction document
            transaction.update(auctionRef, {
                currentBid: bidAmount,
                highestBidder: userName,
                highestBidderId: userId,
                lastBidTime: serverTimestamp()
            });

            // Log the bid history
            const newHistoryRef = doc(collection(db, "auctions", auctionId, "history"));
            transaction.set(newHistoryRef, {
                userId,
                userName,
                amount: bidAmount,
                timestamp: serverTimestamp()
            });
        });

        return { success: true };

    } catch (error: any) {
        console.error("Bid transaction failed:", error);
        return { success: false, message: error.message || "Failed to place bid." };
    }
}
