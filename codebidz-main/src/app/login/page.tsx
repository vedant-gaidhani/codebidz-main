"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Eye, EyeOff, Mail, Lock, User as UserIcon, HammerIcon } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile, onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useUserStore } from "@/lib/store";

const HammerHero = dynamic(() => import("@/components/HammerHero").then(m => m.HammerHero), { ssr: false });

export default function LoginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<"login" | "register">("login");
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [registerRole, setRegisterRole] = useState<"bidder" | "organizer">("bidder");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pendingGoogleUser, setPendingGoogleUser] = useState<null | { uid: string; email?: string | null; displayName?: string | null }>(null);
    const [showGoogleRolePicker, setShowGoogleRolePicker] = useState(false);

    // Redirect already-logged-in users
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (user) => {
            if (user) {
                try {
                    const snap = await getDoc(doc(db, "users", user.uid));
                    const data = snap.exists() ? (snap.data() as any) : null;
                    const role = data?.role === "organizer" ? "organizer" : "bidder";
                    router.replace(role === "organizer" ? "/organizer/dashboard" : "/");
                } catch {
                    router.replace("/");
                }
            }
        });
        return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleAuthSuccess = async (uid: string) => {
        try {
            const snap = await getDoc(doc(db, "users", uid));
            if (snap.exists()) {
                const data = snap.data() as { balance?: number; role?: "bidder" | "organizer" };
                useUserStore.setState({
                    balance: typeof data.balance === "number" ? data.balance : 0,
                    role: data.role === "organizer" ? "organizer" : "bidder",
                });
            }
        } catch {
            // Ignore, AuthInitializer will normalise on next change
        }
    };

    const routeByRole = (role: "bidder" | "organizer") => {
        router.push(role === "organizer" ? "/organizer/dashboard" : "/");
    };

    const handleSubmit = async () => {
        setError(null);
        if (!email || !password || (mode === "register" && !name)) {
            setError("Please fill in all required fields.");
            return;
        }

        try {
            setLoading(true);
            if (mode === "register") {
                const cred = await createUserWithEmailAndPassword(auth, email, password);
                const displayName = name.trim();
                if (displayName) {
                    await updateProfile(cred.user, { displayName });
                }
                await setDoc(doc(db, "users", cred.user.uid), {
                    uid: cred.user.uid,
                    email,
                    displayName: displayName || email,
                    handle: (displayName || email).toLowerCase().replace(/\s/g, "_"),
                    role: registerRole,
                    balance: 25000,
                    createdAt: serverTimestamp(),
                });
                await handleAuthSuccess(cred.user.uid);
                routeByRole(registerRole);
                return;
            } else {
                const cred = await signInWithEmailAndPassword(auth, email, password);
                await handleAuthSuccess(cred.user.uid);
            }
            // Existing users route based on Firestore role (if available)
            try {
                const snap = await getDoc(doc(db, "users", auth.currentUser?.uid || ""));
                const data = snap.exists() ? (snap.data() as any) : null;
                const role = (data?.role === "organizer" ? "organizer" : "bidder") as "bidder" | "organizer";
                routeByRole(role);
            } catch {
                router.push("/");
            }
        } catch (err: any) {
            setError(err.message || "Authentication failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError(null);
        try {
            setLoading(true);
            const provider = new GoogleAuthProvider();
            const cred = await signInWithPopup(auth, provider);
            const user = cred.user;
            const userRef = doc(db, "users", user.uid);
            const snap = await getDoc(userRef);
            if (!snap.exists()) {
                // Ask for role one-time on first Google sign-in
                setPendingGoogleUser({ uid: user.uid, email: user.email, displayName: user.displayName });
                setShowGoogleRolePicker(true);
                return;
            }
            await handleAuthSuccess(user.uid);
            const data = snap.data() as any;
            const role = (data?.role === "organizer" ? "organizer" : "bidder") as "bidder" | "organizer";
            routeByRole(role);
        } catch (err: any) {
            setError(err.message || "Google sign-in failed.");
        } finally {
            setLoading(false);
        }
    };

    const completeGoogleFirstRun = async (role: "bidder" | "organizer") => {
        if (!pendingGoogleUser) return;
        setError(null);
        setLoading(true);
        try {
            const userRef = doc(db, "users", pendingGoogleUser.uid);
            await setDoc(userRef, {
                uid: pendingGoogleUser.uid,
                email: pendingGoogleUser.email,
                displayName: pendingGoogleUser.displayName || pendingGoogleUser.email,
                handle: (pendingGoogleUser.displayName || pendingGoogleUser.email || "").toLowerCase().replace(/\s/g, "_"),
                role,
                balance: 25000,
                createdAt: serverTimestamp(),
            });
            await handleAuthSuccess(pendingGoogleUser.uid);
            setShowGoogleRolePicker(false);
            setPendingGoogleUser(null);
            routeByRole(role);
        } catch (err: any) {
            setError(err.message || "Failed to finish Google sign-in.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex">
            {/* LEFT — 3D Hero (hidden on mobile) */}
            <div className="hidden lg:flex flex-1 relative bg-[#030810] items-center justify-center overflow-hidden">
                {/* Ambient glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cb-primary/15 rounded-full blur-[100px] pointer-events-none" />

                <HammerHero />

                {/* Overlay text */}
                <div className="absolute bottom-16 left-0 right-0 text-center z-10 px-8">
                    <h2 className="font-bebas text-5xl text-white tracking-widest leading-none">
                        THE <span className="text-cb-primary drop-shadow-[0_0_20px_rgba(0,229,255,0.5)]">ARENA</span>
                    </h2>
                    <p className="font-dm-sans text-cb-muted text-sm tracking-[0.25em] uppercase mt-2">
                        Where every second counts
                    </p>
                </div>
            </div>

            {/* RIGHT — Auth Card */}
            <div className="flex-1 flex items-center justify-center p-6 relative bg-[#050A14]">
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-5"
                    style={{
                        backgroundImage: `radial-gradient(circle at 1px 1px, #00E5FF 1px, transparent 0)`,
                        backgroundSize: "40px 40px"
                    }}
                />

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 w-full max-w-md"
                >
                    {/* Logo */}
                    <Link href="/" className="block text-center mb-10">
                        <span className="font-bebas text-4xl tracking-widest text-white drop-shadow-[0_0_15px_rgba(0,229,255,0.4)]">
                            CODE<span className="text-cb-primary">BIDZ</span>
                        </span>
                        <p className="font-dm-sans text-xs text-cb-muted tracking-[0.25em] uppercase mt-1">High-Stakes Digital Luxury</p>
                    </Link>

                    {/* Mode Toggle */}
                    <div className="flex bg-white/5 border border-cb-border/40 rounded-full p-1 mb-8">
                        {(["login", "register"] as const).map((m) => (
                            <button
                                key={m}
                                onClick={() => setMode(m)}
                                className={`flex-1 py-2 rounded-full font-dm-sans text-xs uppercase tracking-widest font-bold transition-all duration-300 ${mode === m
                                        ? "bg-cb-primary text-[#050A14] shadow-[0_0_15px_rgba(0,229,255,0.4)]"
                                        : "text-cb-muted hover:text-white"
                                    }`}
                            >
                                {m === "login" ? "Sign In" : "Register"}
                            </button>
                        ))}
                    </div>

                    {/* Card */}
                    <div className="bg-[#0D1526]/80 backdrop-blur-xl border border-[#1E3A5F] rounded-3xl p-8 shadow-2xl shadow-black/40">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={mode}
                                initial={{ opacity: 0, x: mode === "login" ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: mode === "login" ? 20 : -20 }}
                                transition={{ duration: 0.25 }}
                                className="space-y-4"
                            >
                                <h3 className="font-bebas text-3xl text-white tracking-widest mb-6">
                                    {mode === "login" ? "WELCOME BACK" : "JOIN THE ARENA"}
                                </h3>

                                {mode === "register" && (
                                    <div className="space-y-1.5">
                                        <label className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold">Username</label>
                                        <div className="relative">
                                            <UserIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-cb-muted" />
                                            <input
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="agent_7"
                                                className="w-full bg-white/5 border border-cb-border focus:border-cb-primary/60 focus:shadow-[0_0_15px_rgba(0,229,255,0.15)] text-white font-dm-sans text-sm pl-10 pr-4 py-3 rounded-xl outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                )}

                                {mode === "register" && (
                                    <div className="space-y-2">
                                        <label className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold">Register As</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setRegisterRole("bidder")}
                                                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all ${registerRole === "bidder"
                                                    ? "bg-cyan-500 text-[#050A14] border-cyan-400 shadow-[0_0_18px_rgba(6,182,212,0.25)]"
                                                    : "bg-white/5 text-cb-muted border-white/10 hover:border-white/20 hover:text-white"
                                                    }`}
                                            >
                                                Bidder
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRegisterRole("organizer")}
                                                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all ${registerRole === "organizer"
                                                    ? "bg-purple-500 text-white border-purple-400 shadow-[0_0_18px_rgba(168,85,247,0.25)]"
                                                    : "bg-white/5 text-cb-muted border-white/10 hover:border-white/20 hover:text-white"
                                                    }`}
                                            >
                                                Organizer
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-1.5">
                                    <label className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold">Email</label>
                                    <div className="relative">
                                        <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-cb-muted" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="agent@codebidz.io"
                                            className="w-full bg-white/5 border border-cb-border focus:border-cb-primary/60 focus:shadow-[0_0_15px_rgba(0,229,255,0.15)] text-white font-dm-sans text-sm pl-10 pr-4 py-3 rounded-xl outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold">Password</label>
                                    <div className="relative">
                                        <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-cb-muted" />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-white/5 border border-cb-border focus:border-cb-primary/60 focus:shadow-[0_0_15px_rgba(0,229,255,0.15)] text-white font-dm-sans text-sm pl-10 pr-10 py-3 rounded-xl outline-none transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-cb-muted hover:text-white transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                        </button>
                                    </div>
                                </div>

                                {error && (
                                    <p className="text-xs text-red-400 font-dm-sans">{error}</p>
                                )}

                                <motion.button
                                    whileHover={{ scale: loading ? 1 : 1.02 }}
                                    whileTap={{ scale: loading ? 1 : 0.98 }}
                                    disabled={loading}
                                    onClick={handleSubmit}
                                    className="w-full mt-4 py-3.5 rounded-xl font-bebas text-lg tracking-widest border border-cb-primary text-cb-primary hover:bg-cb-primary hover:text-[#050A14] hover:shadow-[0_0_30px_rgba(0,229,255,0.5)] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {loading ? "PROCESSING..." : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
                                </motion.button>

                                <button
                                    type="button"
                                    onClick={handleGoogleSignIn}
                                    disabled={loading}
                                    className="w-full mt-3 py-3.5 rounded-xl font-dm-sans text-xs tracking-widest bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <span className="w-4 h-4 rounded-full bg-white" />
                                    CONTINUE WITH GOOGLE
                                </button>

                                {mode === "login" && (
                                    <p className="text-center font-dm-sans text-xs text-cb-muted mt-2">
                                        <a href="#" className="hover:text-cb-primary transition-colors">Forgot password?</a>
                                    </p>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Google first-run role picker */}
                    <AnimatePresence>
                        {showGoogleRolePicker && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
                            >
                                <motion.div
                                    initial={{ scale: 0.96, opacity: 0, y: 12 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.96, opacity: 0, y: 12 }}
                                    className="w-full max-w-md bg-[#0D1526] border border-white/10 rounded-3xl p-7 shadow-2xl"
                                >
                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">One-time setup</p>
                                    <h3 className="font-bebas text-3xl tracking-widest text-white mt-2">CHOOSE YOUR ROLE</h3>
                                    <p className="text-sm text-gray-400 mt-2">
                                        This determines which dashboard you land on after login.
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 mt-6">
                                        <button
                                            type="button"
                                            onClick={() => completeGoogleFirstRun("bidder")}
                                            disabled={loading}
                                            className="px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest bg-cyan-500 text-[#050A14] hover:bg-cyan-400 disabled:opacity-60"
                                        >
                                            Bidder
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => completeGoogleFirstRun("organizer")}
                                            disabled={loading}
                                            className="px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-60"
                                        >
                                            Organizer
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowGoogleRolePicker(false);
                                            setPendingGoogleUser(null);
                                        }}
                                        className="w-full mt-4 px-4 py-2.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10"
                                    >
                                        Cancel
                                    </button>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <p className="text-center font-dm-sans text-xs text-cb-muted mt-6">
                        By continuing, you agree to CodeBidz&apos;s{" "}
                        <a href="#" className="text-cb-primary hover:underline">Terms of Service</a>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
