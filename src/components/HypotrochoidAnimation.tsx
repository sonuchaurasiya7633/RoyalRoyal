'use client';

import React, { useEffect, useRef, useState } from 'react';

interface HypotrochoidProps {
  className?: string;
  size?: number; // width & height in px if fixed, or responsive if not set
  arms?: number;
  ratio?: number;
  speed?: number;
  maxTrail?: number;
  variant?: 'hero' | 'compact' | 'loader' | 'badge';
  interactive?: boolean;
}

/**
 * Geometric Hypotrochoid / Spirograph Animated Canvas
 * Traces a 4-armed floral orbital trail in luxury Raspberry (#C2185B) & Pale Sky (#E0F2FE)
 */
export default function HypotrochoidAnimation({
  className = '',
  size,
  arms = 4,
  ratio = -3,
  speed = 0.016,
  maxTrail = 90,
  variant = 'compact',
  interactive = true,
}: HypotrochoidProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const mouseRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;
    const trails: Array<Array<{ x: number; y: number }>> = Array.from({ length: arms }, () => []);

    const resize = () => {
      const container = containerRef.current;
      const dpr = window.devicePixelRatio || 1;
      
      let width = size || 400;
      let height = size || 400;

      if (!size && container) {
        width = container.clientWidth || 400;
        height = container.clientHeight || 400;
      }

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
      // Clean start
      ctx.clearRect(0, 0, width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    // Color definitions
    const RASPBERRY = '#C2185B';
    const RASPBERRY_GLOW = 'rgba(194, 24, 91, 0.85)';
    const PALE_SKY = '#E0F2FE';
    const PALE_SKY_GLOW = 'rgba(224, 242, 254, 0.9)';

    const draw = () => {
      if (isPaused) {
        animationFrameId = requestAnimationFrame(draw);
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(cx, cy) * (variant === 'hero' ? 0.86 : 0.82);

      // Fade canvas to generate smooth trails
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.085)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      // Dynamic mouse interaction subtle speed & offset
      let currentSpeed = speed;
      if (interactive && mouseRef.current.active) {
        const dx = (mouseRef.current.x - cx) / cx;
        currentSpeed = speed * (1 + dx * 0.4);
      }

      t += currentSpeed;

      // Draw each arm loop
      for (let a = 0; a < arms; a++) {
        const armPhase = (a * 2 * Math.PI) / arms;
        const angle = t + armPhase;

        // Hypotrochoid formula with 4 lobes:
        // R1 = 0.72 * R, R2 = 0.42 * R
        const x = cx + R * (0.70 * Math.cos(angle) + 0.38 * Math.cos(ratio * angle));
        const y = cy + R * (0.70 * Math.sin(angle) - 0.38 * Math.sin(ratio * angle));

        const trail = trails[a];
        trail.push({ x, y });
        if (trail.length > maxTrail) {
          trail.shift();
        }

        // 1. Draw glowing trail curve
        if (trail.length > 2) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(trail[0].x, trail[0].y);
          for (let i = 1; i < trail.length - 1; i++) {
            const xc = (trail[i].x + trail[i + 1].x) / 2;
            const yc = (trail[i].y + trail[i + 1].y) / 2;
            ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
          }
          ctx.lineTo(trail[trail.length - 1].x, trail[trail.length - 1].y);

          // Alternating Raspberry (#C2185B) & Pale Sky (#E0F2FE) gradients
          const isRaspberryPrimary = a % 2 === 0;
          const grad = ctx.createLinearGradient(
            trail[0].x, trail[0].y,
            x, y
          );

          if (isRaspberryPrimary) {
            grad.addColorStop(0, 'rgba(194, 24, 91, 0.02)');
            grad.addColorStop(0.5, 'rgba(194, 24, 91, 0.5)');
            grad.addColorStop(1, '#C2185B');
            ctx.strokeStyle = grad;
            ctx.shadowColor = RASPBERRY_GLOW;
          } else {
            grad.addColorStop(0, 'rgba(224, 242, 254, 0.02)');
            grad.addColorStop(0.5, 'rgba(186, 230, 253, 0.6)');
            grad.addColorStop(1, '#E0F2FE');
            ctx.strokeStyle = grad;
            ctx.shadowColor = PALE_SKY_GLOW;
          }

          ctx.lineWidth = variant === 'hero' ? 2.5 : 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowBlur = variant === 'hero' ? 16 : 10;
          ctx.stroke();
          ctx.restore();
        }

        // 2. Draw luminous orbital particle head
        ctx.save();
        ctx.beginPath();
        const headRadius = variant === 'hero' ? 4 : (variant === 'badge' ? 2 : 3);
        ctx.arc(x, y, headRadius, 0, Math.PI * 2);

        if (a % 2 === 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = RASPBERRY;
          ctx.shadowBlur = 18;
        } else {
          ctx.fillStyle = '#E0F2FE';
          ctx.shadowColor = PALE_SKY;
          ctx.shadowBlur = 20;
        }
        ctx.fill();

        // Outer halo
        ctx.beginPath();
        ctx.arc(x, y, headRadius * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = a % 2 === 0 ? 'rgba(194, 24, 91, 0.3)' : 'rgba(224, 242, 254, 0.35)';
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [arms, ratio, speed, maxTrail, isPaused, size, variant, interactive]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative flex items-center justify-center select-none overflow-hidden ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <canvas ref={canvasRef} className="block pointer-events-none" />
    </div>
  );
}
