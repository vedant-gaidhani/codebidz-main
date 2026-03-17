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
    "Sneakers": "A museum-grade collector's piece that redefines sneaker culture. This pair carries decades of legacy in every stitch — from the premium full-grain leather upper to the original outsole tooling.",
    "Watches": "Precision-engineered to last a lifetime and beyond. This timepiece represents the pinnacle of horological craft — an automatic movement beating at 28,800 vph, 72-hour power reserve.",
    "Electronics": "Cutting-edge technology meets elegant design. Featuring the latest processor, stunning display, and all-day battery life.",
    "Jewelry": "A timeless piece crafted with meticulous attention to detail. Each element has been carefully selected for quality and beauty.",
    "Collectibles": "Rare and sought-after by collectors worldwide. This item represents a unique piece of history.",
    "Art": "An exquisite artwork that captures the essence of modern creativity.",
    "Tech": "State-of-the-art innovation designed for the discerning tech enthusiast.",
};

export default function CreateAuction() {
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [startingBid, setStartingBid] = useState("");
    const [duration, setDuration] = useState("1");
    const [imageUrl, setImageUrl] = useState("");
    const [imagePreview, setImagePreview] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const preview = event.target?.result as string;
                setImagePreview(preview);
                setImageUrl(preview);
            };
            reader.readAsDataURL(file);
        }
    };

    const generateDescription = () => {
        if (category && AI_DESCRIPTIONS[category]) {
            setDescription(AI_DESCRIPTIONS[category]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!title || !category || !startingBid || !imageUrl) {
            toast.error("Please fill in all required fields");
            return;
        }

        setIsSubmitting(true);

        try {
            const endTime = new Date();
            endTime.setHours(endTime.getHours() + parseInt(duration));

            const auction = {
                title,
                category,
                description,
                startingBid: parseFloat(startingBid),
                currentBid: parseFloat(startingBid),
                highestBidder: null,
                highestBidderId: null,
                imageUrl,
                status: "UPCOMING",
                endTime: Timestamp.fromDate(endTime),
                createdAt: Timestamp.now(),
                createdBy: auth.currentUser?.uid || "anonymous",
                createdByHandle: auth.currentUser?.displayName || "organizer",
            };

            const docRef = await addDoc(collection(db, "auctions"), auction);
            
            toast.success("Auction created successfully!");
            
            // Reset form
            setTitle("");
            setCategory("");
            setDescription("");
            setStartingBid("");
            setImageUrl("");
            setImagePreview("");
            setDuration("1");

        } catch (error: any) {
            console.error("Error creating auction:", error);
            toast.error("Failed to create auction: " + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-6 sm:p-8 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <p className="font-dm-sans text-[11px] text-cb-muted uppercase tracking-widest font-bold mb-1">Organizer Console</p>
                <h1 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest">CREATE AUCTION</h1>
            </motion.div>

            <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-cb-surface/30 border border-cb-border/30 rounded-2xl p-8 space-y-6"
            >
                {/* Image Upload */}
                <div>
                    <label className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-3 block">
                        <Upload size={16} className="inline mr-2" />
                        Item Image
                    </label>
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-cb-primary/30 rounded-xl p-8 text-center cursor-pointer hover:border-cb-primary/60 transition-colors"
                    >
                        {imagePreview ? (
                            <div className="relative w-full h-40">
                                <Image src={imagePreview} alt="Preview" fill className="object-contain" />
                            </div>
                        ) : (
                            <div className="text-cb-muted">
                                <Upload size={32} className="mx-auto mb-2 opacity-50" />
                                <p>Click to upload or drag and drop</p>
                            </div>
                        )}
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                    />
                </div>

                {/* Title */}
                <div>
                    <label className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-3 block">
                        <Tag size={16} className="inline mr-2" />
                        Auction Title *
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Rolex Daytona 2024"
                        className="w-full bg-cb-core border border-cb-border/30 rounded-lg px-4 py-3 text-white placeholder-cb-muted focus:outline-none focus:border-cb-primary/50 transition-colors"
                        required
                    />
                </div>

                {/* Category & Starting Bid */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-3 block">
                            Category *
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-cb-core border border-cb-border/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cb-primary/50 transition-colors"
                            required
                        >
                            <option value="">Select category</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-3 block">
                            <DollarSign size={16} className="inline mr-2" />
                            Starting Bid (₢) *
                        </label>
                        <input
                            type="number"
                            value={startingBid}
                            onChange={(e) => setStartingBid(e.target.value)}
                            placeholder="5000"
                            className="w-full bg-cb-core border border-cb-border/30 rounded-lg px-4 py-3 text-white placeholder-cb-muted focus:outline-none focus:border-cb-primary/50 transition-colors"
                            required
                        />
                    </div>
                </div>

                {/* Duration */}
                <div>
                    <label className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest mb-3 block">
                        <Clock size={16} className="inline mr-2" />
                        Duration (Hours)
                    </label>
                    <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full bg-cb-core border border-cb-border/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cb-primary/50 transition-colors"
                    >
                        <option value="1">1 Hour</option>
                        <option value="6">6 Hours</option>
                        <option value="12">12 Hours</option>
                        <option value="24">24 Hours</option>
                        <option value="48">48 Hours</option>
                        <option value="72">72 Hours</option>
                    </select>
                </div>

                {/* Description */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <label className="font-dm-sans text-sm font-bold text-cb-muted uppercase tracking-widest block">
                            <Sparkles size={16} className="inline mr-2" />
                            Description
                        </label>
                        <button
                            type="button"
                            onClick={generateDescription}
                            disabled={!category}
                            className="text-xs text-cb-primary hover:text-cb-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Generate with AI
                        </button>
                    </div>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your auction item in detail..."
                        rows={5}
                        className="w-full bg-cb-core border border-cb-border/30 rounded-lg px-4 py-3 text-white placeholder-cb-muted focus:outline-none focus:border-cb-primary/50 transition-colors resize-none"
                    />
                </div>

                {/* Submit Button */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-cb-primary text-cb-core font-bold py-3 rounded-lg hover:bg-cb-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                    {isSubmitting ? (
                        <><Loader2 size={18} className="animate-spin" /> Creating...</>
                    ) : (
                        <><CheckCircle2 size={18} /> Create Auction</>
                    )}
                </motion.button>
            </motion.form>
        </div>
    );
}
