import { type FC } from 'react';
import { motion } from 'framer-motion';
import { Brain } from 'lucide-react';

const Header: FC = () => {
    return (
        <div className="fixed top-6 left-6 z-50 select-none" style={{ fontFamily: '"Inter", sans-serif' }}>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex items-center gap-3"
            >
                <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                        background: 'rgba(0, 240, 255, 0.1)',
                        border: '1px solid rgba(0, 240, 255, 0.2)',
                        boxShadow: '0 0 20px rgba(0, 240, 255, 0.1)',
                    }}
                >
                    <Brain size={20} color="#00f0ff" />
                </div>

                <div>
                    <h1
                        className="text-lg font-bold tracking-tight neon-text"
                        style={{ color: '#00f0ff' }}
                    >
                        Multi-Head Attention
                    </h1>
                    <motion.p
                        className="text-xs"
                        style={{
                            color: '#64748b',
                            fontFamily: '"JetBrains Mono", monospace',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            borderRight: '2px solid',
                            width: 'fit-content',
                            animation: 'blink-caret 0.75s step-end infinite',
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: 'fit-content' }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                    >
                        Transformer Architecture Explorer
                    </motion.p>
                </div>
            </motion.div>

            {/* Formula badge */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="glass-panel mt-3 px-3 py-2 inline-block"
            >
                <p
                    className="text-xs"
                    style={{ color: '#94a3b8', fontFamily: '"JetBrains Mono", monospace' }}
                >
                    Attention(Q,K,V) = softmax(QK<sup>T</sup> / √d<sub>k</sub>) · V
                </p>
            </motion.div>
        </div>
    );
};

export default Header;
