"use client";

import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, TrendingUp } from "lucide-react";

interface BidHistory {
  id: string;
  auctionId: string;
  auctionTitle: string;
  bidAmount: number;
  bidderName: string;
  bidderId: string;
  timestamp: any;
  status: "LIVE" | "WINNING" | "OUTBID" | "ENDED";
}

export default function OrganizerBidsPage() {
  const [bids, setBids] = useState<BidHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "LIVE" | "WINNING" | "OUTBID" | "ENDED">("ALL");
  const [totalBids, setTotalBids] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avgBidValue, setAvgBidValue] = useState(0);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);

    // Query bids where this user is the organizer
    const bidsCol = collection(db, "bids");
    const q = query(bidsCol, where("organizerId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const bidsList: BidHistory[] = [];
        let totalAmount = 0;

        snapshot.docs.forEach((doc) => {
          const data = doc.data() as any;
          bidsList.push({
            id: doc.id,
            auctionId: data.auctionId,
            auctionTitle: data.auctionTitle,
            bidAmount: data.amount,
            bidderName: data.bidderName,
            bidderId: data.bidderId,
            timestamp: data.timestamp,
            status: data.status || "LIVE",
          });
          totalAmount += data.amount || 0;
        });

        // Sort by timestamp (newest first)
        bidsList.sort(
          (a, b) =>
            (b.timestamp?.toDate?.().getTime?.() || 0) -
            (a.timestamp?.toDate?.().getTime?.() || 0)
        );

        let filtered = bidsList;
        if (filter !== "ALL") {
          filtered = bidsList.filter((b) => b.status === filter);
        }

        setBids(filtered);
        setTotalBids(bidsList.length);
        setTotalRevenue(totalAmount);
        setAvgBidValue(bidsList.length > 0 ? Math.round(totalAmount / bidsList.length) : 0);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching bids:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [filter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "LIVE":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      case "WINNING":
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "OUTBID":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "ENDED":
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp?.toDate) return "—";
    return new Date(timestamp.toDate()).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <Link href="/organizer/dashboard" className="text-yellow-400 hover:text-yellow-300 mb-4 inline-block flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Bid Tracker</h1>
          <p className="text-gray-400 text-lg">Monitor all bids placed on your items</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Total Bids</h3>
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp size={20} className="text-blue-400" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{totalBids}</p>
            <p className="text-gray-500 text-sm mt-2">bids placed on your items</p>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Total Revenue</h3>
              <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <span className="text-yellow-400 font-bold">$</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-yellow-400">${totalRevenue.toLocaleString()}</p>
            <p className="text-gray-500 text-sm mt-2">from bidding activity</p>
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg border border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-semibold">Average Bid</h3>
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <span className="text-green-400 font-bold">Ø</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-green-400">${avgBidValue.toLocaleString()}</p>
            <p className="text-gray-500 text-sm mt-2">average bid amount</p>
          </div>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex gap-3 mb-8 flex-wrap"
        >
          {(["ALL", "LIVE", "WINNING", "OUTBID", "ENDED"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 border ${
                filter === status
                  ? "bg-yellow-500 text-black border-yellow-400"
                  : "bg-slate-700 text-gray-300 border-slate-600 hover:border-yellow-400"
              }`}
            >
              {status}
            </button>
          ))}
        </motion.div>

        {/* Bids Table */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>
          </div>
        ) : bids.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-slate-800/30 rounded-lg border border-slate-700"
          >
            <p className="text-gray-400 text-lg">No bids yet</p>
          </motion.div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-4 px-6 text-gray-400 font-semibold text-sm">Item</th>
                  <th className="text-left py-4 px-6 text-gray-400 font-semibold text-sm">Bidder</th>
                  <th className="text-left py-4 px-6 text-gray-400 font-semibold text-sm">Amount</th>
                  <th className="text-left py-4 px-6 text-gray-400 font-semibold text-sm">Time</th>
                  <th className="text-left py-4 px-6 text-gray-400 font-semibold text-sm">Status</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid, index) => (
                  <motion.tr
                    key={bid.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-b border-slate-700 hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <p className="text-white font-semibold">{bid.auctionTitle}</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-gray-300">{bid.bidderName}</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-yellow-400 font-bold">${bid.bidAmount.toLocaleString()}</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-gray-400 text-sm">{formatDate(bid.timestamp)}</p>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(
                          bid.status
                        )}`}
                      >
                        {bid.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
