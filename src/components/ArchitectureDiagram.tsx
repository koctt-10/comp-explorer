import React from 'react';
import { motion } from 'framer-motion';
import type { SimulationState } from '../simulation/types';
import { useSimStore } from '../store/useSimStore';

interface ArchitectureDiagramProps {
  sim: SimulationState;
}

const BusLine: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  color?: string; animated?: boolean; label?: string;
}> = ({ x1, y1, x2, y2, color = '#4c1d95', animated = false, label }) => {
  const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

  return (
    <g>
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color}
        strokeWidth={animated ? 2 : 1}
        strokeDasharray={animated ? '4 4' : undefined}
        opacity={animated ? 0.6 : 0.25}
      />
      {animated && (
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={color}
          strokeWidth={3}
          strokeDasharray="4 200"
          opacity={0.9}
        >
          <animate
            attributeName="stroke-dashoffset"
            from={length}
            to={0}
            dur="1.5s"
            repeatCount="indefinite"
          />
        </line>
      )}
      {label && (
        <text
          x={(x1 + x2) / 2}
          y={(y1 + y2) / 2 - 4}
          fill={color}
          fontSize="9"
          textAnchor="middle"
          opacity={0.7}
        >
          {label}
        </text>
      )}
    </g>
  );
};

interface ComponentNodeProps {
  x: number; y: number; w: number; h: number;
  label: string; sublabel?: string;
  color: string; glowColor: string;
  active?: boolean;
  onClick: () => void;
  isSelected: boolean;
  metric?: string;
  icon?: string;
}

