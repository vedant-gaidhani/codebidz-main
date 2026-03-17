"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Lock, Globe } from "lucide-react";

interface CreateVoiceRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRoom: (visibility: "PRIVATE" | "PUBLIC") => Promise<void>;
  isLoading: boolean;
}

export function CreateVoiceRoomModal({ isOpen, onClose, onCreateRoom, isLoading }: CreateVoiceRoomModalProps) {
  const [selectedVisibility, setSelectedVisibility] = useState<"PRIVATE" | "PUBLIC" | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCreate = async () => {
    if (!selectedVisibility) return;
    await onCreateRoom(selectedVisibility);
    setSelectedVisibility(null);
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-cb-surface/40 border border-cb-border/30 rounded-2xl p-8 max-w-md w-full mx-4 backdrop-blur-sm"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bebas text-2xl text-white">CREATE VOICE ROOM</h2>
              <button
                onClick={onClose}
                disabled={isLoading}
                className="p-1 hover:bg-cb-surface/30 rounded-lg transition-colors disabled:opacity-50"
              >
                <X size={20} className="text-cb-muted" />
              </button>
            </div>

            <p className="text-cb-muted text-sm mb-6">
              Choose your room privacy setting. You can invite specific users or share the link publicly.
            </p>

            {/* Options */}
            <div className="space-y-3 mb-6">
              {/* Private Option */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedVisibility("PRIVATE")}
                disabled={isLoading}
                className={`w-full p-4 rounded-lg border-2 transition-all ${
                  selectedVisibility === "PRIVATE"
                    ? "border-cb-primary bg-cb-primary/10"
                    : "border-cb-border/30 bg-cb-core/30 hover:border-cb-border/50"
                } disabled:opacity-50`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${selectedVisibility === "PRIVATE" ? "bg-cb-primary/20" : "bg-cb-surface/30"}`}>
                    <Lock size={20} className={selectedVisibility === "PRIVATE" ? "text-cb-primary" : "text-cb-muted"} />
                  </div>
                  <div className="text-left">
                    <p className="font-dm-sans font-bold text-white">Private Room</p>
                    <p className="text-cb-muted text-xs mt-1">Only users you invite can join</p>
                  </div>
                </div>
              </motion.button>

              {/* Public Option */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedVisibility("PUBLIC")}
                disabled={isLoading}
                className={`w-full p-4 rounded-lg border-2 transition-all ${
                  selectedVisibility === "PUBLIC"
                    ? "border-[#38BDF8] bg-[#38BDF8]/10"
                    : "border-cb-border/30 bg-cb-core/30 hover:border-cb-border/50"
                } disabled:opacity-50`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${selectedVisibility === "PUBLIC" ? "bg-[#38BDF8]/20" : "bg-cb-surface/30"}`}>
                    <Globe size={20} className={selectedVisibility === "PUBLIC" ? "text-[#38BDF8]" : "text-cb-muted"} />
                  </div>
                  <div className="text-left">
                    <p className="font-dm-sans font-bold text-white">Public Room</p>
                    <p className="text-cb-muted text-xs mt-1">Share link with other bidders</p>
                  </div>
                </div>
              </motion.button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 bg-cb-surface/30 border border-cb-border/30 text-white font-bold py-2 rounded-lg hover:border-cb-border/60 transition-all disabled:opacity-50"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreate}
                disabled={!selectedVisibility || isLoading}
                className="flex-1 bg-cb-primary text-cb-core font-bold py-2 rounded-lg hover:bg-cb-primary/90 transition-all disabled:opacity-50"
              >
                {isLoading ? "Creating..." : "Create Room"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(modalContent, document.body);
}
