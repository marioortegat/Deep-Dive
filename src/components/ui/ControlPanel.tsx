import { type FC, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Layers, Thermometer, Eye, EyeOff } from 'lucide-react';

const HEAD_LABELS = ['Head α', 'Head β', 'Head γ', 'Head δ'];
const HEAD_COLORS = ['#00f0ff', '#ff00aa', '#8b5cf6', '#f59e0b'];

interface ControlPanelProps {
    temperature: number;
    onTemperatureChange: (t: number) => void;
    activeHead: number;
    onActiveHeadChange: (h: number) => void;
    numHeads: number;
    headVisibility: boolean[];
    onToggleHeadVisibility: (h: number) => void;
}

const ControlPanel: FC<ControlPanelProps> = ({
    temperature,
    onTemperatureChange,
    activeHead,
    onActiveHeadChange,
    numHeads,
    headVisibility,
    onToggleHeadVisibility,
}) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="fixed bottom-6 right-6 z-50" style={{ fontFamily: '"Inter", sans-serif' }}>
            {/* Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="glass-panel flex items-center justify-center w-12 h-12 ml-auto mb-3 cursor-pointer"
                style={{
                    border: '1px solid rgba(0, 240, 255, 0.2)',
                    color: '#00f0ff',
                    background: 'rgba(15, 15, 30, 0.9)',
                }}
            >
                <Settings size={20} className={isOpen ? 'animate-spin' : ''} style={{ animationDuration: '3s' }} />
            </motion.button>

            {/* Panel */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className="glass-panel p-5 w-72"
                    >
                        {/* Temperature */}
                        <div className="mb-5">
                            <div className="flex items-center gap-2 mb-2">
                                <Thermometer size={14} color="#00f0ff" />
                                <span className="text-xs font-medium tracking-wide uppercase" style={{ color: '#94a3b8' }}>
                                    Temperature
                                </span>
                                <span
                                    className="ml-auto text-sm font-mono font-semibold"
                                    style={{ color: '#00f0ff', fontFamily: '"JetBrains Mono", monospace' }}
                                >
                                    {temperature.toFixed(2)}
                                </span>
                            </div>
                            <input
                                type="range"
                                min="0.1"
                                max="3.0"
                                step="0.05"
                                value={temperature}
                                onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
                                className="w-full"
                            />
                            <div className="flex justify-between mt-1">
                                <span className="text-xs" style={{ color: '#64748b' }}>Sharp</span>
                                <span className="text-xs" style={{ color: '#64748b' }}>Diffuse</span>
                            </div>
                        </div>

                        {/* Attention Heads */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <Layers size={14} color="#ff00aa" />
                                <span className="text-xs font-medium tracking-wide uppercase" style={{ color: '#94a3b8' }}>
                                    Attention Heads
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                {Array.from({ length: numHeads }, (_, h) => (
                                    <div key={h} className="flex items-center gap-2">
                                        <button
                                            onClick={() => onActiveHeadChange(h)}
                                            className="flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 cursor-pointer"
                                            style={{
                                                background:
                                                    activeHead === h
                                                        ? `${HEAD_COLORS[h]}22`
                                                        : 'rgba(255,255,255,0.03)',
                                                border: `1px solid ${activeHead === h ? HEAD_COLORS[h] : 'rgba(255,255,255,0.06)'}`,
                                                color: activeHead === h ? HEAD_COLORS[h] : '#94a3b8',
                                                boxShadow: activeHead === h ? `0 0 12px ${HEAD_COLORS[h]}30` : 'none',
                                            }}
                                        >
                                            {HEAD_LABELS[h]}
                                        </button>
                                        <button
                                            onClick={() => onToggleHeadVisibility(h)}
                                            className="p-1 rounded cursor-pointer"
                                            style={{
                                                color: headVisibility[h] ? HEAD_COLORS[h] : '#475569',
                                            }}
                                        >
                                            {headVisibility[h] ? <Eye size={14} /> : <EyeOff size={14} />}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ControlPanel;
