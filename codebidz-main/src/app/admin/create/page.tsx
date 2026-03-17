"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { Sparkles, Upload, Calendar, Clock, Tag, DollarSign, Hash, CheckCircle2, Loader2 } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

const CATEGORIES = ["Sneakers", "Watches", "Electronics", "Jewelry", "Collectibles", "Art", "Tech"];

const AI_DESCRIPTIONS: Record<string, string> = {
    "Sneakers": "A museum-grade collector's piece that redefines sneaker culture. This pair carries decades of legacy in every stitch — from the premium full-grain leather upper to the original outsole tooling. Graded PSA 9.5, complete with the original box, hang tags, receipt, and certificate of authenticity. An investment disguised as footwear.",
    "Watches": "Precision-engineered to last a lifetime and beyond. This timepiece represents the pinnacle of horological craft — an automatic movement beating at 28,800 vph, 72-hour power reserve, sapphire crystal exhibition caseback. Full set including original box, warranty card, swing tags, and additional links. Completely unworn, stickers intact.",
    "Electronics": "The apex of portable computing. This machine is configured at peak spec — processor, unified memory, and storage maxed out from the factory. Sealed box, never activated. Ships in original retail packaging with all included accessories. A powerhouse that doesn't compromise.",
    "Jewelry": "Ethically sourced and independently certified, this gem commands attention in any room. The stone is GIA-certified with exceptional cut, color, and clarity grades. Set in 18k white gold with micro-pavé side stones. Includes original jeweler's box, certification documents, and appraisal report.",
    "Collectibles": "An artifact of cultural history — not a replica, not a re-issue, but an original. Provenance is fully documented with signed letter of authenticity, original receipts, and third-party grading. Only 50 were ever made. This is the last one in private hands.",
    "Art": "A singular work that transcends medium. Created at the height of the artist's career, this piece has exhibited at three international venues before entering private collection. Signed and dated on verso, archival framing included. Certificate of authenticity from the estate. An intellectual and emotional investment.",
    "Tech": "Engineering at its absolute ceiling. This device was manufactured in a limited run for a flagship launch event and was never made available for consumer purchase. Internal components are one generation ahead of what's publicly available. Sealed original retail packaging. A collector's dream for technology enthusiasts.",
};

// Typewriter hook
function useTypewriter(text: string, speed = 18) {
    const [displayed, setDisplayed] = useState("");
    const [done, setDone] = useState(false);
    const rafRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        setDisplayed("");
        setDone(false);
        let i = 0;
        const type = () => {
            if (i < text.length) {
                setDisplayed(text.slice(0, i + 1));
                i++;
                rafRef.current = setTimeout(type, speed);
            } else {
                setDone(true);
            }
        };
        rafRef.current = setTimeout(type, 80);
        return () => { if (rafRef.current) clearTimeout(rafRef.current); };
    }, [text, speed]);

    return { displayed, done };
}

