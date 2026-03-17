"use client";

import { motion } from "framer-motion";
import { useState, useCallback } from "react";
import { Copy, Check, Users, Lock, Globe, Phone, X } from "lucide-react";
import { VoiceRoom, joinVoiceRoom, leaveVoiceRoom } from "@/lib/voice";
import { auth } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";
import toast from "react-hot-toast";

interface ActiveVoiceRoomsPanelProps {
  rooms: VoiceRoom[];
  onClose: () => void;
}

export function ActiveVoiceRoomsPanel({ rooms, onClose }: ActiveVoiceRoomsPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [joiningRoomId, setJoiningRoomId] = useState<string | null>(null);
  const { setActiveVoiceRoom } = useUserStore();
  const currentUserId = auth.currentUser?.uid;

  const copyToClipboard = useCallback((text: string, roomId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(roomId);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const handleJoinRoom = async (room: VoiceRoom) => {
    if (!currentUserId || !auth.currentUser) return;

    setJoiningRoomId(room.id);
    try {
      // Check if already in room
      if (room.participantIds.includes(currentUserId)) {
        // Open Jitsi room directly internally
        setActiveVoiceRoom(room.roomName);
        toast.success("Opening voice room...");
        return;
      }

      // Join the room
      await joinVoiceRoom({
        roomId: room.id,
        userId: currentUserId,
        userHandle: auth.currentUser.displayName || "Anonymous",
      });

      // Open internal Jitsi room
      setActiveVoiceRoom(room.roomName);
      toast.success("Joined room! Opening voice chat...");
    } catch (error: any) {
      console.error("Error joining room:", error);
      toast.error("Failed to join room");
    } finally {
      setJoiningRoomId(null);
    }
  };

  const handleLeaveRoom = async (room: VoiceRoom) => {
    if (!currentUserId || !auth.currentUser) return;

    try {
      if (room.participantIds.includes(currentUserId)) {
        await leaveVoiceRoom({
          roomId: room.id,
          userId: currentUserId,
          userHandle: auth.currentUser.displayName || "Anonymous",
        });
        toast.success("Left room");
      }
    } catch (error: any) {
      console.error("Error leaving room:", error);
      toast.error("Failed to leave room");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-6 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-dm-sans font-bold text-white text-lg">Active Voice Rooms</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-cb-surface/30 rounded-lg transition-colors"
        >
          <X size={18} className="text-cb-muted" />
        </button>
      </div>

      {/* Rooms List */}
      <div className="space-y-3">
        {rooms.map((room) => {
          const isUserInRoom = currentUserId && room.participantIds.includes(currentUserId);

          return (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-cb-core/30 border border-cb-border/20 rounded-lg p-4"
            >
              {/* Room Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <p className="font-dm-sans font-bold text-white">{room.auctionTitle}</p>
                  <p className="text-cb-muted text-xs mt-1">
                    Hosted by {room.ownerHandle}
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-cb-surface/30 px-2 py-1 rounded text-xs text-cb-muted">
                  {room.visibility === "PRIVATE" ? (
                    <><Lock size={12} /> Private</>
                  ) : (
                    <><Globe size={12} /> Public</>
                  )}
                </div>
              </div>

              {/* Participants */}
              <div className="flex items-center gap-2 mb-3 text-sm text-cb-muted">
                <Users size={14} />
                <span>{room.participantIds.length} participant{room.participantIds.length !== 1 ? "s" : ""}</span>
              </div>

              {/* Shareable Link */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => copyToClipboard(room.shareableLink, room.id)}
                className="w-full bg-cb-surface/50 hover:bg-cb-surface/70 border border-cb-border/30 rounded px-3 py-2 text-xs font-mono text-cb-muted mb-3 transition-all flex items-center justify-between group"
              >
                <span className="truncate">{room.shareableLink}</span>
                {copiedId === room.id ? (
                  <Check size={14} className="text-green-400 flex-shrink-0 ml-2" />
                ) : (
                  <Copy size={14} className="text-cb-muted group-hover:text-cb-primary flex-shrink-0 ml-2" />
                )}
              </motion.button>

              {/* Action Buttons */}
              <div className="flex gap-2">
                {isUserInRoom ? (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleJoinRoom(room)}
                      disabled={joiningRoomId === room.id}
                      className="flex-1 bg-cb-primary/20 border border-cb-primary/30 text-cb-primary hover:border-cb-primary/50 font-bold py-2 rounded text-sm transition-all disabled:opacity-50"
                    >
                      {joiningRoomId === room.id ? "Opening..." : "Open Room"}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleLeaveRoom(room)}
                      className="flex-1 bg-cb-danger/10 border border-cb-danger/30 text-cb-danger hover:border-cb-danger/50 font-bold py-2 rounded text-sm transition-all"
                    >
                      Leave
                    </motion.button>
                  </>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleJoinRoom(room)}
                    disabled={joiningRoomId === room.id}
                    className="w-full bg-cb-primary text-cb-core hover:bg-cb-primary/90 font-bold py-2 rounded text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Phone size={14} />
                    {joiningRoomId === room.id ? "Joining..." : "Join Room"}
                  </motion.button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
