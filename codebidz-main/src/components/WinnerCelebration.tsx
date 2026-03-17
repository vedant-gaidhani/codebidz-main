"use client";

import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useEffect, Suspense, useRef, useMemo } from "react";
import { X } from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Environment, ContactShadows, OrbitControls, Float } from "@react-three/drei";
import * as THREE from "three";

function TrophyModel() {
    const { scene } = useGLTF("/models/trophy.glb");
    const groupRef = useRef<THREE.Group>(null);

    // Compute center and scale synchronously to prevent jitter
    const { scale, centerOffset } = useMemo(() => {
        const box = new THREE.Box3().setFromObject(scene);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const s = maxDim > 0 ? 4.5 / maxDim : 1;
        return {
            scale: s,
            centerOffset: [-center.x, -center.y, -center.z] as [number, number, number],
        };
    }, [scene]);

    // Apply gold metallic material once scene loads
    useEffect(() => {
        scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                const applyMetal = (mat: THREE.Material) => {
                    const std = mat as THREE.MeshStandardMaterial;
                    if (std.metalness !== undefined) {
                        std.metalness = 0.95;
                        std.roughness = 0.07;
                        std.envMapIntensity = 2.5;
                    }
                };
                if (Array.isArray(mesh.material)) mesh.material.forEach(applyMetal);
                else applyMetal(mesh.material);
            }
        });
    }, [scene]);

    useFrame((_, delta) => {
        if (!groupRef.current) return;
        groupRef.current.rotation.y += delta * 0.7;
    });

    return (
        <group ref={groupRef}>
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
                <group scale={scale}>
                    <group position={centerOffset}>
                        <primitive object={scene} />
                    </group>
                </group>
            </Float>
        </group>
    );
}


interface WinnerCelebrationProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    imageUrl: string;
    winningBid: number;
}

