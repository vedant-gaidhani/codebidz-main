"use client";

import { useEffect, useRef } from "react";

const JITSI_DOMAIN = "meet.jit.si";

interface AdvisoryRoomProps {
  roomName: string;
}

export function AdvisoryRoom({ roomName }: AdvisoryRoomProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<any>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const maybeInit = () => {
      const JitsiMeetExternalAPI = (window as any).JitsiMeetExternalAPI;
      if (!JitsiMeetExternalAPI) return;

      apiRef.current = new JitsiMeetExternalAPI(JITSI_DOMAIN, {
        roomName,
        parentNode: container,
        width: "100%",
        height: 420,
        configOverwrite: {
          prejoinPageEnabled: false,
        },
        interfaceConfigOverwrite: {
          TOOLBAR_BUTTONS: [
            "microphone",
            "camera",
            "desktop",
            "hangup",
            "chat",
            "tileview",
            "settings",
          ],
        },
      });
    };

    // script may load after this component mounts
    if ((window as any).JitsiMeetExternalAPI) {
      maybeInit();
    } else {
      const interval = setInterval(() => {
        if ((window as any).JitsiMeetExternalAPI) {
          clearInterval(interval);
          maybeInit();
        }
      }, 500);
      return () => clearInterval(interval);
    }

    return () => {
      if (apiRef.current) {
        apiRef.current.dispose();
      }
    };
  }, [roomName]);

  return <div ref={containerRef} className="w-full h-[420px] rounded-2xl overflow-hidden border border-white/10 bg-black/40" />;
}

