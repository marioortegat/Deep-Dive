import { useRef, useMemo, type FC } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Custom GLSL Vertex Shader
 * 
 * Passes through position and UV coordinates,
 * plus a varying for the beam's local coordinate
 * used to animate the energy flow effect.
 */
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vProgress;
  
  void main() {
    vUv = uv;
    vProgress = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Custom GLSL Fragment Shader
 *
 * Creates an animated energy beam effect:
 * - Gradient color flow along the beam length
 * - Pulsing glow modulated by time
 * - Edge fade for smooth blending
 * - Opacity controlled by attention weight
 */
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uWeight;
  uniform vec3 uColor;
  uniform float uHovered;
  
  varying vec2 vUv;
  varying float vProgress;
  
  void main() {
    // Animated energy flow along the beam
    float flow = fract(vProgress * 3.0 - uTime * 0.8);
    float pulse = sin(uTime * 2.0 + vProgress * 6.2831) * 0.3 + 0.7;
    
    // Edge fade — soften the beam edges (perpendicular to direction)
    float edgeFade = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
    
    // Tip fade — soften beam endpoints
    float tipFade = smoothstep(0.0, 0.08, vProgress) * smoothstep(1.0, 0.92, vProgress);
    
    // Energy particles moving along beam
    float particles = smoothstep(0.4, 0.5, flow) * smoothstep(0.6, 0.5, flow);
    particles *= 2.0;
    
    // Core beam intensity
    float core = edgeFade * tipFade * pulse;
    
    // Combine: base glow + flowing particles
    float intensity = (core * 0.6 + particles * 0.4) * uWeight;
    
    // Hover boost
    intensity *= mix(1.0, 2.0, uHovered);
    
    // Final color with HDR-like bloom contribution
    vec3 finalColor = uColor * (1.0 + intensity * 0.5);
    float alpha = intensity * mix(0.5, 1.0, uHovered);
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

interface AttentionBeamProps {
    start: THREE.Vector3;
    end: THREE.Vector3;
    weight: number;
    color: string;
    isHighlighted: boolean;
}

const AttentionBeam: FC<AttentionBeamProps> = ({
    start,
    end,
    weight,
    color,
    isHighlighted,
}) => {
    const materialRef = useRef<THREE.ShaderMaterial>(null);

    // Create a flat ribbon mesh between two points
    const geometry = useMemo(() => {
        const direction = new THREE.Vector3().subVectors(end, start);
        const length = direction.length();
        const segments = 32;
        const width = 0.04 + weight * 0.08;

        const geo = new THREE.BufferGeometry();
        const positions: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];

        // Build a ribbon from start to end
        const up = new THREE.Vector3(0, 1, 0);
        const tangent = direction.clone().normalize();
        const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

        // If tangent is parallel to up, recalculate
        if (normal.length() < 0.01) {
            normal.crossVectors(tangent, new THREE.Vector3(1, 0, 0)).normalize();
        }

        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const point = new THREE.Vector3().lerpVectors(start, end, t);

            // Add slight curve (catenary-like sag)
            const sag = Math.sin(t * Math.PI) * length * 0.06;
            point.y -= sag;

            const halfWidth = width * (0.5 + 0.5 * Math.sin(t * Math.PI));

            positions.push(
                point.x - normal.x * halfWidth,
                point.y - normal.y * halfWidth,
                point.z - normal.z * halfWidth,
                point.x + normal.x * halfWidth,
                point.y + normal.y * halfWidth,
                point.z + normal.z * halfWidth
            );

            uvs.push(t, 0, t, 1);

            if (i < segments) {
                const base = i * 2;
                indices.push(base, base + 1, base + 2);
                indices.push(base + 1, base + 3, base + 2);
            }
        }

        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);

        return geo;
    }, [start, end, weight]);

    const colorVec = useMemo(() => new THREE.Color(color), [color]);

    const uniforms = useMemo(
        () => ({
            uTime: { value: 0 },
            uWeight: { value: weight },
            uColor: { value: colorVec },
            uHovered: { value: 0 },
        }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );

    useFrame((state) => {
        if (!materialRef.current) return;
        materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
        materialRef.current.uniforms.uWeight.value = weight;
        materialRef.current.uniforms.uColor.value = colorVec;

        const targetHover = isHighlighted ? 1.0 : 0.0;
        const current = materialRef.current.uniforms.uHovered.value as number;
        materialRef.current.uniforms.uHovered.value = THREE.MathUtils.lerp(
            current,
            targetHover,
            0.08
        );
    });

    // Skip rendering very low-weight beams
    if (weight < 0.02) return null;

    return (
        <mesh geometry={geometry}>
            <shaderMaterial
                ref={materialRef}
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                uniforms={uniforms}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
            />
        </mesh>
    );
};

export default AttentionBeam;
