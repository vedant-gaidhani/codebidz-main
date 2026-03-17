import { create } from 'zustand';

interface CelebrationData {
    isOpen: boolean;
    itemName: string;
    imageUrl: string;
    winningBid: number;
}

interface UserStore {
    // Auth-linked state
    uid: string;
    displayName: string;
    email: string;
    balance: number;
    role: 'bidder' | 'organizer';
    // Balance helpers
    decreaseBalance: (amount: number) => void;
    increaseBalance: (amount: number) => void;
    celebration: CelebrationData;
    triggerCelebration: (data: Omit<CelebrationData, 'isOpen'>) => void;
    closeCelebration: () => void;
    // Voice chat
    activeVoiceRoom: string | null;
    setActiveVoiceRoom: (room: string | null) => void;
}

export const useUserStore = create<UserStore>((set) => ({
    uid: '',
    displayName: '',
    email: '',
    balance: 0,
    role: 'bidder',
    decreaseBalance: (amount) => set((state) => ({ balance: state.balance - amount })),
    increaseBalance: (amount) => set((state) => ({ balance: state.balance + amount })),
    celebration: {
        isOpen: false,
        itemName: "",
        imageUrl: "",
        winningBid: 0
    },
    triggerCelebration: (data) => set({ celebration: { isOpen: true, ...data } }),
    closeCelebration: () => set((state) => ({ celebration: { ...state.celebration, isOpen: false } })),
    activeVoiceRoom: null,
    setActiveVoiceRoom: (room) => set({ activeVoiceRoom: room }),
}));

