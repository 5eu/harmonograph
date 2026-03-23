import { useRef, useEffect, useCallback } from 'react';
import useStore from '../store/useStore';
import { computePoint, computeVelocity, getColor, getBgColor } from './HarmonographEngine';

const STEPS_PER_FRAME = 80;
const DT = 0.02;
const MAX_TIME = 800;

export default function HarmonographCanvas() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const timeRef = useRef(0);
  const prevPointRef = useRef(null);
  const isDrawingRef = useRef(false);

  const pendulums = useStore(s => s.pendulums);
  const penSize = useStore(s => s.penSize);
  const colorMode = useStore(s => s.colorMode);
  const palette = useStore(s => s.palette);
  const speed = useStore(s => s.speed);
  const isDrawing = useStore(s => s.isDrawing);
  const setIsDrawing = useStore(s => s.setIsDrawing);

  // Keep refs in sync
  useEffect(() => { isDrawingRef.current = isDrawing; }, [isDrawing]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    // Dark bg
    ctx.fillStyle = getBgColor(palette);
    ctx.fillRect(0, 0, w, h);
    // Subtle vignette
    const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.7);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Grid dots (subtle)
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let gx = 0; gx < w; gx += 40) {
      for (let gy = 0; gy < h; gy += 40) {
        ctx.fillRect(gx, gy, 1, 1);
      }
    }
  }, [palette]);

  const startDrawing = useCallback(() => {
    timeRef.current = 0;
    prevPointRef.current = null;
    clearCanvas();
    setIsDrawing(true);
  }, [clearCanvas, setIsDrawing]);

  useEffect(() => {
    if (!isDrawing) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const cx = w / 2;
    const cy = h / 2;

    function frame() {
      if (!isDrawingRef.current) return;

      for (let i = 0; i < STEPS_PER_FRAME * speed; i++) {
        const t = timeRef.current;
        if (t > MAX_TIME) {
          setIsDrawing(false);
          return;
        }
        const pt = computePoint(pendulums, t);
        const vel = computeVelocity(pendulums, t);
        const screenX = cx + pt.x;
        const screenY = cy + pt.y;
        const spd = Math.sqrt(vel.dx ** 2 + vel.dy ** 2);

        if (prevPointRef.current) {
          const color = getColor(colorMode, palette, t, vel, 0, MAX_TIME);
          // Velocity-dependent line width: faster = thinner
          const dynamicWidth = Math.max(0.3, penSize * (1 - spd / 800) * 1.5);
          ctx.save();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.beginPath();
          ctx.moveTo(prevPointRef.current.x, prevPointRef.current.y);
          ctx.lineTo(screenX, screenY);
          ctx.strokeStyle = color;
          ctx.lineWidth = dynamicWidth;
          ctx.lineCap = 'round';
          ctx.globalAlpha = Math.max(0.3, 1 - t / MAX_TIME);
          // Subtle glow
          ctx.shadowColor = color;
          ctx.shadowBlur = dynamicWidth * 2;
          ctx.stroke();
          ctx.restore();
        }
        prevPointRef.current = { x: screenX, y: screenY };
        timeRef.current += DT;
      }
      animRef.current = requestAnimationFrame(frame);
    }

    animRef.current = requestAnimationFrame(frame);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isDrawing, pendulums, penSize, colorMode, palette, speed, setIsDrawing]);

  // Resize handler
  useEffect(() => {
    const onResize = () => {
      if (!isDrawingRef.current) clearCanvas();
    };
    window.addEventListener('resize', onResize);
    clearCanvas();
    return () => window.removeEventListener('resize', onResize);
  }, [clearCanvas]);

  // Export PNG
  const exportPNG = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `harmonograph-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  return (
    <div className="relative flex-1 min-h-0">
      <canvas
        ref={canvasRef}
        className="canvas-area w-full h-full block"
        onClick={() => { if (!isDrawing) startDrawing(); }}
      />
      {/* Overlay controls */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          onClick={() => { if (!isDrawing) startDrawing(); else setIsDrawing(false); }}
          className="px-4 py-2 bg-brass text-parchment font-mono text-sm rounded-sm
                     hover:bg-brass-light transition-colors border border-brass-light/30
                     shadow-[2px_2px_0_rgba(0,0,0,0.3)]"
        >
          {isDrawing ? '⏹ Stop' : '▶ Draw'}
        </button>
        <button
          onClick={() => { setIsDrawing(false); timeRef.current = 0; prevPointRef.current = null; clearCanvas(); }}
          className="px-4 py-2 bg-ink-light text-parchment font-mono text-sm rounded-sm
                     hover:bg-ink transition-colors border border-warm-gray/20
                     shadow-[2px_2px_0_rgba(0,0,0,0.3)]"
        >
          ✕ Clear
        </button>
        <button
          onClick={exportPNG}
          className="px-4 py-2 bg-emerald text-parchment font-mono text-sm rounded-sm
                     hover:bg-emerald-light transition-colors border border-emerald-light/30
                     shadow-[2px_2px_0_rgba(0,0,0,0.3)]"
        >
          ↓ PNG
        </button>
      </div>
      {/* Drawing indicator */}
      {isDrawing && (
        <div className="absolute top-4 right-4 flex items-center gap-2 font-mono text-xs text-brass-light">
          <span className="w-2 h-2 rounded-full bg-ruby animate-pulse" />
          Drawing…
        </div>
      )}
    </div>
  );
}
