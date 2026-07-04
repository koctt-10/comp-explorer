import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SimulationEvent } from '../simulation/types';

interface EventLogProps {
  events: SimulationEvent[];
}

const EVENT_CONFIG: Record<string, { color: string; bg: string; label: string; icon: string }> = {
  instruction_fetch: { color: 'text-violet-300', bg: 'bg-violet-500/10', label: 'IF', icon: '→' },
  decode: { color: 'text-blue-300', bg: 'bg-blue-500/10', label: 'ID', icon: '🔍' },
  execute: { color: 'text-emerald-300', bg: 'bg-emerald-500/10', label: 'EX', icon: '⚡' },
  cache_hit: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'HIT', icon: '✓' },
  cache_miss: { color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'MISS', icon: '✗' },
  branch_mispredict: { color: 'text-rose-400', bg: 'bg-rose-500/10', label: 'MISS', icon: '⚠' },
  branch_predict: { color: 'text-teal-400', bg: 'bg-teal-500/10', label: 'BTB', icon: '→' },
  dram_read: { color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'DRAM', icon: '↓' },
  dram_write: { color: 'text-indigo-400', bg: 'bg-indigo-500/10', label: 'DRAM', icon: '↑' },
  memory_access: { color: 'text-cyan-400', bg: 'bg-cyan-500/10', label: 'MEM', icon: '💾' },
  writeback: { color: 'text-pink-400', bg: 'bg-pink-500/10', label: 'WB', icon: '✎' },
  gpu_warp: { color: 'text-teal-400', bg: 'bg-teal-500/10', label: 'WARP', icon: '⊞' },
  data_transfer: { color: 'text-sky-400', bg: 'bg-sky-500/10', label: 'DMA', icon: '⇄' },
};

const eventMessages: Record<string, (e: SimulationEvent) => string> = {
  cache_hit: (_e) => `L1d hit`,
  cache_miss: (e) => `L1d miss → ${e.target}: 0x${((e.data?.address as number) || 0).toString(16)}`,
  branch_mispredict: (e) => `Сброс конвейера: ${e.data?.instruction}`,
  branch_predict: (_e) => `BTB: предсказание`,
  dram_read: (_e) => `DRAM чтение: 64B`,
  dram_write: (_e) => `DRAM запись: 64B`,
};

export const EventLog: React.FC<EventLogProps> = ({ events }) => {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-white font-semibold text-sm">Журнал событий</span>
        </div>
        <span className="text-gray-500 text-xs">{events.length} событий</span>
      </div>

      <div
        ref={logRef}
        className="flex-1 overflow-y-auto space-y-1 max-h-48 pr-1 scrollbar-thin"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#374151 transparent' }}
      >
        <AnimatePresence initial={false}>
          {events.map((event) => {
            const config = EVENT_CONFIG[event.type] || {
              color: 'text-gray-400',
              bg: 'bg-gray-500/10',
              label: '?',
              icon: '•',
            };
            const message = eventMessages[event.type]?.(event) || `${event.type}: ${event.source} → ${event.target}`;

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={`flex items-start gap-2 rounded-lg px-2 py-1.5 ${config.bg}`}
              >
                <span className={`text-[10px] font-mono font-bold rounded px-1 ${config.color} bg-black/20 shrink-0`}>
                  {config.label}
                </span>
                <span className="text-gray-400 text-[10px] font-mono shrink-0">
                  #{event.tick.toString().padStart(4, '0')}
                </span>
                <span className={`${config.color} text-[10px] leading-tight`}>
                  {config.icon} {message}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {events.length === 0 && (
          <div className="text-gray-600 text-xs text-center py-4">
            Запустите симуляцию для просмотра событий
          </div>
        )}
      </div>
    </div>
  );
};
