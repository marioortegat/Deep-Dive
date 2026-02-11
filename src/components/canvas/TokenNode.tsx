import { useRef, useState, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface TokenNodeProps {
    id: number;
    label: string;
    position: THREE.Vector3;
    color: string;
    isSelected: boolean;
    isHovered: boolean;
    onSelect: (id: number | null) => void;
    onHover: (id: number | null) => void;
}

const TokenNode: FC<TokenNodeProps> = ({
    id,
    label,
    position,
    color,
    isSelected,
    isHovered,
    onSelect,
    onHover,
}) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const [localHover, setLocalHover] = useState(false);
    const active = isSelected || isHovered || localHover;

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        const targetScale = active ? 1.35 : 1.0;
        const s = meshRef.current.scale.x;
        const newScale = THREE.MathUtils.lerp(s, targetScale, delta * 6);
        meshRef.current.scale.setScalar(newScale);
        meshRef.current.rotation.y += delta * (active ? 0.8 : 0.2);
    });

    return (
        <group position={position}>
            <mesh
                ref={meshRef}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    setLocalHover(true);
                    onHover(id);
                    document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                    setLocalHover(false);
                    onHover(null);
                    document.body.style.cursor = 'default';
                }}
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect(isSelected ? null : id);
                }}
            >
                <icosahedronGeometry args={[0.35, 1]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={active ? 1.5 : 0.4}
                    roughness={0.2}
                    metalness={0.8}
                    transparent
                    opacity={0.9}
                />
            </mesh>

            {/* Outer glow ring */}
            <mesh>
                <ringGeometry args={[0.42, 0.5, 32]} />
                <meshBasicMaterial
                    color={color}
                    transparent
                    opacity={active ? 0.6 : 0.15}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Label */}
            <Html
                position={[0, 0.7, 0]}
                center
                distanceFactor={8}
                style={{ pointerEvents: 'none' }}
            >
                <div
                    style={{
                        color: active ? color : '#94a3b8',
                        fontSize: '13px',
                        fontFamily: '"JetBrains Mono", monospace',
                        fontWeight: active ? 600 : 400,
                        textShadow: active
                            ? `0 0 8px ${color}, 0 0 20px ${color}40`
                            : 'none',
                        whiteSpace: 'nowrap',
                        userSelect: 'none',
                        transition: 'all 0.2s ease',
                    }}
                >
                    {label}
                    <span
                        style={{
                            display: 'block',
                            fontSize: '9px',
                            color: '#64748b',
                            textAlign: 'center',
                        }}
                    >
                        t{id}
                    </span>
                </div>
            </Html>
        </group>
    );
};

export default TokenNode;
