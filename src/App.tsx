import { type FC, useState, useCallback } from 'react';
import { TransformerScene } from './components/canvas';
import ControlPanel from './components/ui/ControlPanel';
import InfoPanel from './components/ui/InfoPanel';
import Header from './components/ui/Header';
import { useAttentionWeights } from './hooks/useAttentionWeights';
import { useTokenData } from './hooks/useTokenData';

const NUM_TOKENS = 6;
const NUM_HEADS = 4;

const App: FC = () => {
  const tokens = useTokenData(NUM_TOKENS);

  const attention = useAttentionWeights(NUM_TOKENS, {
    numHeads: NUM_HEADS,
    dModel: 64,
    temperature: 1.0,
  });

  const [headVisibility, setHeadVisibility] = useState<boolean[]>(
    Array.from({ length: NUM_HEADS }, (_, i) => i === 0)
  );

  const handleToggleHeadVisibility = useCallback((h: number) => {
    setHeadVisibility((prev) => {
      const next = [...prev];
      next[h] = !next[h];
      return next;
    });
  }, []);

  const handleActiveHeadChange = useCallback(
    (h: number) => {
      attention.setActiveHead(h);
      // Auto-show the selected head
      setHeadVisibility((prev) => {
        const next = [...prev];
        next[h] = true;
        return next;
      });
    },
    [attention]
  );

  return (
    <div className="relative w-full h-full">
      {/* 3D Canvas — full viewport */}
      <TransformerScene
        tokens={tokens}
        weights={attention.weights}
        activeHead={attention.activeHead}
        numHeads={NUM_HEADS}
        selectedToken={attention.selectedToken}
        hoveredToken={attention.hoveredToken}
        onSelectToken={attention.setSelectedToken}
        onHoverToken={attention.setHoveredToken}
        headVisibility={headVisibility}
      />

      {/* UI Overlays */}
      <Header />

      <InfoPanel
        tokens={tokens}
        weights={attention.weights}
        activeHead={attention.activeHead}
        hoveredToken={attention.hoveredToken}
        selectedToken={attention.selectedToken}
        temperature={attention.temperature}
      />

      <ControlPanel
        temperature={attention.temperature}
        onTemperatureChange={attention.setTemperature}
        activeHead={attention.activeHead}
        onActiveHeadChange={handleActiveHeadChange}
        numHeads={NUM_HEADS}
        headVisibility={headVisibility}
        onToggleHeadVisibility={handleToggleHeadVisibility}
      />
    </div>
  );
};

export default App;