export default function CreateAuction() {
    const [form, setForm] = useState({
        title: "",
        category: CATEGORIES[0],
        startingBid: "",
        imageUrl: "",
        endDate: "",
        endTime: "",
        description: "",
    });
    const [aiLoading, setAiLoading] = useState(false);
    const [aiText, setAiText] = useState("");
    const [typingActive, setTypingActive] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [imageError, setImageError] = useState(false);
    const { displayed } = useTypewriter(typingActive ? aiText : "", 14);

    // Sync typed output to form
    useEffect(() => {
        if (typingActive) setForm(f => ({ ...f, description: displayed }));
    }, [displayed, typingActive]);

    const handleAI = async () => {
        setAiLoading(true);
        setTypingActive(false);
        await new Promise(r => setTimeout(r, 1800));
        const text = AI_DESCRIPTIONS[form.category] || AI_DESCRIPTIONS["Collectibles"];
        setAiText(text);
        setAiLoading(false);
        setTypingActive(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const user = auth.currentUser;
        if (!user) {
            toast.error("Please log in as an organizer.");
            return;
        }
        setSubmitting(true);
        try {
            const endDateTime = new Date(`${form.endDate}T${form.endTime}:00`);
            await addDoc(collection(db, "auctions"), {
                title: form.title,
                description: form.description,
                category: form.category,
                imageUrl: form.imageUrl,
                startingBid: Number(form.startingBid),
                currentBid: Number(form.startingBid),
                highestBidder: null,
                highestBidderId: null,
                status: "LIVE",
                endTime: Timestamp.fromDate(endDateTime),
                ownerOrganizerId: user.uid,
                eventId: null,
                createdAt: Timestamp.now(),
            });
            setSubmitted(true);
            toast.success("Auction created successfully!");
            setTimeout(() => setSubmitted(false), 3000);
        } catch (err) {
            console.error(err);
            toast.error("Failed to create auction.");
        } finally {
            setSubmitting(false);
        }
    };

    const inputClass = "w-full bg-[#0a1220] border border-cb-border/40 rounded-xl px-4 py-3 font-dm-sans text-sm text-white placeholder:text-cb-muted/50 focus:outline-none focus:border-cb-primary/60 focus:ring-1 focus:ring-cb-primary/20 transition-all";

    return (
        <div className="p-6 sm:p-8 max-w-3xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Admin Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">CREATE AUCTION</h1>
            </motion.div>

            <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                onSubmit={handleSubmit}
                className="bg-cb-surface/40 border border-cb-border/30 rounded-3xl p-6 sm:p-8 space-y-6"
            >
                {/* Title */}
                <div>
                    <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                        <Tag size={11} /> Item Title
                    </label>
                    <input
                        required
                        className={inputClass}
                        placeholder="e.g. Air Jordan 1 OG Chicago — PSA 9.5"
                        value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    />
                </div>

                {/* Category + Starting Bid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                            <Hash size={11} /> Category
                        </label>
                        <select
                            className={inputClass + " cursor-pointer"}
                            value={form.category}
                            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                            style={{ colorScheme: "dark" }}
                        >
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                            <DollarSign size={11} /> Starting Bid (Credits)
                        </label>
                        <input
                            required type="number" min="1"
                            className={inputClass}
                            placeholder="e.g. 1000"
                            value={form.startingBid}
                            onChange={e => setForm(f => ({ ...f, startingBid: e.target.value }))}
                        />
                    </div>
                </div>

                {/* Image URL with live preview */}
                <div>
                    <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                        <Upload size={11} /> Image URL
                    </label>
                    <input
                        className={inputClass}
                        placeholder="Paste image URL to preview…"
                        value={form.imageUrl}
                        onChange={e => { setForm(f => ({ ...f, imageUrl: e.target.value })); setImageError(false); }}
                    />
                    <AnimatePresence>
                        {form.imageUrl && !imageError && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-3 overflow-hidden"
                            >
                                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-cb-border/30 bg-cb-surface">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={form.imageUrl}
                                        alt="preview"
                                        className="w-full h-full object-cover"
                                        onError={() => setImageError(true)}
                                    />
                                    <div className="absolute top-3 right-3 bg-green-400/20 border border-green-400/40 rounded-full px-2.5 py-1 flex items-center gap-1.5">
                                        <CheckCircle2 size={10} className="text-green-400" />
                                        <span className="font-dm-sans text-[10px] text-green-400 font-bold">Preview</span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* End Date + Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                            <Calendar size={11} /> End Date
                        </label>
                        <input
                            required type="date"
                            className={inputClass}
                            value={form.endDate}
                            onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                            style={{ colorScheme: "dark" }}
                        />
                    </div>
                    <div>
                        <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold block mb-2 flex items-center gap-1.5">
                            <Clock size={11} /> End Time
                        </label>
                        <input
                            required type="time"
                            className={inputClass}
                            value={form.endTime}
                            onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                            style={{ colorScheme: "dark" }}
                        />
                    </div>
                </div>

                {/* AI Description Generator */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="font-dm-sans text-xs text-cb-muted uppercase tracking-widest font-bold flex items-center gap-1.5">
                            <Sparkles size={11} /> Description
                        </label>
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.04, boxShadow: "0 0 20px rgba(0,229,255,0.3)" }}
                            whileTap={{ scale: 0.96 }}
                            onClick={handleAI}
                            disabled={aiLoading}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cb-primary/40 bg-cb-primary/10 text-cb-primary font-dm-sans text-xs font-bold tracking-wide hover:border-cb-primary/70 transition-all disabled:opacity-50"
                        >
                            {aiLoading ? (
                                <><Loader2 size={11} className="animate-spin" /> Generating…</>
                            ) : (
                                <><Sparkles size={11} /> Generate with AI ✦</>
                            )}
                        </motion.button>
                    </div>

                    {/* Loading shimmer */}
                    {aiLoading && (
                        <div className="space-y-2 p-4 bg-[#0a1220] border border-cb-border/40 rounded-xl">
                            {[100, 85, 65].map((w, i) => (
                                <div key={i} className="h-3 bg-white/5 rounded animate-pulse" style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }} />
                            ))}
                        </div>
                    )}

                    {!aiLoading && (
                        <textarea
                            rows={5}
                            className={inputClass + " resize-none leading-relaxed"}
                            placeholder="Write a compelling description, or use AI to generate one…"
                            value={form.description}
                            onChange={e => { setForm(f => ({ ...f, description: e.target.value })); setTypingActive(false); }}
                        />
                    )}
                </div>

                {/* Submit */}
                <motion.button
                    type="submit"
                    whileHover={!submitting && !submitted ? { scale: 1.02, boxShadow: "0 0 30px rgba(0,229,255,0.35)" } : {}}
                    whileTap={!submitting && !submitted ? { scale: 0.98 } : {}}
                    className={`w-full py-4 rounded-2xl font-bebas text-xl tracking-widest transition-all duration-500 ${submitted
                            ? "bg-green-500 text-[#050A14] shadow-[0_0_20px_rgba(74,222,128,0.4)]"
                            : "bg-cb-primary text-[#050A14] hover:shadow-[0_0_30px_rgba(0,229,255,0.4)]"
                        }`}
                    disabled={submitting || submitted}
                >
                    {submitting ? (
                        <span className="flex items-center justify-center gap-3">
                            <Loader2 size={18} className="animate-spin" />
                            CREATING AUCTION…
                        </span>
                    ) : submitted ? (
                        <span className="flex items-center justify-center gap-3">
                            <CheckCircle2 size={18} />
                            AUCTION CREATED!
                        </span>
                    ) : "LAUNCH AUCTION →"}
                </motion.button>
            </motion.form>
        </div>
    );
}
