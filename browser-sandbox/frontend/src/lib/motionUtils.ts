import { useRef, useEffect, useCallback, useState } from 'react';

// ─── Stagger Variants ────────────────────────────────────
export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', damping: 22, stiffness: 260 },
  },
};

export const staggerItemFade = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', damping: 25, stiffness: 300 },
  },
};

// ─── Page Transition ─────────────────────────────────────
export const pageTransition = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', damping: 26, stiffness: 200, duration: 0.5 },
  },
  exit: {
    opacity: 0,
    y: -15,
    scale: 0.98,
    transition: { duration: 0.25, ease: 'easeInOut' },
  },
};

// ─── Modal Transition ────────────────────────────────────
export const modalOverlay = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export const modalContent = {
  initial: { opacity: 0, scale: 0.92, y: 20 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', damping: 24, stiffness: 300 },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: { duration: 0.15 },
  },
};

// ─── Magnetic Button Hook ────────────────────────────────
export function useMagneticButton(strength: number = 0.3) {
  const ref = useRef<HTMLElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      setTransform({ x: dx * strength, y: dy * strength });
    },
    [strength]
  );

  const handleMouseLeave = useCallback(() => {
    setTransform({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseMove, handleMouseLeave]);

  return { ref, transform };
}

// ─── Cursor Glow Hook ────────────────────────────────────
export function useCursorGlow() {
  const ref = useRef<HTMLElement>(null);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ref.current.style.setProperty('--mx', `${x}px`);
    ref.current.style.setProperty('--my', `${y}px`);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('mousemove', handleMouseMove);
    return () => el.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  return ref;
}

// ─── Hover Card Lighting Hook ────────────────────────────
export function useHoverLighting() {
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--hover-x', `${x}px`);
    e.currentTarget.style.setProperty('--hover-y', `${y}px`);
  }, []);

  const handleMouseLeave = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--hover-x');
    e.currentTarget.style.removeProperty('--hover-y');
  }, []);

  return { onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave };
}

// ─── Floating Particles Canvas ───────────────────────────
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  hue: number;
}

export function initParticles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let animId: number;
  let particles: Particle[] = [];
  const COUNT = 35;
  let lastTime = 0;
  const FPS_CAP = 30;
  const frameInterval = 1000 / FPS_CAP;

  const resize = () => {
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  };

  const spawn = () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
      hue: Math.random() > 0.5 ? 185 : 265, // cyan or violet
    }));
  };

  const draw = (timestamp: number) => {
    animId = requestAnimationFrame(draw);
    const delta = timestamp - lastTime;
    if (delta < frameInterval) return;
    lastTime = timestamp - (delta % frameInterval);

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 80%, 65%, ${p.opacity})`;
      ctx.fill();
    }
  };

  resize();
  spawn();
  animId = requestAnimationFrame(draw);

  const handleResize = () => {
    resize();
    spawn();
  };
  window.addEventListener('resize', handleResize);

  return () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', handleResize);
  };
}

// ─── Mini SVG Chart Helpers ──────────────────────────────
export function generateSparklinePoints(
  data: number[],
  width: number,
  height: number,
  padding = 4
): string {
  if (data.length === 0) return '';
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = (width - padding * 2) / (data.length - 1);

  return data
    .map((v, i) => {
      const x = padding + i * step;
      const y = padding + (1 - (v - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');
}

// ─── Fake Analytics Data ─────────────────────────────────
export const fakeWeeklyActivity = [12, 19, 8, 25, 33, 28, 41, 35, 48, 42, 55, 50, 62];
export const fakeMonthlyBuilds = [340, 420, 380, 510, 480, 590, 620];
export const fakeLanguageBreakdown = [
  { name: 'TypeScript', pct: 42, color: '#8b5cf6' },
  { name: 'JavaScript', pct: 28, color: '#eab308' },
  { name: 'HTML/CSS', pct: 18, color: '#06b6d4' },
  { name: 'JSON', pct: 12, color: '#10b981' },
];
export const fakeRecentActivity = [
  { action: 'Deployed', project: 'React Dashboard v3', time: '2 min ago', color: '#10b981' },
  { action: 'Committed', project: 'API Gateway Service', time: '14 min ago', color: '#8b5cf6' },
  { action: 'Created', project: 'Landing Page A/B Test', time: '1 hr ago', color: '#06b6d4' },
  { action: 'Reviewed', project: 'Auth Middleware', time: '3 hr ago', color: '#f59e0b' },
  { action: 'Merged', project: 'Design System v2', time: '5 hr ago', color: '#ec4899' },
];
