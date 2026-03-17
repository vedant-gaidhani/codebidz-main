import { toast } from "react-hot-toast";

type ToastType = "OUTBID" | "BID_PLACED" | "WON" | "CREDITS";

interface CustomToastConfig {
    id?: string;
    message: string;
    type: ToastType;
}

const toastStyles: Record<ToastType, { border: string; icon: string; duration: number }> = {
    OUTBID: { border: "border-l-[#FF3B3B]", icon: "🔥", duration: 4000 },
    BID_PLACED: { border: "border-l-[#22C55E]", icon: "✓", duration: 3000 },
    WON: { border: "border-l-[#FFD700]", icon: "🏆", duration: 8000 },
    CREDITS: { border: "border-l-[#38BDF8]", icon: "💳", duration: 3000 }
};

export const showCustomToast = ({ message, type, id }: CustomToastConfig) => {
    const config = toastStyles[type];

    toast.custom((t) => (
        <div
            className={`
                ${t.visible ? 'animate-enter' : 'animate-leave'} 
                max-w-sm w-full bg-[#0D1526] shadow-2xl rounded-r-lg pointer-events-auto flex ring-1 ring-cb-border border-l-4 ${config.border}
            `}
        >
            <div className="flex-1 w-0 p-4 leading-tight">
                <div className="flex items-start">
                    <div className="flex-shrink-0 pt-0.5 text-xl">
                        {config.icon}
                    </div>
                    <div className="ml-3 flex-1">
                        <p className="text-sm font-dm-sans text-white font-medium">
                            {message}
                        </p>
                    </div>
                </div>
            </div>
            <div className="flex border-l border-cb-border">
                <button
                    onClick={() => toast.dismiss(t.id)}
                    className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex flex-col items-center justify-center text-xs font-dm-sans font-bold uppercase tracking-widest text-cb-muted hover:text-white transition-colors"
                >
                    Dismiss
                </button>
            </div>
        </div>
    ), {
        id,
        duration: config.duration
    });
};
