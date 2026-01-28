import { Environment, PerspectiveCamera, OrbitControls } from '@react-three/drei';

interface SceneSetupProps {
    enableControls?: boolean;
}

export const SceneSetup: React.FC<SceneSetupProps> = ({ enableControls = false }) => {
    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
            {enableControls && <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3} />}

            {/* Studio Lighting */}
            <ambientLight intensity={0.5} color="#ffffff" />
            <directionalLight position={[10, 10, 5]} intensity={1.5} color="#ffffff" castShadow />
            <directionalLight position={[-10, -5, -5]} intensity={0.5} color="#3b82f6" />
            <spotLight position={[0, 10, 0]} intensity={1} angle={0.5} penumbra={1} color="#ffffff" />

            {/* Environment for reflections */}
            <Environment preset="city" blur={0.8} />
        </>
    );
};
