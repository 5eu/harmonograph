import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';

export default function PresetsModal() {
  const show = useStore(s => s.showPresets);
  const setShow = useStore(s => s.setShowPresets);
  const loadPreset = useStore(s => s.loadPreset);
  const setIsDrawing = useStore(s => s.setIsDrawing);
  const [presets, setPresets] = useState([]);

  useEffect(() => {
    if (show) {
      fetch('/api/presets')
        .then(r => r.json())
        .then(setPresets)
        .catch(() => {});
    }
  }, [show]);

  if (!show) return null;

  const handleSelect = (preset) => {
    loadPreset(preset);
    setShow(false);
    setTimeout(() => setIsDrawing(true), 100);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 flex items-center justify-center bg-ink/70 backdrop-blur-sm"
        onClick={() => setShow(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full mx-4 p-6 bg-parchment border border-warm-gray/30 shadow-2xl max-h-[80vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-2xl font-bold text-ink">Presets</h2>
            <button
              onClick={() => setShow(false)}
              className="text-warm-gray hover:text-ink text-xl px-2 py-1"
            >
              ✕
            </button>
          </div>
          <p className="text-xs font-mono text-warm-gray mb-4">
            Select a preset to load its pendulum configuration and start drawing.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {presets.map((preset, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect(preset)}
                className="p-4 bg-parchment-dark border border-warm-gray/20 rounded-sm text-left
                           hover:border-brass/50 transition-colors group"
              >
                <h3 className="font-display text-sm font-bold text-ink group-hover:text-brass transition-colors">
                  {preset.name}
                </h3>
                <div className="mt-2 flex gap-2 text-[10px] font-mono text-warm-gray">
                  <span>f: {preset.params.pendulums[0].frequency}:{preset.params.pendulums[1].frequency}</span>
                  <span>·</span>
                  <span>{preset.params.palette}</span>
                </div>
                <div className="mt-2 flex gap-1">
                  {preset.params.pendulums.map((p, j) => (
                    <div key={j} className="flex-1 h-1 bg-brass/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brass rounded-full"
                        style={{ width: `${(p.amplitude / 300) * 100}%` }}
                      />
                    </div>
                  ))}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
