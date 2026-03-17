"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const data = snap.data() as { balance?: number; role?: "bidder" | "organizer"; displayName?: string; email?: string };
            useUserStore.setState({
              uid: user.uid,
              displayName: data.displayName || user.displayName || user.email || "Agent",
              email: data.email || user.email || "",
              balance: typeof data.balance === "number" ? data.balance : 0,
              role: (data.role === "organizer" ? "organizer" : "bidder"),
            });
          } else {
            useUserStore.setState({
              uid: user.uid,
              displayName: user.displayName || user.email || "Agent",
              email: user.email || "",
              balance: 0,
              role: "bidder",
            });
          }
        } catch {
          useUserStore.setState({
            uid: user.uid,
            displayName: user.displayName || user.email || "Agent",
            email: user.email || "",
            balance: 0,
            role: "bidder",
          });
        }
      } else {
        useUserStore.setState({ uid: "", displayName: "", email: "", balance: 0, role: "bidder" });
      }
    });

    return () => unsub();
  }, []);

  return <>{children}</>;
}
