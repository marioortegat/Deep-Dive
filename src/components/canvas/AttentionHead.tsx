import { type FC } from 'react';
import AttentionBeam from './AttentionBeam';
import type { TokenData } from '../../hooks/useTokenData';

const HEAD_COLORS: string[] = ['#00f0ff', '#ff00aa', '#8b5cf6', '#f59e0b'];

interface AttentionHeadProps {
    headIndex: number;
    weights: number[][];
    tokens: TokenData[];
    selectedToken: number | null;
    hoveredToken: number | null;
    visible: boolean;
}

const AttentionHead: FC<AttentionHeadProps> = ({
    headIndex,
    weights,
    tokens,
    selectedToken,
    hoveredToken,
    visible,
}) => {
    if (!visible) return null;

    const color = HEAD_COLORS[headIndex % HEAD_COLORS.length];
    const activeToken = selectedToken ?? hoveredToken;

    return (
        <group>
            {tokens.map((source, i) => {
                // If a token is active, only show beams from that token
                if (activeToken !== null && activeToken !== i) return null;

                return tokens.map((target, j) => {
                    if (i === j) return null;
                    const weight = weights[i]?.[j] ?? 0;
                    const isHighlighted = activeToken === i;

                    return (
                        <AttentionBeam
                            key={`${headIndex}-${i}-${j}`}
                            start={source.position}
                            end={target.position}
                            weight={weight}
                            color={color}
                            isHighlighted={isHighlighted}
                        />
                    );
                });
            })}
        </group>
    );
};

export default AttentionHead;
