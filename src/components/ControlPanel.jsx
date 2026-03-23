import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';

const COLOR_MODES = [
  { value: 'velocity', label: 'Velocity', icon: '⚡' },
  { value: 'time', label: 'Time', icon: '⏳' },
  { value: 'angle', label: 'Angle', icon: '∠' },
  { value: 'curvature', label: 'Curvature', icon: '∿' },
  { value: 'solid', label: 'Solid', icon: '●' },
];

const PALETTES = [
  { value: 'emerald', label: 'Emerald', swatch: '#40916c' },
  { value: 'gold', label: 'Gold', swatch: '#d4a843' },
  { value: 'copper', label: 'Copper', swatch: '#b87333' },
  { value: 'ruby', label: 'Ruby', swatch: '#ae2012' },
  { value: 'deep', label: 'Deep Sea', swatch: '#2d6a8f' },
  { value: 'moonlight', label: 'Moonlight', swatch: '#8367c7' },
];

const PENDULUM_LABELS = ['X₁', 'Y₁', 'X₂', 'Y₂'];

function Knob({ value, min, max, step, onChange, label, unit = '' }) {
  const [dragging, setDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startVal, setStartVal] = useState(0);

  const handleMouseDown = (e) => {
    setDragging(true);
    setStartY(e.clientY);
    setStartVal(value);
    e.preventDefault();
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e) => {
      const dy = startY - e.clientY;
      const range = max - min;
      const sensitivity = range / 200;
      const newVal = Math.max(min, Math.min(max, startVal + dy * sensitivity));
      onChange(step < 1 ? parseFloat(newVal.toFixed(4)) : Math.round(newVal / step) * step);
    };
    const handleUp = () => setDragging(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [dragging, startY, startVal, min, max, step, onChange]);

  const ratio = (value - min) / (max - min);
  const angle = -135 + ratio * 270;

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`w-12 h-12 rounded-full border-2 relative cursor-ns-resize select-none
          ${dragging
            ? 'border-brass-light bg-ink shadow-[0_0_12px_rgba(184,134,11,0.4)]'
            : 'border-warm-gray/40 bg-ink-light hover:border-brass/60'
          }`}
        onMouseDown={handleMouseDown}
      >
        {/* Indicator line */}
        <div
          className="absolute w-0.5 h-4 bg-brass-light rounded-full top-1 left-1/2 -translate-x-1/2 origin-bottom"
          style={{ transform: `translateX(-50%) rotate(${angle}deg)`, transformOrigin: '50% 20px' }}
        />
        {/* Center dot */}
        <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-brass rounded-full -translate-x-1/2 -translate-y-1/2" />
      </div>
      <span className="text-[10px] font-mono text-warm-gray">{label}</span>
      <span className="text-[10px] font-mono text-brass-light">
        {typeof value === 'number' ? (step < 0.01 ? value.toFixed(4) : step < 1 ? value.toFixed(1) : value) : value}{unit}
      </span>
    </div>
  );
}

