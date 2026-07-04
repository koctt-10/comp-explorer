import React, { useRef, useEffect } from 'react';
import type { DataParticle } from '../simulation/types';

interface DataBusProps {
  particles: DataParticle[];
  width: number;
  height: number;
}

// Component positions (relative 0-1 coords)
const COMPONENT_POSITIONS: Record<string, { x: number; y: number }> = {
  CPU: { x: 0.3, y: 0.35 },
  L1d: { x: 0.3, y: 0.45 },
  L2: { x: 0.3, y: 0.55 },
  L3: { x: 0.3, y: 0.65 },
  RAM: { x: 0.55, y: 0.35 },
  GPU: { x: 0.7, y: 0.35 },
  VRAM: { x: 0.7, y: 0.5 },
  SSD: { x: 0.55, y: 0.65 },
};

export const DataBus: React.FC<DataBusProps> = ({ particles, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Draw bus connections
    ctx.save();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
    ctx.lineWidth = 2;

    const connections: [string, string][] = [
      ['CPU', 'L1d'],
      ['L1d', 'L2'],
      ['L2', 'L3'],
      ['L3', 'RAM'],
      ['CPU', 'RAM'],
      ['CPU', 'GPU'],
      ['GPU', 'VRAM'],
      ['RAM', 'SSD'],
    ];

    connections.forEach(([from, to]) => {
      const fromPos = COMPONENT_POSITIONS[from];
      const toPos = COMPONENT_POSITIONS[to];
      if (!fromPos || !toPos) return;

      ctx.beginPath();
      ctx.moveTo(fromPos.x * width, fromPos.y * height);

      // Bezier curve for nicer look
      const midX = (fromPos.x + toPos.x) / 2 * width;
      const midY = (fromPos.y + toPos.y) / 2 * height;
      ctx.quadraticCurveTo(midX, midY, toPos.x * width, toPos.y * height);
      ctx.stroke();
    });

    // Draw particles
    particles.forEach(particle => {
      const srcPos = COMPONENT_POSITIONS[particle.sourceComponent];
      const tgtPos = COMPONENT_POSITIONS[particle.targetComponent];
      if (!srcPos || !tgtPos) return;

      const t = particle.progress;
      const x = (srcPos.x + (tgtPos.x - srcPos.x) * t) * width;
      const y = (srcPos.y + (tgtPos.y - srcPos.y) * t) * height;

      // Glow effect
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 10);
      gradient.addColorStop(0, particle.color);
      gradient.addColorStop(1, 'transparent');

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.globalAlpha = (1 - Math.abs(t - 0.5) * 2) * 0.4;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = 1 - Math.abs(t - 0.5) * 0.5;
      ctx.fill();

      // Label
      if (particle.label && t > 0.2 && t < 0.8) {
        ctx.font = '9px monospace';
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = 0.8;
        ctx.fillText(particle.label, x + 6, y - 4);
      }

      ctx.restore();
    });

    ctx.restore();
  }, [particles, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 10 }}
    />
  );
};
