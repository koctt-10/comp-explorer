import React from 'react';
import { motion } from 'framer-motion';
import type { CPUState } from '../simulation/types';

interface CPUPanelProps {
  cpu: CPUState;
  isActive: boolean;
  onClick: () => void;
}

const STAGE_COLORS: Record<string, string> = {
  IF: 'from-violet-500 to-violet-700',
  ID: 'from-blue-500 to-blue-700',
  EX: 'from-emerald-500 to-emerald-700',
  MEM: 'from-amber-500 to-amber-700',
  WB: 'from-rose-500 to-rose-700',
};

const HAZARD_COLORS: Record<string, string> = {
  RAW: 'bg-red-500',
  WAR: 'bg-orange-500',
  WAW: 'bg-yellow-500',
  structural: 'bg-purple-500',
  branch: 'bg-pink-500',
};

export const CPUPanel: React.FC<CPUPanelProps> = ({ cpu, isActive, onClick }) => {
  const totalCacheOps = cpu.caches.L1d.hits + cpu.caches.L1d.misses;
  const hitRate = totalCacheOps > 0 ? ((cpu.caches.L1d.hits / totalCacheOps) * 100).toFixed(1) : '0.0';

  return (
    <motion.div
      className={`relative bg-gray-900/80 backdrop-blur-sm border rounded-2xl p-4 cursor-pointer transition-all duration-300 ${
        isActive ? 'border-violet-400 shadow-lg shadow-violet-500/20' : 'border-gray-700/50 hover:border-gray-600'
      }`}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      layout
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-600/30 flex items-center justify-center">
            <span className="text-violet-300 text-xs font-bold">CPU</span>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">Процессор</h3>
            <p className="text-gray-400 text-xs">{cpu.frequency} ГГц · RISC-V</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-violet-300 font-mono text-sm">{cpu.ipc.toFixed(2)} IPC</div>
          <div className="text-gray-500 text-xs">такт #{cpu.tick}</div>
        </div>
      </div>

      {/* Pipeline */}
      <div className="mb-3">
        <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">Конвейер</div>
        <div className="flex gap-1">
          {cpu.pipeline.map((stage) => (
            <motion.div
              key={stage.id}
              className={`flex-1 rounded-lg p-2 bg-gradient-to-b ${STAGE_COLORS[stage.id] || 'from-gray-600 to-gray-700'} relative overflow-hidden`}
              animate={{
                opacity: stage.stalled ? [1, 0.4, 1] : 1,
              }}
              transition={{ duration: 0.5, repeat: stage.stalled ? Infinity : 0 }}
            >
              <div className="text-white text-xs font-bold text-center">{stage.shortName}</div>
              {stage.instruction && (
                <div className="text-white/70 text-[9px] text-center mt-0.5 truncate leading-tight">
                  {stage.instruction.split(' ')[0]}
                </div>
              )}
              {stage.stalled && (
                <div className={`absolute inset-0 ${HAZARD_COLORS[stage.hazardType || 'structural']}/30 flex items-center justify-center rounded-lg`}>
                  <span className="text-white text-[8px] font-bold">STALL</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Instruction labels */}
        <div className="flex gap-1 mt-1">
          {cpu.pipeline.map((stage) => (
            <div key={stage.id} className="flex-1 text-center">
              {stage.instruction && !stage.stalled && (
                <span className="text-gray-500 text-[9px] truncate block leading-tight">
                  {stage.instruction.substring(0, 8)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Cache Hierarchy */}
      <div className="mb-3">
        <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">Кэш-иерархия</div>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: 'L1i', data: cpu.caches.L1i, color: 'text-violet-300' },
            { label: 'L1d', data: cpu.caches.L1d, color: 'text-violet-300' },
            { label: 'L2', data: cpu.caches.L2, color: 'text-blue-300' },
            { label: 'L3', data: cpu.caches.L3, color: 'text-cyan-300' },
          ].map(({ label, data, color }) => {
            const ops = data.hits + data.misses;
            const hr = ops > 0 ? ((data.hits / ops) * 100).toFixed(0) : '–';
            return (
              <div key={label} className="bg-gray-800/60 rounded-lg px-2 py-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`${color} text-xs font-mono font-bold`}>{label}</span>
                  <span className="text-gray-500 text-[10px]">{data.size >= 1024 ? `${data.size / 1024}MB` : `${data.size}KB`}</span>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-mono ${ops > 0 && data.hits / ops > 0.8 ? 'text-emerald-400' : ops > 0 ? 'text-amber-400' : 'text-gray-500'}`}>
                    {hr}%
                  </span>
                  <span className="text-gray-600 text-[9px] ml-1">hit</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Registers */}
      <div>
        <div className="text-gray-400 text-xs mb-1.5 font-medium uppercase tracking-wide">Регистры</div>
        <div className="grid grid-cols-4 gap-1">
          {Object.entries(cpu.registers).slice(0, 8).map(([reg, val]) => (
            <div key={reg} className="bg-gray-800/60 rounded px-1.5 py-1">
              <div className="text-gray-500 text-[9px] font-mono">{reg}</div>
              <div className="text-emerald-400 text-[10px] font-mono">
                {val.toString(16).padStart(4, '0').toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-3 flex gap-2">
        <div className="flex-1 bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-amber-400 text-xs font-mono font-bold">{cpu.stallCycles}</div>
          <div className="text-gray-500 text-[9px]">stall</div>
        </div>
        <div className="flex-1 bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-rose-400 text-xs font-mono font-bold">{cpu.branchMispredictions}</div>
          <div className="text-gray-500 text-[9px]">mispredict</div>
        </div>
        <div className="flex-1 bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-emerald-400 text-xs font-mono font-bold">{hitRate}%</div>
          <div className="text-gray-500 text-[9px]">L1 hit</div>
        </div>
      </div>

      {isActive && (
        <motion.div
          className="absolute inset-0 border-2 border-violet-400 rounded-2xl pointer-events-none"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
};
