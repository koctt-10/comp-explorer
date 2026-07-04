import React from 'react';
import { motion } from 'framer-motion';
import type { SSDState } from '../simulation/types';

interface SSDPanelProps {
  ssd: SSDState;
  isActive: boolean;
  onClick: () => void;
}

export const SSDPanel: React.FC<SSDPanelProps> = ({ ssd, isActive, onClick }) => {
  const usagePercent = (ssd.usedSize / ssd.totalSize) * 100;

  return (
    <motion.div
      className={`relative bg-gray-900/80 backdrop-blur-sm border rounded-2xl p-4 cursor-pointer transition-all duration-300 ${
        isActive ? 'border-emerald-400 shadow-lg shadow-emerald-500/20' : 'border-gray-700/50 hover:border-gray-600'
      }`}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      layout
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/30 flex items-center justify-center">
            <span className="text-emerald-300 text-xs font-bold">SSD</span>
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">NVMe SSD</h3>
            <p className="text-gray-400 text-xs">PCIe 4.0 x4 · 1 TB</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-emerald-300 font-mono text-sm">{(ssd.readSpeed / 1000).toFixed(1)} GB/s</div>
          <div className="text-gray-500 text-xs">{ssd.latency} мкс</div>
        </div>
      </div>

      {/* Storage usage */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">Хранилище</span>
          <span className="text-emerald-300 font-mono">{ssd.usedSize} / {ssd.totalSize} GB</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
            animate={{ width: `${usagePercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* NAND Flash visualization */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-gray-400 font-medium uppercase tracking-wide">NAND-страницы</span>
          {ssd.garbageCollecting && (
            <motion.span
              className="text-amber-400 text-[10px] flex items-center gap-1"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full inline-block" />
              GC активен
            </motion.span>
          )}
        </div>
        <div className="grid gap-0.5">
          {ssd.pagesFilled.map((block, bi) => (
            <div key={bi} className="flex gap-0.5 items-center">
              <span className="text-gray-600 text-[8px] w-4 font-mono">B{bi}</span>
              <div className="flex gap-0.5 flex-1">
                {block.map((page, pi) => (
                  <motion.div
                    key={pi}
                    className={`flex-1 h-3 rounded-sm ${
                      page === 1
                        ? ssd.garbageCollecting && Math.random() < 0.3
                          ? 'bg-amber-500/70'
                          : 'bg-emerald-600/70'
                        : 'bg-gray-800/60'
                    }`}
                    animate={ssd.garbageCollecting && page === 1 ? {
                      opacity: [0.5, 1, 0.5],
                    } : {}}
                    transition={{ duration: 0.5, repeat: ssd.garbageCollecting ? Infinity : 0 }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-1">
          <span className="flex items-center gap-1 text-[9px] text-gray-500">
            <span className="w-2 h-2 bg-emerald-600 rounded-sm inline-block" />занято
          </span>
          <span className="flex items-center gap-1 text-[9px] text-gray-500">
            <span className="w-2 h-2 bg-gray-800 rounded-sm inline-block" />свободно
          </span>
          {ssd.garbageCollecting && (
            <span className="flex items-center gap-1 text-[9px] text-gray-500">
              <span className="w-2 h-2 bg-amber-500 rounded-sm inline-block" />GC
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-emerald-400 text-xs font-mono font-bold">{ssd.readSpeed.toLocaleString()}</div>
          <div className="text-gray-500 text-[9px]">МБ/с чтение</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className="text-teal-400 text-xs font-mono font-bold">{ssd.writeSpeed.toLocaleString()}</div>
          <div className="text-gray-500 text-[9px]">МБ/с запись</div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-2 text-center">
          <div className={`text-xs font-mono font-bold ${ssd.wearLevel > 70 ? 'text-red-400' : ssd.wearLevel > 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {ssd.wearLevel}%
          </div>
          <div className="text-gray-500 text-[9px]">износ</div>
        </div>
      </div>

      {isActive && (
        <motion.div
          className="absolute inset-0 border-2 border-emerald-400 rounded-2xl pointer-events-none"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
};
