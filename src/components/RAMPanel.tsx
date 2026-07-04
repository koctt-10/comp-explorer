import React from 'react';
import { motion } from 'framer-motion';
import type { RAMState } from '../simulation/types';

interface RAMPanelProps {
  ram: RAMState;
  isActive: boolean;
  onClick: () => void;
}

export const RAMPanel: React.FC<RAMPanelProps> = ({ ram, isActive, onClick }) => {
  const usagePercent = (ram.usedSize / ram.totalSize) * 100;
  const totalOps = ram.reads + ram.writes;
  const rowHitRate = totalOps > 0 ? ((ram.rowBufferHits / (ram.rowBufferHits + ram.rowBufferMisses + 1)) * 100).toFixed(0) : '0';

  return (
    <motion.div
      className={`relative bg-gray-900/80 backdrop-blur-sm border rounded-2xl p-4 cursor-pointer transition-all duration-300 ${
        isActive ? 'border-blue-400 shadow-lg shadow-blue-500/20' : 'border-gray-700/50 hover:border-gray-600'
      }`}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      layout
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600/30 flex items-center justify-center">
            <span className="text-blue-300 text-xs font-bold">RAM</span>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">Оперативная память</h3>
            <p className="text-gray-400 text-xs">DDR5-{ram.frequency} · 16 GB</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-blue-300 font-mono text-sm">{ram.bandwidth} GB/s</div>
          <div className="text-gray-500 text-xs">{ram.latency} нс</div>
        </div>
      </div>

      {/* Memory usage bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">Использование</span>
          <span className="text-blue-300 font-mono">{(ram.usedSize / 1024).toFixed(1)} / {ram.totalSize / 1024} GB</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"
            animate={{ width: `${usagePercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Banks visualization */}
      <div className="mb-3">
        <div className="text-gray-400 text-xs mb-1.5 font-medium uppercase tracking-wide">Банки памяти</div>
        <div className="grid grid-cols-8 gap-1">
          {ram.activeBanks.map((active, i) => (
            <motion.div
              key={i}
              className={`h-6 rounded flex items-center justify-center text-[9px] font-mono ${
                active
                  ? 'bg-blue-500/60 text-blue-200'
                  : 'bg-gray-800/60 text-gray-600'
              }`}
              animate={active ? { opacity: [0.6, 1, 0.6] } : { opacity: 0.4 }}
              transition={{ duration: 0.8, repeat: active ? Infinity : 0 }}
            >
              {i}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Timings */}
      <div className="mb-3">
        <div className="text-gray-400 text-xs mb-1.5 font-medium uppercase tracking-wide">Тайминги</div>
        <div className="grid grid-cols-4 gap-1">
          {[
            { label: 'CL', value: ram.cl },
            { label: 'tRCD', value: ram.tRCD },
            { label: 'tRP', value: ram.tRP },
            { label: 'tRFC', value: 350 },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-800/60 rounded-lg p-1.5 text-center">
              <div className="text-gray-400 text-[9px]">{label}</div>
              <div className="text-blue-300 text-xs font-mono font-bold">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-emerald-400 text-xs font-mono font-bold">{ram.reads}</div>
          <div className="text-gray-500 text-[9px]">чтений</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-amber-400 text-xs font-mono font-bold">{ram.writes}</div>
          <div className="text-gray-500 text-[9px]">записей</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-blue-300 text-xs font-mono font-bold">{rowHitRate}%</div>
          <div className="text-gray-500 text-[9px]">row hit</div>
        </div>
      </div>

      {isActive && (
        <motion.div
          className="absolute inset-0 border-2 border-blue-400 rounded-2xl pointer-events-none"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
};
