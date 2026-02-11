import { type FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Hash } from 'lucide-react';
import type { TokenData } from '../../hooks/useTokenData';

const HEAD_COLORS = ['#00f0ff', '#ff00aa', '#8b5cf6', '#f59e0b'];

interface InfoPanelProps {
    tokens: TokenData[];
    weights: number[][][];
    activeHead: number;
    hoveredToken: number | null;
    selectedToken: number | null;
    temperature: number;
}

const InfoPanel: FC<InfoPanelProps> = ({
    tokens,
    weights,
    activeHead,
    hoveredToken,
    selectedToken,
    temperature,
}) => {
    const activeToken = selectedToken ?? hoveredToken;
    const currentWeights = weights[activeHead] ?? [];
    const tokenWeights = activeToken !== null ? currentWeights[activeToken] : null;

    return (
        <div
            className="fixed top-20 left-6 z-50"
            style={{ fontFamily: '"Inter", sans-serif', maxWidth: '280px' }}
        >
            <AnimatePresence mode="wait">
                {activeToken !== null && tokenWeights ? (
                    <motion.div
                        key="info"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="glass-panel p-4"
                    >
                        {/* Token label */}
                        <div className="flex items-center gap-2 mb-3">
                            <Hash size={14} color={tokens[activeToken]?.color ?? '#00f0ff'} />
                            <span
                                className="text-sm font-semibold"
                                style={{ color: tokens[activeToken]?.color ?? '#e2e8f0' }}
                            >
                                {tokens[activeToken]?.label ?? `Token ${activeToken}`}
                            </span>
                            <span className="text-xs ml-auto" style={{ color: '#64748b', fontFamily: '"JetBrains Mono", monospace' }}>
                                t{activeToken}
                            </span>
                        </div>

                        {/* Attention weights */}
                        <div className="flex items-center gap-2 mb-2">
                            <Activity size={12} color={HEAD_COLORS[activeHead]} />
                            <span className="text-xs uppercase tracking-wide" style={{ color: '#94a3b8' }}>
                                Attention Weights
                            </span>
                        </div>

                        <div className="space-y-1.5">
                            {tokens.map((target, j) => {
                                const w = tokenWeights[j] ?? 0;
                                return (
                                    <div key={j} className="flex items-center gap-2">
                                        <span
                                            className="text-xs w-14 truncate"
                                            style={{
                                                color: j === activeToken ? '#64748b' : '#94a3b8',
                                                fontFamily: '"JetBrains Mono", monospace',
                                            }}
                                        >
                                            {target.label}
                                        </span>
                                        <div
                                            className="flex-1 h-1.5 rounded-full overflow-hidden"
                                            style={{ background: 'rgba(255,255,255,0.05)' }}
                                        >
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${w * 100}%` }}
                                                transition={{ duration: 0.4 }}
                                                className="h-full rounded-full"
                                                style={{
                                                    background: `linear-gradient(90deg, ${HEAD_COLORS[activeHead]}88, ${HEAD_COLORS[activeHead]})`,
                                                    boxShadow: `0 0 6px ${HEAD_COLORS[activeHead]}40`,
                                                }}
                                            />
                                        </div>
                                        <span
                                            className="text-xs w-9 text-right"
                                            style={{
                                                color: HEAD_COLORS[activeHead],
                                                fontFamily: '"JetBrains Mono", monospace',
                                            }}
                                        >
                                            {(w * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Temperature indicator */}
                        <div
                            className="mt-3 pt-2 text-xs"
                            style={{
                                borderTop: '1px solid rgba(255,255,255,0.06)',
                                color: '#64748b',
                                fontFamily: '"JetBrains Mono", monospace',
                            }}
                        >
                            τ = {temperature.toFixed(2)} · d_k = {(64 / 4).toFixed(0)}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="hint"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="glass-panel px-4 py-3"
                    >
                        <p className="text-xs" style={{ color: '#64748b' }}>
                            Hover or click a token to inspect attention weights
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InfoPanel;
