import React from 'react';
import { motion } from 'framer-motion';
import type { GPUState } from '../simulation/types';

interface GPUPanelProps {
  gpu: GPUState;
  isActive: boolean;
  onClick: () => void;
}

const PIPELINE_STAGE_COLORS = [
  'from-cyan-600 to-cyan-800',
  'from-teal-600 to-teal-800',
  'from-emerald-600 to-emerald-800',
  'from-green-600 to-green-800',
];

export const GPUPanel: React.FC<GPUPanelProps> = ({ gpu, isActive, onClick }) => {
  const vramPercent = (gpu.vramUsed / gpu.vramTotal) * 100;
  const activeWarps = gpu.warps.filter(w => w.active).length;
  const divergentWarps = gpu.warps.filter(w => w.divergent).length;

  return (
    <motion.div
      className={`relative bg-gray-900/80 backdrop-blur-sm border rounded-2xl p-4 cursor-pointer transition-all duration-300 ${
        isActive ? 'border-cyan-400 shadow-lg shadow-cyan-500/20' : 'border-gray-700/50 hover:border-gray-600'
      }`}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      layout
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-600/30 flex items-center justify-center">
            <span className="text-cyan-300 text-xs font-bold">GPU</span>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">Графический процессор</h3>
            <p className="text-gray-400 text-xs">{(gpu.totalCores / 1000).toFixed(0)}K ядер · 8 GB VRAM</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`font-mono text-sm ${gpu.utilization > 70 ? 'text-emerald-400' : gpu.utilization > 30 ? 'text-amber-400' : 'text-gray-400'}`}>
            {gpu.utilization.toFixed(0)}%
          </div>
          <div className="text-gray-500 text-xs">{gpu.temperature}°C</div>
        </div>
      </div>

      {/* Utilization bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">GPU Utilization</span>
          <span className="text-cyan-300 font-mono">{gpu.coresActive.toLocaleString()} / {gpu.totalCores.toLocaleString()}</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, #06b6d4, #0e7490)`,
              width: `${gpu.utilization}%`,
            }}
            animate={{ width: `${gpu.utilization}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* VRAM */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">VRAM</span>
          <span className="text-cyan-300 font-mono">{gpu.vramUsed} / {gpu.vramTotal} MB</span>
        </div>
        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            animate={{ width: `${vramPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Warps grid */}
      <div className="mb-3">
        <div className="text-gray-400 text-xs mb-1.5 font-medium uppercase tracking-wide flex justify-between">
          <span>Warp'ы ({activeWarps}/{gpu.warps.length})</span>
          {divergentWarps > 0 && (
            <span className="text-amber-400">{divergentWarps} дивергентных</span>
          )}
        </div>
        <div className="grid grid-cols-8 gap-0.5">
          {gpu.warps.map((warp) => (
            <motion.div
              key={warp.id}
              className={`h-4 rounded-sm ${
                !warp.active
                  ? 'bg-gray-800/60'
                  : warp.divergent
                  ? 'bg-amber-500/70'
                  : warp.stalled
                  ? 'bg-red-500/70'
                  : 'bg-cyan-500/70'
              }`}
              animate={warp.active ? { opacity: [0.6, 1, 0.6] } : { opacity: 0.3 }}
              transition={{ duration: 0.8 + warp.id * 0.1, repeat: warp.active ? Infinity : 0 }}
            />
          ))}
        </div>
        <div className="flex gap-3 mt-1">
          <span className="flex items-center gap-1 text-[9px] text-gray-500">
            <span className="w-2 h-2 bg-cyan-500 rounded-sm inline-block" />активный
          </span>
          <span className="flex items-center gap-1 text-[9px] text-gray-500">
            <span className="w-2 h-2 bg-amber-500 rounded-sm inline-block" />дивергент
          </span>
          <span className="flex items-center gap-1 text-[9px] text-gray-500">
            <span className="w-2 h-2 bg-red-500 rounded-sm inline-block" />stall
          </span>
        </div>
      </div>

      {/* Graphics pipeline */}
      <div>
        <div className="text-gray-400 text-xs mb-1.5 font-medium uppercase tracking-wide">Графический конвейер</div>
        <div className="flex gap-1">
          {gpu.graphicsPipeline.map((stage, i) => (
            <motion.div
              key={stage.name}
              className={`flex-1 rounded-lg p-1.5 bg-gradient-to-b ${PIPELINE_STAGE_COLORS[i]} ${
                stage.active ? 'opacity-100' : 'opacity-30'
              }`}
              animate={stage.active ? { opacity: [0.7, 1, 0.7] } : { opacity: 0.3 }}
              transition={{ duration: 1, repeat: stage.active ? Infinity : 0 }}
            >
              <div className="text-white/90 text-[8px] text-center leading-tight">
                {stage.name.split(' ').map((w, j) => <div key={j}>{w}</div>)}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-cyan-300 text-xs font-mono font-bold">{gpu.trianglesProcessed.toLocaleString()}</div>
          <div className="text-gray-500 text-[9px]">треугольников</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-teal-300 text-xs font-mono font-bold">{(gpu.pixelsFilled / 1000).toFixed(0)}K</div>
          <div className="text-gray-500 text-[9px]">пикселей</div>
        </div>
      </div>

      {isActive && (
        <motion.div
          className="absolute inset-0 border-2 border-cyan-400 rounded-2xl pointer-events-none"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
};
