// Core harmonograph math: 4 damped pendulums
// x(t) = Σ A_i * sin(f_i * t + φ_i) * e^(-d_i * t)  (for x-axis pendulums)
// y(t) = Σ A_j * sin(f_j * t + φ_j) * e^(-d_j * t)  (for y-axis pendulums)

export function computePoint(pendulums, t) {
  const p = pendulums;
  // Pendulums 0,2 → X axis; Pendulums 1,3 → Y axis
  const x =
    p[0].amplitude * Math.sin(p[0].frequency * t + p[0].phase) * Math.exp(-p[0].damping * t) +
    p[2].amplitude * Math.sin(p[2].frequency * t + p[2].phase) * Math.exp(-p[2].damping * t);
  const y =
    p[1].amplitude * Math.sin(p[1].frequency * t + p[1].phase) * Math.exp(-p[1].damping * t) +
    p[3].amplitude * Math.sin(p[3].frequency * t + p[3].phase) * Math.exp(-p[3].damping * t);
  return { x, y };
}

export function computeVelocity(pendulums, t) {
  const p = pendulums;
  const dx =
    p[0].amplitude * (p[0].frequency * Math.cos(p[0].frequency * t + p[0].phase) - p[0].damping * Math.sin(p[0].frequency * t + p[0].phase)) * Math.exp(-p[0].damping * t) +
    p[2].amplitude * (p[2].frequency * Math.cos(p[2].frequency * t + p[2].phase) - p[2].damping * Math.sin(p[2].frequency * t + p[2].phase)) * Math.exp(-p[2].damping * t);
  const dy =
    p[1].amplitude * (p[1].frequency * Math.cos(p[1].frequency * t + p[1].phase) - p[1].damping * Math.sin(p[1].frequency * t + p[1].phase)) * Math.exp(-p[1].damping * t) +
    p[3].amplitude * (p[3].frequency * Math.cos(p[3].frequency * t + p[3].phase) - p[3].damping * Math.sin(p[3].frequency * t + p[3].phase)) * Math.exp(-p[3].damping * t);
  return { dx, dy };
}

// Color palettes
const PALETTES = {
  emerald: {
    colors: ['#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2', '#b7e4c7'],
    bg: '#0d1b14',
  },
  gold: {
    colors: ['#b8860b', '#d4a843', '#e8c547', '#f0d060', '#f5dc7a', '#fae8a0'],
    bg: '#1a1508',
  },
  copper: {
    colors: ['#b87333', '#c4884a', '#d09c60', '#dcb078', '#e8c490', '#f0d4a8'],
    bg: '#1a0e05',
  },
  ruby: {
    colors: ['#9b2226', '#ae2012', '#bb3e0e', '#ca6702', '#e09f3e', '#ee9b00'],
    bg: '#1a0808',
  },
  deep: {
    colors: ['#1b3a4b', '#2d6a8f', '#3a86c0', '#5fa8d3', '#84c0e0', '#a8d8ea'],
    bg: '#080e14',
  },
  moonlight: {
    colors: ['#c9b1ff', '#a68be0', '#8367c7', '#6247aa', '#5a3e9a', '#4a2f8a'],
    bg: '#0a0814',
  },
};

export function getColor(colorMode, palette, t, velocity, angle, maxTime) {
  const pal = PALETTES[palette] || PALETTES.emerald;
  const colors = pal.colors;

  let index;
  switch (colorMode) {
    case 'velocity': {
      const speed = Math.sqrt(velocity.dx ** 2 + velocity.dy ** 2);
      index = Math.min(Math.floor((speed / 600) * colors.length), colors.length - 1);
      break;
    }
    case 'time': {
      const ratio = (t % maxTime) / maxTime;
      index = Math.floor(ratio * colors.length) % colors.length;
      break;
    }
    case 'angle': {
      const a = (Math.atan2(velocity.dy, velocity.dx) + Math.PI) / (2 * Math.PI);
      index = Math.floor(a * colors.length) % colors.length;
      break;
    }
    case 'curvature': {
      // Approximate curvature from velocity angle change rate
      const a = Math.abs(Math.atan2(velocity.dy, velocity.dx));
      index = Math.floor((a / Math.PI) * colors.length) % colors.length;
      break;
    }
    case 'solid':
    default:
      index = 2;
  }
  return colors[Math.max(0, Math.min(index, colors.length - 1))];
}

export function getBgColor(palette) {
  return (PALETTES[palette] || PALETTES.emerald).bg;
}

export { PALETTES };
