"use client";

import { useEffect, useRef } from "react";

type Particle = {
  theta: number;
  phi: number;
  radius: number;
  size: number;
  alpha: number;
  speed: number;
};

const PARTICLE_COUNT = 240;

function createParticles(): Particle[] {
  // Deterministic Fibonacci-distributed sphere with subtle jitter so SSR/client feel consistent.
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const y = 1 - (i / (PARTICLE_COUNT - 1)) * 2;
    const baseRadius = Math.sqrt(Math.max(0, 1 - y * y));
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const rand = seed - Math.floor(seed);
    return {
      theta: goldenAngle * i,
      phi: Math.acos(Math.max(-1, Math.min(1, y))),
      radius: 0.58 + baseRadius * 0.42 + (rand - 0.5) * 0.14,
      size: 0.9 + (rand > 0.85 ? 1.4 : rand * 0.8),
      alpha: 0.18 + rand * 0.52,
      speed: 0.0005 + rand * 0.0004,
    };
  });
}

/**
 * Calm amber-on-black particle sphere for the centre panel.
 * Honours `prefers-reduced-motion` by drawing a single still frame.
 */
export function ParticleCore({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const particles = createParticles();
    let frameId = 0;
    let rotation = 0;

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(angle: number) {
      if (!canvas || !ctx) return;
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const sphereRadius = Math.min(w, h) * 0.36;

      // Soft warm amber ambient core glow
      const glow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        sphereRadius * 1.45,
      );
      glow.addColorStop(0, "rgba(245, 165, 36, 0.14)");
      glow.addColorStop(0.45, "rgba(245, 165, 36, 0.05)");
      glow.addColorStop(1, "rgba(10, 10, 10, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const projected: { x: number; y: number; z: number; size: number; alpha: number }[] = [];

      for (const p of particles) {
        const theta = p.theta + angle;
        const sinPhi = Math.sin(p.phi);
        const x3 = sphereRadius * p.radius * sinPhi * Math.cos(theta);
        const y3 = sphereRadius * p.radius * Math.cos(p.phi);
        const z3 = sphereRadius * p.radius * sinPhi * Math.sin(theta);

        const depth = (z3 + sphereRadius) / (sphereRadius * 2);
        projected.push({
          x: cx + x3,
          y: cy + y3 * 0.92,
          z: depth,
          size: p.size * (0.6 + depth * 0.7),
          alpha: p.alpha * (0.28 + depth * 0.72),
        });
      }

      // Faint connecting lines between close foreground points
      ctx.lineWidth = 0.6;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        if (a.z < 0.52) continue;
        for (let j = i + 1; j < projected.length; j += 3) {
          const b = projected[j];
          if (b.z < 0.52) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 1800) {
            const lineAlpha = (1 - distSq / 1800) * 0.09 * Math.min(a.z, b.z);
            ctx.strokeStyle = `rgba(245, 165, 36, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw particles back-to-front
      projected.sort((a, b) => a.z - b.z);
      for (const pt of projected) {
        ctx.fillStyle =
          pt.z > 0.72
            ? `rgba(245, 165, 36, ${pt.alpha.toFixed(3)})`
            : `rgba(242, 237, 228, ${(pt.alpha * 0.6).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    draw(0);

    const onResize = () => {
      resize();
      if (reduced) draw(0);
    };
    window.addEventListener("resize", onResize);

    if (!reduced) {
      const tick = () => {
        rotation += 0.0022;
        draw(rotation);
        frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
    />
  );
}