export function WinnerCelebration({ isOpen, onClose, itemName, imageUrl, winningBid }: WinnerCelebrationProps) {

    useEffect(() => {
        if (!isOpen) return;

        // Center burst (delayed so trophy is visible first)
        setTimeout(() => {
            confetti({
                particleCount: 120,
                spread: 80,
                origin: { x: 0.5, y: 0.4 },
                colors: ["#FFD700", "#FFA500", "#FFEC8B", "#00E5FF", "#fff"],
                startVelocity: 50,
                gravity: 0.8,
                ticks: 200,
                zIndex: 9999999,
            });
        }, 700);

        // Side cannons
        const end = Date.now() + 4000;
        const cannon = () => {
            if (Date.now() > end) return;
            confetti({ particleCount: 25, angle: 60, spread: 55, origin: { x: 0, y: 0.65 }, colors: ["#FFD700", "#00E5FF", "#fff"], zIndex: 9999999 });
            confetti({ particleCount: 25, angle: 120, spread: 55, origin: { x: 1, y: 0.65 }, colors: ["#FFD700", "#00E5FF", "#fff"], zIndex: 9999999 });
            setTimeout(cannon, 260);
        };
        setTimeout(cannon, 900);
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.35 } }}
                    className="fixed inset-0 z-[9999999] overflow-hidden"
                    style={{ background: "radial-gradient(ellipse at 50% 65%, rgba(18,8,2,0.98) 0%, rgba(3,5,8,0.99) 100%)" }}
                >
                    {/* Rotating conic gold rays */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background: "conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(255,215,0,0.05) 20deg, transparent 40deg, rgba(255,215,0,0.05) 60deg, transparent 80deg, rgba(255,215,0,0.05) 100deg, transparent 120deg, rgba(255,215,0,0.05) 140deg, transparent 160deg, rgba(255,215,0,0.05) 180deg, transparent 200deg, rgba(255,215,0,0.05) 220deg, transparent 240deg, rgba(255,215,0,0.05) 260deg, transparent 280deg, rgba(255,215,0,0.05) 300deg, transparent 320deg, rgba(255,215,0,0.05) 340deg, transparent 360deg)"
                        }}
                    />

                    {/* Pulsing gold glow at center */}
                    <motion.div
                        animate={{ scale: [1, 1.4, 1], opacity: [0.25, 0.55, 0.25] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[#FFD700]/15 rounded-full blur-[80px] pointer-events-none"
                    />

                    {/* Close */}
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2 }}
                        onClick={onClose}
                        className="absolute top-6 right-6 z-50 w-10 h-10 flex items-center justify-center text-neutral-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full border border-white/10 backdrop-blur-md transition-all"
                    >
                        <X size={18} />
                    </motion.button>

                    {/* ──────────────────────────────────────────────────────────────── */}
                    {/* TROPHY — anchored to viewport center, enters from BOTTOM CENTER  */}
                    {/* ──────────────────────────────────────────────────────────────── */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-[20vh] sm:pb-[15vh]">
                        <motion.div
                            initial={{ y: "50vh", scale: 0.05, opacity: 0 }}
                            animate={{ y: 0, scale: 1, opacity: 1 }}
                            transition={{
                                y: { type: "spring", damping: 20, stiffness: 55, delay: 0.05 },
                                scale: { type: "spring", damping: 22, stiffness: 60, delay: 0.05 },
                                opacity: { duration: 0.25, delay: 0.05 },
                            }}
                            className="pointer-events-auto relative w-full h-[55vh] sm:h-[65vh] max-w-4xl cursor-grab active:cursor-grabbing flex items-center justify-center"
                        >
                            <Canvas
                                camera={{ position: [0, 0, 5.5], fov: 45 }}
                                gl={{ alpha: true, antialias: true }}
                                style={{ background: "transparent" }}
                            >
                                <ambientLight intensity={0.5} />
                                <directionalLight position={[5, 6, 5]} intensity={2.5} color="#FFD700" />
                                <directionalLight position={[-4, 2, -3]} intensity={1.2} color="#00E5FF" />
                                <pointLight position={[0, 3, 4]} intensity={3} color="#FFE080" />
                                <Suspense fallback={null}>
                                    <TrophyModel />
                                    <Environment preset="city" />
                                    <ContactShadows position={[0, -2, 0]} opacity={0.3} scale={6} blur={2} far={4} />
                                </Suspense>
                                <OrbitControls
                                    enableZoom={false}
                                    enablePan={false}
                                    minPolarAngle={Math.PI / 4}
                                    maxPolarAngle={Math.PI / 1.6}
                                    rotateSpeed={0.7}
                                />
                            </Canvas>

                            {/* Gold halo under the trophy */}
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-40 h-6 bg-[#FFD700]/30 blur-xl rounded-full pointer-events-none" />

                            {/* Hint */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.2 }}
                                className="absolute -bottom-7 left-1/2 -translate-x-1/2 font-dm-sans text-[10px] text-cb-muted/40 uppercase tracking-widest whitespace-nowrap"
                            >
                                Drag to rotate
                            </motion.p>
                        </motion.div>
                    </div>

                    {/* ──────────────────────────────────── */}
                    {/* INFO CARD — anchored to bottom       */}
                    {/* ──────────────────────────────────── */}
                    <motion.div
                        initial={{ opacity: 0, y: 60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute bottom-6 left-4 right-4 max-w-lg mx-auto bg-[#0D1526]/90 backdrop-blur-2xl border border-[#FFD700]/40 rounded-3xl p-5 sm:p-7 overflow-hidden shadow-[0_0_60px_rgba(255,215,0,0.12)]"
                    >
                        {/* Shimmer */}
                        <motion.div
                            animate={{ x: ["-100%", "250%"] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 w-2/5 h-full bg-gradient-to-r from-transparent via-[#FFD700]/8 to-transparent skew-x-12 pointer-events-none"
                        />

                        <div className="inline-flex items-center gap-2 bg-[#FFD700]/10 border border-[#FFD700]/30 rounded-full px-4 py-1.5 mb-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] animate-pulse shadow-[0_0_6px_#FFD700]" />
                            <span className="font-dm-sans text-[10px] text-[#FFD700] uppercase tracking-[0.3em] font-bold">Auction Won</span>
                        </div>

                        <h2 className="font-bebas text-4xl sm:text-5xl text-white tracking-widest leading-none mb-1 relative z-10">{itemName}</h2>
                        <p className="font-dm-sans text-sm text-cb-muted mb-4 relative z-10">This item is now yours. Congratulations, champion.</p>

                        <div className="flex items-center gap-5 relative z-10">
                            <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#FFD700]/25 shadow-[0_0_10px_rgba(255,215,0,0.2)] flex-shrink-0">
                                <img src={imageUrl} alt={itemName} className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <p className="font-dm-sans text-[10px] text-cb-muted uppercase tracking-widest font-bold">Final Price</p>
                                <p className="font-jetbrains text-3xl text-[#FFD700] font-bold drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">
                                    {winningBid.toLocaleString()} C
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
