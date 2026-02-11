import { useMemo, useState, useCallback } from 'react';

export interface AttentionConfig {
    temperature: number;
    numHeads: number;
    dModel: number;
}

export interface AttentionState {
    weights: number[][][];
    activeHead: number;
    setActiveHead: (head: number) => void;
    temperature: number;
    setTemperature: (t: number) => void;
    selectedToken: number | null;
    setSelectedToken: (id: number | null) => void;
    hoveredToken: number | null;
    setHoveredToken: (id: number | null) => void;
}

/**
 * Softmax function: σ(z_i) = e^(z_i) / Σ e^(z_j)
 */
function softmax(logits: number[]): number[] {
    const maxLogit = Math.max(...logits);
    const exps = logits.map((l) => Math.exp(l - maxLogit));
    const sumExps = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / sumExps);
}

/**
 * Dot product of two vectors
 */
function dot(a: number[], b: number[]): number {
    return a.reduce((sum, val, i) => sum + val * b[i], 0);
}

/**
 * Generate random embedding vectors for Q, K projections
 * Using seeded pseudo-random for deterministic results per head
 */
function seededRandom(seed: number): () => number {
    let s = seed;
    return () => {
        s = (s * 16807 + 0) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

/**
 * Compute scaled dot-product attention weights for a single head:
 *   Attention(Q, K, V) = softmax(Q·K^T / √d_k) · V
 *
 * We compute only the weight matrix (softmax(Q·K^T / √d_k))
 * since we're visualizing attention patterns, not output values.
 */
function computeHeadWeights(
    numTokens: number,
    dK: number,
    temperature: number,
    headIndex: number
): number[][] {
    const rand = seededRandom(headIndex * 1000 + 42);

    // Generate Q and K projections for this head
    const Q: number[][] = Array.from({ length: numTokens }, () =>
        Array.from({ length: dK }, () => rand() * 2 - 1)
    );
    const K: number[][] = Array.from({ length: numTokens }, () =>
        Array.from({ length: dK }, () => rand() * 2 - 1)
    );

    const scale = Math.sqrt(dK) * temperature;

    // Compute attention weight matrix
    const weights: number[][] = Q.map((qi) => {
        const logits = K.map((kj) => dot(qi, kj) / scale);
        return softmax(logits);
    });

    return weights;
}

export function useAttentionWeights(
    numTokens: number,
    config?: Partial<AttentionConfig>
): AttentionState {
    const { numHeads = 4, dModel = 64 } = config ?? {};
    const [temperature, setTemperature] = useState(config?.temperature ?? 1.0);
    const [activeHead, setActiveHead] = useState(0);
    const [selectedToken, setSelectedToken] = useState<number | null>(null);
    const [hoveredToken, setHoveredToken] = useState<number | null>(null);

    const dK = useMemo(() => Math.floor(dModel / numHeads), [dModel, numHeads]);

    const weights = useMemo(() => {
        return Array.from({ length: numHeads }, (_, h) =>
            computeHeadWeights(numTokens, dK, temperature, h)
        );
    }, [numTokens, dK, temperature, numHeads]);

    const handleSetActiveHead = useCallback((head: number) => {
        setActiveHead(Math.max(0, Math.min(head, numHeads - 1)));
    }, [numHeads]);

    return {
        weights,
        activeHead,
        setActiveHead: handleSetActiveHead,
        temperature,
        setTemperature,
        selectedToken,
        setSelectedToken,
        hoveredToken,
        setHoveredToken,
    };
}
