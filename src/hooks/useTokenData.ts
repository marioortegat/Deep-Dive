import { useMemo } from 'react';
import * as THREE from 'three';

export interface TokenData {
    id: number;
    label: string;
    position: THREE.Vector3;
    color: string;
}

const TOKEN_LABELS: string[] = [
    'The',
    'model',
    'learns',
    'attention',
    'patterns',
    'from',
];

const COLORS: string[] = [
    '#00f0ff',
    '#ff00aa',
    '#8b5cf6',
    '#f59e0b',
    '#10b981',
    '#ef4444',
];

/**
 * Arrange tokens in a hexagonal ring layout in 3D space.
 * This creates a visually appealing circular arrangement
 * that maximizes visibility of attention beams.
 */
function computeTokenPositions(count: number, radius: number = 3.5): THREE.Vector3[] {
    return Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 2) * 0.4; // Slight vertical wave
        return new THREE.Vector3(x, y, z);
    });
}

export function useTokenData(count: number = 6): TokenData[] {
    return useMemo(() => {
        const positions = computeTokenPositions(count);
        return positions.map((position, i) => ({
            id: i,
            label: TOKEN_LABELS[i % TOKEN_LABELS.length],
            position,
            color: COLORS[i % COLORS.length],
        }));
    }, [count]);
}