export default function ControlPanel() {
  const pendulums = useStore(s => s.pendulums);
  const setPendulum = useStore(s => s.setPendulum);
  const penSize = useStore(s => s.penSize);
  const setPenSize = useStore(s => s.setPenSize);
  const colorMode = useStore(s => s.colorMode);
  const setColorMode = useStore(s => s.setColorMode);
  const palette = useStore(s => s.palette);
  const setPalette = useStore(s => s.setPalette);
  const speed = useStore(s => s.speed);
  const setSpeed = useStore(s => s.setSpeed);
  const isDrawing = useStore(s => s.isDrawing);
  const setShowPresets = useStore(s => s.setShowPresets);
  const reset = useStore(s => s.reset);

  const [expandedPendulum, setExpandedPendulum] = useState(0);

  return (
    <div className="w-[280px] min-w-[280px] bg-parchment-dark/80 border-l border-warm-gray/30 overflow-y-auto
                    flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-warm-gray/20">
        <h2 className="font-display text-lg font-bold text-ink tracking-tight">Controls</h2>
        <p className="text-[11px] text-warm-gray font-mono mt-1">Drag knobs vertically to adjust</p>
      </div>

      {/* Pendulum tabs */}
      <div className="px-4 pt-3">
        <div className="flex gap-1 mb-3">
          {PENDULUM_LABELS.map((label, i) => (
            <button
              key={i}
              onClick={() => setExpandedPendulum(i)}
              className={`flex-1 px-2 py-1.5 text-xs font-mono rounded-sm transition-all border
                ${expandedPendulum === i
                  ? 'bg-brass text-parchment border-brass-light/50 shadow-[1px_1px_0_rgba(0,0,0,0.3)]'
                  : 'bg-transparent text-warm-gray border-warm-gray/20 hover:border-brass/40 hover:text-ink'
                }`}
            >
              {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={expandedPendulum}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-4 gap-2 pb-3"
          >
            <Knob
              value={pendulums[expandedPendulum].amplitude}
              min={0} max={300} step={1}
              onChange={v => setPendulum(expandedPendulum, 'amplitude', v)}
              label="Amp"
            />
            <Knob
              value={pendulums[expandedPendulum].frequency}
              min={0.5} max={20} step={0.1}
              onChange={v => setPendulum(expandedPendulum, 'frequency', v)}
              label="Freq"
              unit="Hz"
            />
            <Knob
              value={pendulums[expandedPendulum].phase}
              min={0} max={6.28} step={0.01}
              onChange={v => setPendulum(expandedPendulum, 'phase', v)}
              label="Phase"
              unit="rad"
            />
            <Knob
              value={pendulums[expandedPendulum].damping}
              min={0} max={0.01} step={0.0001}
              onChange={v => setPendulum(expandedPendulum, 'damping', v)}
              label="Damp"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-warm-gray/20" />

      {/* Pen settings */}
      <div className="px-4 py-3">
        <h3 className="text-xs font-mono text-warm-gray uppercase tracking-wider mb-2">Pen</h3>
        <div className="flex gap-4 items-center">
          <Knob
            value={penSize}
            min={0.2} max={3} step={0.1}
            onChange={setPenSize}
            label="Size"
            unit="px"
          />
          <Knob
            value={speed}
            min={0.5} max={4} step={0.1}
            onChange={setSpeed}
            label="Speed"
            unit="×"
          />
        </div>
      </div>

      <div className="mx-4 border-t border-warm-gray/20" />

      {/* Color mode */}
      <div className="px-4 py-3">
        <h3 className="text-xs font-mono text-warm-gray uppercase tracking-wider mb-2">Color Mode</h3>
        <div className="flex flex-wrap gap-1">
          {COLOR_MODES.map(m => (
            <button
              key={m.value}
              onClick={() => setColorMode(m.value)}
              className={`px-2 py-1 text-[11px] font-mono rounded-sm border transition-all
                ${colorMode === m.value
                  ? 'bg-brass text-parchment border-brass-light/50'
                  : 'bg-transparent text-warm-gray border-warm-gray/20 hover:border-brass/40 hover:text-ink'
                }`}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Palette */}
      <div className="px-4 py-3">
        <h3 className="text-xs font-mono text-warm-gray uppercase tracking-wider mb-2">Palette</h3>
        <div className="flex flex-wrap gap-2">
          {PALETTES.map(p => (
            <button
              key={p.value}
              onClick={() => setPalette(p.value)}
              className={`w-8 h-8 rounded-full border-2 transition-all
                ${palette === p.value
                  ? 'border-brass-light scale-110 shadow-[0_0_8px_rgba(184,134,11,0.5)]'
                  : 'border-warm-gray/30 hover:border-brass/50'
                }`}
              style={{ backgroundColor: p.swatch }}
              title={p.label}
            />
          ))}
        </div>
      </div>

      <div className="mx-4 border-t border-warm-gray/20" />

      {/* Actions */}
      <div className="px-4 py-3 flex flex-col gap-2">
        <button
          onClick={() => setShowPresets(true)}
          className="w-full px-3 py-2 bg-emerald text-parchment font-mono text-xs rounded-sm
                     hover:bg-emerald-light transition-colors border border-emerald-light/30
                     shadow-[2px_2px_0_rgba(0,0,0,0.2)]"
        >
          ⊞ Presets
        </button>
        <button
          onClick={reset}
          className="w-full px-3 py-2 bg-transparent text-warm-gray font-mono text-xs rounded-sm
                     hover:text-ink hover:bg-parchment transition-colors border border-warm-gray/20"
        >
          ↺ Reset All
        </button>
      </div>

      {/* Footer */}
      <div className="mt-auto px-4 py-3 border-t border-warm-gray/20">
        <p className="text-[10px] font-mono text-warm-gray/60 leading-relaxed">
          A digital harmonograph simulates the patterns created by damped pendulums swinging over paper. 
          Adjust frequency ratios for different symmetries.
        </p>
      </div>
    </div>
  );
}
