"use client";

import { useState, useEffect, useRef } from "react";
import { useUserStore } from "@/lib/store";
import { JitsiMeeting } from "@jitsi/react-sdk";
import { Loader2, Maximize2, Minimize2, X, Move } from "lucide-react";
import { motion, PanInfo } from "framer-motion";
import { createPortal } from "react-dom";

export function FloatingVoiceChat() {
    const { activeVoiceRoom, setActiveVoiceRoom, displayName, email } = useUserStore();
    const [isExpanded, setIsExpanded] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [position, setPosition] = useState({ x: 20, y: 20 });
    const [mounted, setMounted] = useState(false);
    
    useEffect(() => {
        setMounted(true);
    }, []);
    const constraintsRef = useRef<HTMLDivElement>(null);

    if (!activeVoiceRoom) return null;

    const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        // Keep it mostly on screen
        setPosition({
            x: Math.max(0, Math.min(window.innerWidth - 320, position.x + info.offset.x)),
            y: Math.max(0, Math.min(window.innerHeight - 400, position.y + info.offset.y))
        });
    };

    const content = (
        <motion.div
            drag
            dragMomentum={false}
            onDragEnd={handleDragEnd}
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ 
                opacity: 1, 
                scale: 1,
                y: 0,
                width: isExpanded ? 600 : 320,
                height: isExpanded ? 480 : 240,
            }}
            style={{ x: position.x, y: position.y }}
            className={`fixed top-0 left-0 z-[9999] bg-[#0A0E17] border border-cb-border shadow-[0_8px_32px_rgba(0,0,0,0.8)] rounded-xl overflow-hidden flex flex-col`}
        >
            {/* Draggable Header */}
            <div className="h-10 bg-[#050A14] border-b border-cb-border/50 flex items-center justify-between px-3 cursor-move shrink-0">
                <div className="flex items-center gap-2">
                    <Move size={14} className="text-cb-primary" />
                    <span className="font-dm-sans text-xs font-bold text-white truncate max-w-[150px]">
                        Live: {activeVoiceRoom}
                    </span>
                </div>
                
                <div className="flex items-center gap-2" onPointerDownCapture={(e) => e.stopPropagation()}>
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-1 hover:bg-white/10 rounded text-cb-muted hover:text-white transition-colors"
                    >
                        {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                    </button>
                    <button 
                        onClick={() => setActiveVoiceRoom(null)}
                        className="p-1 hover:bg-cb-danger/20 rounded text-cb-muted hover:text-cb-danger transition-colors"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>

            {/* Jitsi Content */}
            <div className="flex-1 relative bg-[#050A14]" onPointerDownCapture={(e) => e.stopPropagation()}>
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050A14]">
                        <Loader2 size={24} className="text-cb-primary animate-spin mb-2" />
                        <span className="text-[10px] text-cb-muted uppercase tracking-widest">Connecting...</span>
                    </div>
                )}
                <JitsiMeeting
                    domain="meet.jit.si"
                    roomName={activeVoiceRoom}
                    configOverwrite={{
                        startWithAudioMuted: false,
                        startWithVideoMuted: true,
                        requireDisplayName: true,
                        prejoinPageEnabled: false,
                        disableDeepLinking: true,
                    }}
                    interfaceConfigOverwrite={{
                        DISABLE_VIDEO_BACKGROUND: true,
                        TOOLBAR_BUTTONS: [
                            'microphone', 'camera', 'chat', 'settings', 'hangup'
                        ],
                    }}
                    userInfo={{
                        displayName: displayName || "Bidder",
                        email: email || "",
                    }}
                    onApiReady={(externalApi) => {
                        setIsLoading(false);
                        externalApi.on('videoConferenceLeft', () => {
                            setActiveVoiceRoom(null);
                        });
                    }}
                    getIFrameRef={(iframeRef) => {
                        iframeRef.style.height = '100%';
                        iframeRef.style.width = '100%';
                        iframeRef.style.border = 'none';
                    }}
                />
            </div>
        </motion.div>
    );

    // Only render on client to avoid hydration mismatch with Portals
    if (!mounted || typeof window === 'undefined') return null;
    return createPortal(content, document.body);
}
