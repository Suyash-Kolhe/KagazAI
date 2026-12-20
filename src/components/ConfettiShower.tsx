import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ConfettiShowerProps {
  /** Duration to run the confetti shower in milliseconds (default 5,000 ms) */
  durationMs?: number;
  /** Called once all confetti particles have finished falling */
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  heightRatio: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  shape: 'rect' | 'circle' | 'ribbon';
  opacity: number;
}

const COLORS = [
  '#F59E0B', // Saffron amber
  '#D97706', // Deep saffron
  '#0F766E', // Civic teal
  '#14B8A6', // Bright emerald teal
  '#14213D', // Deep indigo
  '#3B82F6', // Royal blue
  '#E11D48', // Festive rose
  '#FDE047', // Marigold gold
  '#A855F7', // Royal violet
];

export function ConfettiShower({
  durationMs = 5_000,
  onComplete,
}: ConfettiShowerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onCompleteRef.current?.();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const spawnCount = (count: number, startYMin = -40, startYMax = -10) => {
      const w = window.innerWidth;
      for (let i = 0; i < count; i++) {
        const shapeRoll = Math.random();
        const shape: Particle['shape'] =
          shapeRoll < 0.55 ? 'rect' : shapeRoll < 0.8 ? 'ribbon' : 'circle';
        particles.push({
          x: Math.random() * w,
          y: startYMin + Math.random() * (startYMax - startYMin),
          vx: (Math.random() - 0.5) * 3.4,
          vy: 2.0 + Math.random() * 2.9,
          size: 8 + Math.random() * 6,
          heightRatio: shape === 'ribbon' ? 1.8 + Math.random() * 0.9 : 0.55 + Math.random() * 0.35,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.14,
          tiltAngle: Math.random() * Math.PI * 2,
          tiltSpeed: 0.06 + Math.random() * 0.09,
          shape,
          opacity: 1,
        });
      }
    };

    // Initial celebratory shower burst across the full viewport top
    spawnCount(120, -140, 20);

    const startTime = performance.now();
    let lastTime = startTime;
    let spawnAccumulator = 0;
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      // Stop spawning early so pieces taper off cleanly around durationMs
      const spawnCutoff = Math.max(1000, durationMs - 1500);
      if (elapsed < spawnCutoff) {
        spawnAccumulator += dt;
        if (spawnAccumulator >= 2) {
          spawnAccumulator = 0;
          spawnCount(7, -30, -6);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.tiltAngle += p.tiltSpeed * dt;
        p.x += (p.vx + Math.sin(p.tiltAngle) * 1.15) * dt;
        p.y += p.vy * dt;
        p.vy = Math.min(p.vy + 0.018 * dt, 5.2);
        p.rotation += p.rotationSpeed * dt;

        const fadeStart = Math.max(0, durationMs - 1000);
        if (elapsed > fadeStart) {
          p.opacity = Math.max(0, 1 - (elapsed - fadeStart) / 1000);
        }

        if (p.y > h + 40 || p.opacity <= 0.01 || elapsed >= durationMs) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        const scaleX = Math.max(0.2, Math.abs(Math.cos(p.tiltAngle)));
        ctx.scale(scaleX, 1);

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const pw = p.size;
          const ph = p.size * p.heightRatio;
          ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
        }

        ctx.restore();
      }

      if (particles.length > 0 || elapsed < durationMs) {
        rafId = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, w, h);
        onCompleteRef.current?.();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [durationMs]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      data-testid="confetti-shower"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] no-print"
    />,
    document.body
  );
}
