"use client";

import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

function Coin() {
    const { scene } = useGLTF("/models/coin.glb");
    const ref = useRef<THREE.Group>(null);

    useFrame((_, delta) => {
        if (ref.current) ref.current.rotation.y += delta * 3;
    });

    return (
        <group ref={ref} scale={1.4}>
            <primitive object={scene} />
        </group>
    );
}

interface CoinModel3DProps {
    size?: number;
}

export function CoinModel3D({ size = 28 }: CoinModel3DProps) {
    return (
        <div style={{ width: size, height: size, flexShrink: 0 }}>
            <Canvas
                camera={{ position: [0, 0, 3], fov: 40 }}
                gl={{ alpha: true, antialias: true }}
                style={{ background: "transparent", width: "100%", height: "100%" }}
            >
                <ambientLight intensity={0.8} />
                <directionalLight position={[2, 2, 2]} intensity={2} color="#00E5FF" />
                <pointLight position={[-1, 0, 2]} intensity={1.5} color="#FFD700" />
                <Suspense fallback={null}>
                    <Coin />
                </Suspense>
            </Canvas>
        </div>
    );
}
