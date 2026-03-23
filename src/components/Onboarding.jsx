import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';

export default function Onboarding() {
  const show = useStore(s => s.showOnboarding);
  const setShow = useStore(s => s.setShowOnboarding);
  const setIsDrawing = useStore(s => s.setIsDrawing);

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm"
        onClick={() => { setShow(false); setIsDrawing(true); }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="max-w-lg mx-4 p-8 bg-parchment border border-warm-gray/30 shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Decorative line */}
          <div className="w-16 h-0.5 bg-brass mb-6" />

          <h1 className="font-display text-4xl font-bold text-ink tracking-tight mb-2">
            Harmonograph
          </h1>
          <p className="font-display text-lg italic text-brass mb-6">
            Digital Pendulum Drawing Machine
          </p>

          <p className="font-body text-sm text-ink-light leading-relaxed mb-6">
            A harmonograph is a mechanical device that employs pendulums to create 
            geometric drawings. This digital version simulates <strong>four damped 
            pendulums</strong> — two for each axis — producing intricate Lissajous-like 
            patterns that decay over time, just like a real harmonograph.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl mb-1">🔧</div>
              <p className="text-[11px] font-mono text-warm-gray">
                Drag knobs to adjust pendulum parameters
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-1">🎨</div>
              <p className="text-[11px] font-mono text-warm-gray">
                Choose color modes based on velocity, time, or angle
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-1">💾</div>
              <p className="text-[11px] font-mono text-warm-gray">
                Save to gallery & export as PNG
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setShow(false); setIsDrawing(true); }}
              className="flex-1 px-5 py-3 bg-brass text-parchment font-mono text-sm rounded-sm
                         hover:bg-brass-light transition-colors border border-brass-light/30
                         shadow-[3px_3px_0_rgba(0,0,0,0.2)] active:shadow-[1px_1px_0_rgba(0,0,0,0.2)]
                         active:translate-x-0.5 active:translate-y-0.5"
            >
              ▶ Start Drawing
            </button>
            <button
              onClick={() => setShow(false)}
              className="px-5 py-3 bg-transparent text-ink font-mono text-sm rounded-sm
                         hover:bg-parchment-dark transition-colors border border-warm-gray/30"
            >
              Explore First
            </button>
          </div>

          {/* Decorative corner */}
          <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-brass/30" />
          <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-brass/30" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
