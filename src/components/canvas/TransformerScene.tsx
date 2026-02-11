import { type FC, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float } from '@react-three/drei';
import * as THREE from 'three';
import TokenNode from './TokenNode';
import AttentionHead from './AttentionHead';
import type { TokenData } from '../../hooks/useTokenData';

interface SceneContentProps {
    tokens: TokenData[];
    weights: number[][][];
    activeHead: number;
    numHeads: number;
    selectedToken: number | null;
    hoveredToken: number | null;
    onSelectToken: (id: number | null) => void;
    onHoverToken: (id: number | null) => void;
    headVisibility: boolean[];
}

const RotatingGroup: FC<{ children: React.ReactNode }> = ({ children }) => {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((_, delta) => {
        if (groupRef.current) {
            groupRef.current.rotation.y += delta * 0.03;
        }
    });

    return <group ref={groupRef}>{children}</group>;
};

const SceneContent: FC<SceneContentProps> = ({
    tokens,
    weights,
    activeHead,
    numHeads,
    selectedToken,
    hoveredToken,
    onSelectToken,
    onHoverToken,
    headVisibility,
}) => {
    return (
        <>
            {/* Lighting */}
            <ambientLight intensity={0.15} />
            <pointLight position={[10, 10, 10]} intensity={0.5} color="#00f0ff" />
            <pointLight position={[-10, -5, 5]} intensity={0.3} color="#ff00aa" />
            <pointLight position={[0, 5, -10]} intensity={0.3} color="#8b5cf6" />

            {/* Background */}
            <Stars
                radius={50}
                depth={60}
                count={2000}
                factor={3}
                saturation={0.3}
                fade
                speed={0.5}
            />

            {/* Grid reference plane */}
            <gridHelper
                args={[20, 20, '#1a1a3e', '#0f0f2a']}
                position={[0, -2.5, 0]}
            />

            {/* Main content with slow rotation */}
            <RotatingGroup>
                {/* Attention beams — rendered behind tokens */}
                {Array.from({ length: numHeads }, (_, h) => (
                    <AttentionHead
                        key={`head-${h}`}
                        headIndex={h}
                        weights={weights[h] ?? []}
                        tokens={tokens}
                        selectedToken={selectedToken}
                        hoveredToken={hoveredToken}
                        visible={headVisibility[h] ?? (h === activeHead)}
                    />
                ))}

                {/* Token nodes */}
                {tokens.map((token) => (
                    <Float
                        key={token.id}
                        speed={1.2}
                        rotationIntensity={0}
                        floatIntensity={0.3}
                        floatingRange={[-0.1, 0.1]}
                    >
                        <TokenNode
                            id={token.id}
                            label={token.label}
                            position={token.position}
                            color={token.color}
                            isSelected={selectedToken === token.id}
                            isHovered={hoveredToken === token.id}
                            onSelect={onSelectToken}
                            onHover={onHoverToken}
                        />
                    </Float>
                ))}
            </RotatingGroup>

            {/* Camera controls */}
            <OrbitControls
                enablePan={false}
                minDistance={4}
                maxDistance={15}
                autoRotate={false}
                enableDamping
                dampingFactor={0.05}
                target={[0, 0, 0]}
            />
        </>
    );
};

interface TransformerSceneProps {
    tokens: TokenData[];
    weights: number[][][];
    activeHead: number;
    numHeads: number;
    selectedToken: number | null;
    hoveredToken: number | null;
    onSelectToken: (id: number | null) => void;
    onHoverToken: (id: number | null) => void;
    headVisibility: boolean[];
}

const TransformerScene: FC<TransformerSceneProps> = (props) => {
    return (
        <Canvas
            camera={{ position: [0, 3, 8], fov: 50 }}
            style={{ position: 'absolute', inset: 0 }}
            gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.2,
            }}
            onClick={() => {
                // Deselect when clicking on empty space
                props.onSelectToken(null);
            }}
        >
            <SceneContent {...props} />
        </Canvas>
    );
};

export default TransformerScene;
