import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export type BurstTheme = 'festive' | 'feast' | 'starlight' | 'wool';

export interface FestiveCanvasHandle {
  burst: (xRatio?: number, yRatio?: number, theme?: BurstTheme) => void;
  confettiShower: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  strokeColor?: string;
  shape: 'circle' | 'rect' | 'star' | 'puff';
  rotation: number;
  vRot: number;
  gravity: number;
  drag: number;
}

const FESTIVE_COLORS = ['#C73E32', '#D9A14A', '#E8C47C', '#E36B5B', '#F4DFB6'];
const FEAST_COLORS = ['#C73E32', '#E04F3E', '#E3A73E', '#F2C96B', '#B83328'];
const STARLIGHT_COLORS = ['#3B5180', '#E5C375', '#F7E7BD', '#8AA2D4', '#C73E32'];
const WOOL_COLORS = ['#FFFDF9', '#F4EBDD', '#E8DAC4', '#D7C1A1', '#E5C375'];

export const FestiveCanvas = forwardRef<FestiveCanvasHandle>(function FestiveCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) continue;
        next.push(p);

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          if (p.strokeColor) {
            ctx.strokeStyle = p.strokeColor;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        } else if (p.shape === 'rect') {
          ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
        } else if (p.shape === 'puff') {
          // Fluffy mini sheep-wool cloud puff
          ctx.beginPath();
          ctx.arc(-p.size * 0.55, 0, p.size * 0.72, 0, Math.PI * 2);
          ctx.arc(p.size * 0.55, 0, p.size * 0.72, 0, Math.PI * 2);
          ctx.arc(0, -p.size * 0.42, p.size * 0.82, 0, Math.PI * 2);
          ctx.fill();
          if (p.strokeColor) {
            ctx.strokeStyle = p.strokeColor;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        } else {
          ctx.beginPath();
          for (let i = 0; i < 8; i += 1) {
            const angle = (i * Math.PI) / 4;
            const radius = i % 2 === 0 ? p.size * 1.45 : p.size * 0.5;
            const sx = Math.cos(angle) * radius;
            const sy = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useImperativeHandle(ref, () => ({
    burst(xRatio = 0.5, yRatio = 0.44, theme: BurstTheme = 'festive') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cx = canvas.clientWidth * xRatio;
      const cy = canvas.clientHeight * yRatio;

      if (theme === 'feast') {
        // Festive vermilion & gold fountain spray rising upward
        const shapes: Particle['shape'][] = ['circle', 'star', 'rect', 'circle'];
        for (let i = 0; i < 46; i += 1) {
          const spread = -Math.PI / 2 + (Math.random() - 0.5) * 1.55;
          const speed = 4.2 + Math.random() * 5.6;
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * 44,
            y: cy + 28,
            vx: Math.cos(spread) * speed,
            vy: Math.sin(spread) * speed - 0.8,
            size: 2.8 + Math.random() * 3.8,
            alpha: 1,
            decay: 0.014 + Math.random() * 0.01,
            color: FEAST_COLORS[i % FEAST_COLORS.length],
            strokeColor: i % 3 === 0 ? 'rgba(255, 245, 220, 0.7)' : undefined,
            shape: shapes[i % shapes.length],
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.18,
            gravity: 0.15,
            drag: 0.985,
          });
        }
        ensureLoop();
        return;
      }

      if (theme === 'wool') {
        // Fluffy sheep-wool puffs drifting gently outward & upward
        const shapes: Particle['shape'][] = ['puff', 'puff', 'circle', 'star'];
        for (let i = 0; i < 36; i += 1) {
          const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.35;
          const speed = 1.6 + Math.random() * 3.6;
          particlesRef.current.push({
            x: cx + Math.cos(angle) * 24,
            y: cy + Math.sin(angle) * 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.7,
            size: 3.4 + Math.random() * 4.4,
            alpha: 0.96,
            decay: 0.012 + Math.random() * 0.009,
            color: WOOL_COLORS[i % WOOL_COLORS.length],
            strokeColor: 'rgba(186, 165, 138, 0.45)',
            shape: shapes[i % shapes.length],
            rotation: (Math.random() - 0.5) * 0.5,
            vRot: (Math.random() - 0.5) * 0.04,
            gravity: -0.025,
            drag: 0.978,
          });
        }
        ensureLoop();
        return;
      }

      if (theme === 'starlight') {
        // Midnight navy & matte gold dual-ring stardust burst
        const shapes: Particle['shape'][] = ['star', 'star', 'circle', 'rect'];
        for (let i = 0; i < 46; i += 1) {
          const angle = (Math.PI * 2 * i) / 46 + (Math.random() - 0.5) * 0.2;
          const isOuter = i % 2 === 0;
          const speed = isOuter ? 3.8 + Math.random() * 4.2 : 1.8 + Math.random() * 2.4;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.1,
            size: isOuter ? 2.6 + Math.random() * 3.6 : 2.2 + Math.random() * 2.6,
            alpha: 1,
            decay: 0.014 + Math.random() * 0.01,
            color: STARLIGHT_COLORS[i % STARLIGHT_COLORS.length],
            shape: shapes[i % shapes.length],
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.14,
            gravity: 0.06,
            drag: 0.986,
          });
        }
        ensureLoop();
        return;
      }

      // Default festive New Year fireworks for reveal
      const shapes: Particle['shape'][] = ['rect', 'star', 'circle'];
      for (let i = 0; i < 44; i += 1) {
        const angle = (Math.PI * 2 * i) / 44 + (Math.random() - 0.5) * 0.25;
        const speed = 2.6 + Math.random() * 5.2;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.4,
          size: 2.5 + Math.random() * 3.8,
          alpha: 1,
          decay: 0.015 + Math.random() * 0.012,
          color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
          shape: shapes[i % shapes.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          gravity: 0.1,
          drag: 0.985,
        });
      }
      ensureLoop();
    },
    confettiShower() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const width = canvas.clientWidth;
      const shapes: Particle['shape'][] = ['rect', 'star', 'circle'];
      for (let i = 0; i < 56; i += 1) {
        particlesRef.current.push({
          x: width * (0.12 + Math.random() * 0.76),
          y: -12 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.8 + Math.random() * 2.8,
          size: 3 + Math.random() * 3.8,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.007,
          color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
          shape: shapes[i % shapes.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          gravity: 0.045,
          drag: 0.992,
        });
      }
      ensureLoop();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="festive-canvas" aria-hidden="true" />;
});
