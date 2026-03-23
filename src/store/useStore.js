import { create } from 'zustand';

const defaultPendulums = [
  { amplitude: 200, frequency: 2, phase: 0, damping: 0.001 },
  { amplitude: 200, frequency: 3, phase: Math.PI / 2, damping: 0.001 },
  { amplitude: 80, frequency: 5, phase: Math.PI / 4, damping: 0.003 },
  { amplitude: 40, frequency: 7, phase: 0, damping: 0.005 },
];

const useStore = create((set, get) => ({
  // Pendulum params
  pendulums: defaultPendulums.map(p => ({ ...p })),
  penSize: 1,
  colorMode: 'velocity', // velocity | time | angle | curvature | solid
  palette: 'emerald',
  speed: 1,

  // Animation state
  isDrawing: false,
  time: 0,
  points: [], // { x, y, vx, vy }

  // UI state
  showOnboarding: true,
  showGallery: false,
  showPresets: false,

  // Actions
  setPendulum: (index, key, value) => set(state => {
    const pendulums = [...state.pendulums];
    pendulums[index] = { ...pendulums[index], [key]: value };
    return { pendulums };
  }),

  setPenSize: (v) => set({ penSize: v }),
  setColorMode: (v) => set({ colorMode: v }),
  setPalette: (v) => set({ palette: v }),
  setSpeed: (v) => set({ speed: v }),

  setIsDrawing: (v) => set({ isDrawing: v }),
  setTime: (v) => set({ time: v }),
  addPoint: (p) => set(state => ({ points: [...state.points, p] })),
  clearPoints: () => set({ points: [], time: 0 }),

  setShowOnboarding: (v) => set({ showOnboarding: v }),
  setShowGallery: (v) => set({ showGallery: v }),
  setShowPresets: (v) => set({ showPresets: v }),

  loadPreset: (preset) => set({
    pendulums: preset.params.pendulums.map(p => ({ ...p })),
    penSize: preset.params.penSize,
    colorMode: preset.params.colorMode,
    palette: preset.params.palette,
    speed: preset.params.speed,
    points: [],
    time: 0,
    isDrawing: false,
  }),

  reset: () => set({
    pendulums: defaultPendulums.map(p => ({ ...p })),
    penSize: 1,
    colorMode: 'velocity',
    palette: 'emerald',
    speed: 1,
    points: [],
    time: 0,
    isDrawing: false,
  }),
}));

export default useStore;
