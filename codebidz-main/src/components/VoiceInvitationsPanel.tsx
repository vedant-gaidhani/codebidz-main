"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Bell, X, CheckCircle2, XCircle, Loader2, Phone } from "lucide-react";
import { auth } from "@/lib/firebase";
import { VoiceInvite, subscribeToVoiceInvites, respondToVoiceInvite, getAuctionVoiceRooms, joinVoiceRoom } from "@/lib/voice";
import toast from "react-hot-toast";

interface VoiceInvitationsPanelProps {
  auctionId: string;
}

export function VoiceInvitationsPanel({ auctionId }: VoiceInvitationsPanelProps) {
  const [invites, setInvites] = useState<VoiceInvite[]>([]);
  const [showPanel, setShowPanel] = useState(false);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const currentUserId = auth.currentUser?.uid;

  useEffect(() => {
    if (!currentUserId) return;

    unsubscribeRef.current = subscribeToVoiceInvites(currentUserId, (newInvites) => {
      setInvites(newInvites.filter((inv) => inv.auctionId === auctionId));
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [currentUserId, auctionId]);

  const handleAccept = async (invite: VoiceInvite) => {
    if (!currentUserId || !auth.currentUser) return;

    setRespondingTo(invite.id);
    try {
      // Get the room details
      const rooms = await getAuctionVoiceRooms(auctionId);
      const room = rooms.find((r) => r.id === invite.roomId);

      if (!room) {
        toast.error("Room not found");
        return;
      }

      // Accept the invite and join the room
      await respondToVoiceInvite({
        inviteId: invite.id,
        roomId: invite.roomId,
        newStatus: "ACCEPTED",
        currentUserId,
        currentUserHandle: auth.currentUser.displayName || "Anonymous",
      });

      // Open Jitsi room
      window.open(`https://meet.jit.si/${room.roomName}`, "_blank");
      toast.success("Joined voice room!");

      // Remove from list
      setInvites(invites.filter((i) => i.id !== invite.id));
    } catch (error: any) {
      console.error("Error accepting invite:", error);
      toast.error("Failed to join voice room");
    } finally {
      setRespondingTo(null);
    }
  };

  const handleReject = async (invite: VoiceInvite) => {
    if (!currentUserId) return;

    setRespondingTo(invite.id);
    try {
      await respondToVoiceInvite({
        inviteId: invite.id,
        roomId: invite.roomId,
        newStatus: "REJECTED",
        currentUserId,
        currentUserHandle: auth.currentUser?.displayName || "Anonymous",
      });

      toast.success("Invitation declined");
      setInvites(invites.filter((i) => i.id !== invite.id));
    } catch (error: any) {
      console.error("Error rejecting invite:", error);
      toast.error("Failed to decline invitation");
    } finally {
      setRespondingTo(null);
    }
  };

  if (invites.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Floating Bell Icon */}
      <AnimatePresence>
        {!showPanel && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowPanel(true)}
            className="relative w-14 h-14 bg-cb-primary rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
          >
            <Bell size={24} className="text-cb-core" />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-cb-danger rounded-full flex items-center justify-center text-xs font-bold text-white"
            >
              {invites.length}
            </motion.div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Invitations Panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="absolute bottom-16 right-0 w-80 bg-cb-surface/40 border border-cb-border/30 rounded-2xl p-4 backdrop-blur-sm shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-dm-sans font-bold text-white">Voice Invitations</h3>
              <button
                onClick={() => setShowPanel(false)}
                className="p-1 hover:bg-cb-surface/30 rounded-lg transition-colors"
              >
                <X size={18} className="text-cb-muted" />
              </button>
            </div>

            {/* Invites List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {invites.map((invite) => (
                <motion.div
                  key={invite.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-cb-core/30 border border-cb-border/20 rounded-lg p-3"
                >
                  <p className="text-sm text-white mb-2">
                    <span className="font-bold text-cb-primary">{invite.fromUserHandle}</span> invited you to a voice room
                  </p>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAccept(invite)}
                      disabled={respondingTo === invite.id}
                      className="flex-1 bg-green-500/20 border border-green-500/30 text-green-400 hover:border-green-500/50 text-xs font-bold py-2 rounded transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                      {respondingTo === invite.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={12} />
                      )}
                      Accept
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleReject(invite)}
                      disabled={respondingTo === invite.id}
                      className="flex-1 bg-cb-danger/20 border border-cb-danger/30 text-cb-danger hover:border-cb-danger/50 text-xs font-bold py-2 rounded transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                      {respondingTo === invite.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <XCircle size={12} />
                      )}
                      Decline
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
