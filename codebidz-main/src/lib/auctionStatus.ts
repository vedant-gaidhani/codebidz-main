/**
 * Calculate the actual auction status based on the endTime
 * This ensures auctions show as ENDED once their timer expires
 */
export type AuctionStatus = "LIVE" | "UPCOMING" | "ENDED";

export function calculateAuctionStatus(endTimeMs: number | null): AuctionStatus {
  if (!endTimeMs) return "LIVE";
  
  const now = Date.now();
  
  if (now >= endTimeMs) {
    return "ENDED";
  }
  
  return "LIVE";
}

export function getTimeRemaining(endTimeMs: number | null): number {
  if (!endTimeMs) return 0;
  
  const now = Date.now();
  const remaining = Math.max(0, Math.floor((endTimeMs - now) / 1000));
  
  return remaining;
}

export function isAuctionLive(endTimeMs: number | null): boolean {
  return calculateAuctionStatus(endTimeMs) === "LIVE";
}
