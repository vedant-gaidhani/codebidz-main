"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF, Environment, Float, PresentationControls } from "@react-three/drei";

function Model() {
    const { scene } = useGLTF("/models/hammer.glb");
    return <primitive object={scene} scale={[5, 5, 5]} position={[0, 0, 0]} />;
}

export function HammerHero() {
    return (
        <div className="absolute inset-0 w-full h-full pointer-events-auto z-0 opacity-60 mix-blend-screen">
            <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#00E5FF" />
                <spotLight position={[-10, -10, -10]} angle={0.15} penumbra={1} intensity={1} color="#0088FF" />
                <directionalLight position={[0, 5, 5]} intensity={1.5} color="#ffffff" />
                <pointLight position={[0, -5, -5]} intensity={1} color="#00E5FF" />

                <Suspense fallback={null}>
                    <PresentationControls
                        global
                        snap={true}
                        rotation={[0, 0.3, 0]}
                        polar={[-Math.PI / 3, Math.PI / 3]}
                        azimuth={[-Math.PI / 1.4, Math.PI / 2]}
                    >
                        <Float speed={2} rotationIntensity={1} floatIntensity={2}>
                            <Model />
                        </Float>
                    </PresentationControls>
                </Suspense>
            </Canvas>
        </div>
    );
}

useGLTF.preload("/models/hammer.glb");