const ComponentNode: React.FC<ComponentNodeProps> = ({
  x, y, w, h, label, sublabel, color, glowColor, active, onClick, isSelected, metric, icon,
}) => {
  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      {/* Glow */}
      {(active || isSelected) && (
        <rect
          x={x - 4} y={y - 4} width={w + 8} height={h + 8}
          rx={12} ry={12}
          fill={glowColor}
          opacity={0.2}
        >
          <animate
            attributeName="opacity"
            values="0.1;0.3;0.1"
            dur="2s"
            repeatCount="indefinite"
          />
        </rect>
      )}

      {/* Border (selected) */}
      {isSelected && (
        <rect
          x={x - 2} y={y - 2} width={w + 4} height={h + 4}
          rx={10} ry={10}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          opacity={0.8}
        >
          <animate
            attributeName="opacity"
            values="0.4;0.9;0.4"
            dur="1.5s"
            repeatCount="indefinite"
          />
        </rect>
      )}

      {/* Main body */}
      <rect
        x={x} y={y} width={w} height={h}
        rx={8} ry={8}
        fill="#111827"
        stroke={color}
        strokeWidth={isSelected ? 1.5 : 1}
        opacity={isSelected ? 1 : 0.9}
      />

      {/* Header bar */}
      <rect
        x={x} y={y} width={w} height={18}
        rx={8} ry={8}
        fill={color}
        opacity={0.4}
      />
      <rect x={x} y={y + 10} width={w} height={8} fill={color} opacity={0.4} />

      {/* Icon */}
      {icon && (
        <text x={x + 8} y={y + 13} fontSize="10" fill="white" opacity={0.9}>{icon}</text>
      )}

      {/* Label */}
      <text
        x={x + w / 2} y={y + 13}
        textAnchor="middle"
        fill="white"
        fontSize="10"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {label}
      </text>

      {/* Sublabel */}
      {sublabel && (
        <text
          x={x + w / 2} y={y + 28}
          textAnchor="middle"
          fill="#9ca3af"
          fontSize="8"
          fontFamily="sans-serif"
        >
          {sublabel}
        </text>
      )}

      {/* Metric */}
      {metric && (
        <text
          x={x + w / 2} y={y + h - 6}
          textAnchor="middle"
          fill={color}
          fontSize="9"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {metric}
        </text>
      )}

      {/* Activity dots */}
      {active && (
        <>
          <circle cx={x + w - 8} cy={y + 9} r={3} fill="#4ade80">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </>
      )}
    </g>
  );
};

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({ sim }) => {
  const { activeComponent, setActiveComponent, setSelectedLesson } = useSimStore();

  const isRunning = sim.running;
  const scenario = sim.scenario;
  const gpuActive = scenario === 'ray_trace_fragment';

  const handleClick = (component: string) => {
    setActiveComponent(activeComponent === component ? null : component);
  };

  // SVG viewBox: 800x520
  const W = 800;
  const H = 520;

  return (
    <div className="relative w-full bg-gray-950/60 rounded-2xl border border-gray-700/40 overflow-hidden">
      {/* Title bar */}
      <div className="absolute top-3 left-4 flex items-center gap-2 z-10">
        <div className="text-gray-500 text-xs font-mono">МАТЕРИНСКАЯ ПЛАТА · ATX · Z790</div>
        {isRunning && (
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-500 text-[10px] font-mono">АКТИВНО</span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full"
        style={{ minHeight: '340px', maxHeight: '420px' }}
      >
        <defs>
          <radialGradient id="bgGrad" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#030712" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect width={W} height={H} fill="url(#bgGrad)" />

        {/* PCB grid pattern */}
        <g opacity={0.04} stroke="#6366f1" strokeWidth="0.5">
          {Array.from({ length: 20 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 28} x2={W} y2={i * 28} />
          ))}
          {Array.from({ length: 30 }, (_, i) => (
            <line key={`v${i}`} x1={i * 28} y1={0} x2={i * 28} y2={H} />
          ))}
        </g>

        {/* === BUS CONNECTIONS === */}
        {/* CPU ↔ RAM (IMC / Memory Bus) */}
        <BusLine x1={270} y1={160} x2={420} y2={160} color="#3b82f6" animated={isRunning} label="DDR5 Channel" />
        {/* CPU ↔ GPU (PCIe 5.0) */}
        <BusLine x1={270} y1={200} x2={530} y2={200} color="#06b6d4" animated={isRunning && gpuActive} label="PCIe 5.0 x16" />
        {/* CPU ↔ Chipset (DMI) */}
        <BusLine x1={200} y1={255} x2={200} y2={330} color="#8b5cf6" animated={isRunning} label="DMI 4.0" />
        {/* Chipset ↔ SSD (PCIe) */}
        <BusLine x1={270} y1={370} x2={390} y2={370} color="#10b981" animated={isRunning} label="PCIe 4.0 x4" />
        {/* RAM ↔ GPU (VRAM bus, indirect) */}
        <BusLine x1={490} y1={180} x2={530} y2={180} color="#8b5cf6" animated={isRunning && gpuActive} />
        {/* Chipset ↔ USB */}
        <BusLine x1={130} y1={370} x2={50} y2={370} color="#6b7280" animated={isRunning} label="USB 3.2" />
        {/* Power */}
        <BusLine x1={680} y1={80} x2={680} y2={460} color="#f59e0b" animated={false} />

        {/* === POWER SUPPLY === */}
        <ComponentNode
          x={645} y={60} w={80} h={60}
          label="PSU" sublabel="850W Modular"
          color="#f59e0b" glowColor="#f59e0b"
          active={isRunning}
          onClick={() => handleClick('psu')}
          isSelected={activeComponent === 'psu'}
          metric="12V rail"
          icon="⚡"
        />

        {/* === CPU === */}
        <ComponentNode
          x={80} y={100} w={190} h={185}
          label="CPU · RISC-V" sublabel={`${sim.cpu.frequency} GHz · In-Order`}
          color="#8b5cf6" glowColor="#8b5cf6"
          active={isRunning}
          onClick={() => handleClick('cpu')}
          isSelected={activeComponent === 'cpu'}
          metric={`IPC ${sim.cpu.ipc.toFixed(2)}`}
          icon="⚙️"
        />

        {/* CPU internals */}
        {/* Pipeline stages */}
        {sim.cpu.pipeline.map((stage, i) => {
          const stageColors: Record<string, string> = {
            IF: '#7c3aed', ID: '#2563eb', EX: '#059669', MEM: '#d97706', WB: '#dc2626'
          };
          const c = stageColors[stage.id] || '#6b7280';
          return (
            <g key={stage.id}>
              <rect
                x={90 + i * 33} y={145} width={28} height={36}
                rx={4} fill={c}
                opacity={stage.stalled ? 0.3 : stage.instruction ? 0.8 : 0.3}
              >
                {stage.instruction && !stage.stalled && (
                  <animate attributeName="opacity" values="0.5;0.9;0.5" dur="1s" repeatCount="indefinite" />
                )}
              </rect>
              <text x={90 + i * 33 + 14} y={166} textAnchor="middle" fill="white" fontSize="7" fontFamily="monospace">
                {stage.shortName}
              </text>
              {stage.stalled && (
                <text x={90 + i * 33 + 14} y={177} textAnchor="middle" fill="#fca5a5" fontSize="6">
                  STALL
                </text>
              )}
            </g>
          );
        })}

        {/* Cache levels */}
        {[
          { label: 'L1i', y: 200, color: '#7c3aed', val: `${sim.cpu.caches.L1i.hits}H` },
          { label: 'L1d', y: 220, color: '#6d28d9', val: `${sim.cpu.caches.L1d.hits}H` },
          { label: 'L2', y: 240, color: '#4c1d95', val: `${sim.cpu.caches.L2.hits}H` },
          { label: 'L3', y: 260, color: '#3b0764', val: `${sim.cpu.caches.L3.hits}H` },
        ].map(({ label, y, color, val }) => (
          <g key={label}>
            <rect x={90} y={y} width={160} height={14} rx={3} fill={color} opacity={0.5} />
            <text x={98} y={y + 10} fill="white" fontSize="8" fontFamily="monospace">{label}</text>
            <text x={230} y={y + 10} fill="#a5b4fc" fontSize="7" fontFamily="monospace" textAnchor="end">{val}</text>
          </g>
        ))}

        {/* === RAM === */}
        <ComponentNode
          x={420} y={100} w={110} h={110}
          label="DDR5 RAM" sublabel={`CL${sim.ram.cl} · ${sim.ram.frequency}MHz`}
          color="#3b82f6" glowColor="#3b82f6"
          active={isRunning && sim.ram.reads > 0}
          onClick={() => handleClick('ram')}
          isSelected={activeComponent === 'ram'}
          metric={`${sim.ram.bandwidth}GB/s`}
          icon="💾"
        />

        {/* RAM banks visualization */}
        {sim.ram.activeBanks.slice(0, 8).map((active, i) => (
          <rect
            key={i}
            x={428 + i * 12} y={145}
            width={9} height={20}
            rx={2}
            fill={active ? '#3b82f6' : '#1e3a5f'}
            opacity={active ? 0.9 : 0.4}
          >
            {active && <animate attributeName="opacity" values="0.5;1;0.5" dur="0.5s" repeatCount="indefinite" />}
          </rect>
        ))}

        {/* === GPU === */}
        <ComponentNode
          x={530} y={100} w={160} h={180}
          label="GPU" sublabel={`${sim.gpu.totalCores}K CUDA · 8GB VRAM`}
          color="#06b6d4" glowColor="#06b6d4"
          active={gpuActive}
          onClick={() => handleClick('gpu')}
          isSelected={activeComponent === 'gpu'}
          metric={`${sim.gpu.utilization.toFixed(0)}% util`}
          icon="🎮"
        />

        {/* GPU warps */}
        {sim.gpu.warps.slice(0, 16).map((warp, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          return (
            <rect
              key={warp.id}
              x={540 + col * 22} y={145 + row * 18}
              width={18} height={12}
              rx={2}
              fill={
                !warp.active ? '#164e63'
                : warp.divergent ? '#78350f'
                : warp.stalled ? '#7f1d1d'
                : '#0e7490'
              }
              opacity={warp.active ? 0.9 : 0.3}
            >
              {warp.active && <animate attributeName="opacity" values="0.5;1;0.5" dur={`${0.6 + i * 0.05}s`} repeatCount="indefinite" />}
            </rect>
          );
        })}

        {/* GPU pipeline stages */}
        {sim.gpu.graphicsPipeline.map((stage, i) => (
          <g key={stage.name}>
            <rect
              x={540} y={225 + i * 12} width={140} height={10}
              rx={2}
              fill={stage.active ? '#0e7490' : '#164e63'}
              opacity={stage.active ? 0.8 : 0.3}
            >
              {stage.active && <animate attributeName="opacity" values="0.4;0.9;0.4" dur="1s" repeatCount="indefinite" />}
            </rect>
            <text x={545} y={234 + i * 12} fill="white" fontSize="6" fontFamily="sans-serif">
              {stage.name.substring(0, 18)}
            </text>
          </g>
        ))}

        {/* === CHIPSET === */}
        <ComponentNode
          x={120} y={330} w={160} h={70}
          label="Z790 Chipset" sublabel="PCH · Intel ME"
          color="#8b5cf6" glowColor="#8b5cf6"
          active={isRunning}
          onClick={() => handleClick('chipset')}
          isSelected={activeComponent === 'chipset'}
          icon="🔧"
        />

        {/* === SSD === */}
        <ComponentNode
          x={390} y={330} w={150} h={80}
          label="NVMe SSD" sublabel={`${sim.ssd.readSpeed.toLocaleString()} MB/s`}
          color="#10b981" glowColor="#10b981"
          active={isRunning}
          onClick={() => handleClick('ssd')}
          isSelected={activeComponent === 'ssd'}
          metric={`${sim.ssd.usedSize}/${sim.ssd.totalSize}GB`}
          icon="💿"
        />

        {/* SSD NAND visualization */}
        {sim.ssd.pagesFilled.slice(0, 4).map((block, bi) => (
          block.slice(0, 8).map((page, pi) => (
            <rect
              key={`${bi}-${pi}`}
              x={398 + pi * 14} y={360 + bi * 9}
              width={11} height={7}
              rx={1}
              fill={page ? '#059669' : '#064e3b'}
              opacity={page ? 0.8 : 0.3}
            />
          ))
        ))}

        {/* === USB Controller === */}
        <ComponentNode
          x={10} y={330} w={100} h={70}
          label="USB 3.2" sublabel="20 Gbps"
          color="#6b7280" glowColor="#6b7280"
          active={false}
          onClick={() => handleClick('usb')}
          isSelected={activeComponent === 'usb'}
          icon="🔌"
        />

        {/* === Clock Generator === */}
        <ComponentNode
          x={645} y={150} w={80} h={50}
          label="CLK GEN" sublabel={`${sim.cpu.frequency} GHz`}
          color="#f59e0b" glowColor="#f59e0b"
          active={isRunning}
          onClick={() => handleClick('clk')}
          isSelected={activeComponent === 'clk'}
          icon="🕐"
        />

        {/* Clock signal lines */}
        {isRunning && (
          <g opacity={0.4}>
            {Array.from({ length: 5 }, (_, i) => (
              <line
                key={i}
                x1={645} y1={165 + i * 6}
                x2={280} y2={165 + i * 6}
                stroke="#f59e0b"
                strokeWidth={0.5}
                strokeDasharray="3 10"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from={100}
                  to={0}
                  dur={`${0.5 + i * 0.1}s`}
                  repeatCount="indefinite"
                />
              </line>
            ))}
          </g>
        )}

        {/* === Tick counter === */}
        <text x={10} y={H - 10} fill="#374151" fontSize="9" fontFamily="monospace">
          © CPU Atlas · такт #{sim.tick} · {sim.mode}
        </text>

        {/* === Data particles overlay === */}
        {sim.particles.map((particle) => {
          const positions: Record<string, { x: number; y: number }> = {
            CPU: { x: 175, y: 195 },
            L1d: { x: 175, y: 220 },
            L2: { x: 175, y: 240 },
            L3: { x: 175, y: 260 },
            RAM: { x: 475, y: 155 },
            GPU: { x: 610, y: 195 },
            VRAM: { x: 610, y: 250 },
            SSD: { x: 465, y: 370 },
          };

          const src = positions[particle.sourceComponent];
          const tgt = positions[particle.targetComponent];
          if (!src || !tgt) return null;

          const t = particle.progress;
          const px = src.x + (tgt.x - src.x) * t;
          const py = src.y + (tgt.y - src.y) * t;
          const opacity = 1 - Math.abs(t - 0.5) * 1.2;

          return (
            <g key={particle.id} opacity={Math.max(0, opacity)} filter="url(#glow)">
              <circle cx={px} cy={py} r={5} fill={particle.color} opacity={0.3} />
              <circle cx={px} cy={py} r={3} fill={particle.color} />
              {particle.label && t > 0.2 && t < 0.8 && (
                <text x={px + 5} y={py - 3} fill={particle.color} fontSize="7" fontFamily="monospace">
                  {particle.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Component info tooltip */}
      {activeComponent && (
        <div className="absolute bottom-3 right-3">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="px-3 py-1.5 bg-violet-600/80 text-white text-xs rounded-lg border border-violet-500/50 hover:bg-violet-600 transition-all"
            onClick={() => setSelectedLesson(sim.scenario)}
          >
            📖 Открыть урок
          </motion.button>
        </div>
      )}
    </div>
  );
};
