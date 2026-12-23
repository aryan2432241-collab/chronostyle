import { Canvas } from '@react-three/fiber';
import { SceneSetup } from './SceneSetup';
import { FloatingElement } from './FloatingElement';
import { Torus, Sphere, Cylinder, MeshDistortMaterial, MeshTransmissionMaterial } from '@react-three/drei';
import { motion } from 'framer-motion-3d';

export const HeroScene: React.FC = () => {
    return (
        <div className="absolute inset-0 z-0 pointer-events-none">
            <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
                <SceneSetup />

                {/* Main Lens-like Object */}
                <FloatingElement speed={2} rotationIntensity={0.5} floatIntensity={2}>
                    <group position={[2.5, 0, 0]}>
                        <Cylinder args={[2.2, 2.2, 0.2, 64]} rotation={[Math.PI / 2, Math.PI / 6, 0]}>
                            <MeshTransmissionMaterial
                                backside
                                samples={16}
                                thickness={2}
                                chromaticAberration={0.5}
                                anisotropy={0.3}
                                distortion={0.2}
                                distortionScale={0.3}
                                temporalDistortion={0.5}
                                clearcoat={1}
                                attenuationDistance={0.5}
                                attenuationColor="#ffffff"
                                color="#e4e4e7"
                                background={undefined}
                            />
                        </Cylinder>

                        {/* Inner Ring (Frame) */}
                        <Torus args={[2.3, 0.05, 16, 100]} rotation={[Math.PI / 2, Math.PI / 6, 0]}>
                            <meshStandardMaterial color="#18181b" metalness={0.9} roughness={0.15} />
                        </Torus>
                    </group>
                </FloatingElement>

                {/* Abstract Shapes - Floating Spheres */}
                <FloatingElement speed={1.5} rotationIntensity={1} floatIntensity={1} floatingRange={[-0.5, 0.5]}>
                    <group position={[-3, 2, -2]}>
                        <Sphere args={[0.8, 32, 32]}>
                            <MeshDistortMaterial
                                color="#dc2626"
                                envMapIntensity={1}
                                clearcoat={1}
                                clearcoatRoughness={0}
                                metalness={0.5}
                                distort={0.4}
                                speed={2}
                            />
                        </Sphere>
                    </group>
                </FloatingElement>

                <FloatingElement speed={1.2} rotationIntensity={0.8} floatIntensity={1.5}>
                    <group position={[-2.5, -2, -1]}>
                        <Sphere args={[0.5, 32, 32]}>
                            <meshStandardMaterial color="#f4f4f5" metalness={0.8} roughness={0.15} />
                        </Sphere>
                    </group>
                </FloatingElement>

                {/* Background Particles or dust could go here */}

            </Canvas>
        </div>
    );
};
