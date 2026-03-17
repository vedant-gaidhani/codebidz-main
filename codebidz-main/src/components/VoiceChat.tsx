"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { PhoneCall, X, Copy, Check, Users, Loader2 } from "lucide-react";
import { useUserStore } from "@/lib/store";
import { auth } from "@/lib/firebase";
import { 
  VoiceRoom, 
  subscribeToAuctionVoiceRooms, 
  createVoiceRoom,
  joinVoiceRoom,
  leaveVoiceRoom,
  closeVoiceRoom
} from "@/lib/voice";
import { CreateVoiceRoomModal } from "@/components/CreateVoiceRoomModal";
import { ActiveVoiceRoomsPanel } from "@/components/ActiveVoiceRoomsPanel";
import toast from "react-hot-toast";

interface VoiceChatProps {
  auctionId: string;
  auctionTitle: string;
}

export function VoiceChat({ auctionId, auctionTitle }: VoiceChatProps) {
  const { setActiveVoiceRoom } = useUserStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRooms, setShowRooms] = useState(false);
  const [activeRooms, setActiveRooms] = useState<VoiceRoom[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!auctionId) return;

    unsubscribeRef.current = subscribeToAuctionVoiceRooms(auctionId, (rooms) => {
      setActiveRooms(rooms);
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [auctionId]);

  const handleCreateRoom = async (visibility: "PRIVATE" | "PUBLIC") => {
    if (!auth.currentUser) {
      toast.error("You must be logged in");
      return;
    }

    setIsCreating(true);
    try {
      const newRoom = await createVoiceRoom({
        auctionId,
        auctionTitle,
        ownerId: auth.currentUser.uid,
        ownerHandle: auth.currentUser.displayName || "Anonymous",
        visibility,
      });

      toast.success(`${visibility === "PRIVATE" ? "Private" : "Public"} room created!`);
      setShowCreateModal(false);

      // Join the room
      await joinVoiceRoom({
        roomId: newRoom.id,
        userId: auth.currentUser.uid,
        userHandle: auth.currentUser.displayName || "Anonymous",
      });

      // Redirect to the actual voice room interface
      setActiveVoiceRoom(newRoom.roomName);

    } catch (error: any) {
      console.error("Error creating room:", error);
      toast.error("Failed to create voice room");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Voice Chat Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowCreateModal(true)}
        disabled={isCreating}
        className="w-full bg-gradient-to-r from-cb-primary/20 to-[#38BDF8]/20 border border-cb-primary/50 hover:border-cb-primary text-cb-primary font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isCreating ? (
          <><Loader2 size={18} className="animate-spin" /> Creating...</>
        ) : (
          <><PhoneCall size={18} /> Start Voice Chat</>
        )}
      </motion.button>

      {/* Active Rooms Counter */}
      {activeRooms.length > 0 && (
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setShowRooms(!showRooms)}
          className="w-full bg-cb-surface/30 border border-cb-border/30 hover:border-cb-border/60 py-2 rounded-lg transition-all flex items-center justify-between px-4 text-sm"
        >
          <div className="flex items-center gap-2 text-cb-primary">
            <Users size={16} />
            <span className="font-dm-sans font-bold">{activeRooms.length} Active Room{activeRooms.length !== 1 ? "s" : ""}</span>
          </div>
          <div className="w-2 h-2 bg-cb-danger rounded-full animate-pulse" />
        </motion.button>
      )}

      {/* Active Rooms Panel */}
      <AnimatePresence>
        {showRooms && activeRooms.length > 0 && (
          <ActiveVoiceRoomsPanel rooms={activeRooms} onClose={() => setShowRooms(false)} />
        )}
      </AnimatePresence>

      {/* Create Room Modal */}
      <CreateVoiceRoomModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateRoom={handleCreateRoom}
        isLoading={isCreating}
      />
    </div>
  );
}
