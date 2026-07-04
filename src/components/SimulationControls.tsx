import React from 'react';
import { motion } from 'framer-motion';
import { useSimStore } from '../store/useSimStore';
import { SCENARIOS } from '../simulation/scenarios';
import type { ScenarioType } from '../simulation/types';

const SCENARIO_OPTIONS: { id: ScenarioType; label: string; icon: string }[] = [
  { id: 'sort_array', label: 'Сложение чисел', icon: '➕' },
  { id: 'matrix_multiply', label: 'Умножение матриц', icon: '🔢' },
  { id: 'cache_miss_demo', label: 'Промахи кэша', icon: '💥' },
  { id: 'branch_prediction', label: 'Предсказание переходов', icon: '🔀' },
  { id: 'ray_trace_fragment', label: 'Трассировка лучей', icon: '✨' },
  { id: 'memory_bandwidth', label: 'Тест памяти', icon: '📊' },
];

const MODE_OPTIONS: { id: 'beginner' | 'intermediate' | 'advanced'; label: string; color: string }[] = [
  { id: 'beginner', label: 'Начинающий', color: 'text-emerald-400' },
  { id: 'intermediate', label: 'Средний', color: 'text-amber-400' },
  { id: 'advanced', label: 'Продвинутый', color: 'text-rose-400' },
];

export const SimulationControls: React.FC = () => {
  const { sim, start, pause, reset, step, setSpeed, setScenario, setMode } = useSimStore();

  return (
    <div className="bg-gray-900/90 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 space-y-4">
      {/* Title */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
        <span className="text-white font-semibold text-sm">Пульт управления</span>
        <div className="ml-auto text-gray-500 text-xs font-mono">
          такт #{sim.tick.toString().padStart(6, '0')}
        </div>
      </div>

      {/* Play/Pause/Step/Reset */}
      <div className="flex gap-2">
        <motion.button
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
            sim.running
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30'
              : 'bg-violet-600/80 text-white hover:bg-violet-600 border border-violet-500/50'
          }`}
          onClick={sim.running ? pause : start}
          whileTap={{ scale: 0.97 }}
        >
          {sim.running ? (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              Пауза
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <polygon points="5,3 19,12 5,21" />
              </svg>
              Запуск
            </>
          )}
        </motion.button>

        <motion.button
          className="px-3 py-2.5 rounded-xl bg-gray-700/60 text-gray-300 hover:bg-gray-700 border border-gray-600/50 text-sm"
          onClick={step}
          whileTap={{ scale: 0.97 }}
          disabled={sim.running}
          title="Следующий такт"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <polygon points="5,3 15,12 5,21" />
            <rect x="17" y="3" width="2" height="18" rx="1" />
          </svg>
        </motion.button>

        <motion.button
          className="px-3 py-2.5 rounded-xl bg-gray-700/60 text-gray-300 hover:bg-gray-700 border border-gray-600/50 text-sm"
          onClick={reset}
          whileTap={{ scale: 0.97 }}
          title="Сброс"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.65 6.35A7.958 7.958 0 0012 4C7.58 4 4 7.58 4 12s3.58 8 8 8 8-3.58 8-8h-2c0 3.31-2.69 6-6 6s-6-2.69-6-6 2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L11 11h7V4l-2.35 2.35z" />
          </svg>
        </motion.button>
      </div>

      {/* Speed slider */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-gray-400">Скорость симуляции</span>
          <span className="text-violet-300 font-mono">{sim.speed}×</span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={sim.speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-violet-500"
        />
        <div className="flex justify-between text-[9px] text-gray-600 mt-0.5">
          <span>1 Гц</span>
          <span>максимум</span>
        </div>
      </div>

      {/* Scenarios */}
      <div>
        <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">Сценарий</div>
        <div className="grid grid-cols-2 gap-1.5">
          {SCENARIO_OPTIONS.map(({ id, label, icon }) => (
            <motion.button
              key={id}
              className={`text-left px-2.5 py-2 rounded-lg text-xs transition-all border ${
                sim.scenario === id
                  ? 'bg-violet-600/30 border-violet-500/50 text-violet-200'
                  : 'bg-gray-800/50 border-gray-700/30 text-gray-400 hover:border-gray-600 hover:text-gray-300'
              }`}
              onClick={() => { setScenario(id); }}
              whileTap={{ scale: 0.97 }}
            >
              <span className="mr-1">{icon}</span>
              <span className="leading-tight">{label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Difficulty mode */}
      <div>
        <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">Уровень детализации</div>
        <div className="flex gap-1">
          {MODE_OPTIONS.map(({ id, label, color }) => (
            <motion.button
              key={id}
              className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium transition-all border ${
                sim.mode === id
                  ? `bg-gray-700 border-gray-600 ${color}`
                  : 'bg-gray-800/50 border-gray-700/30 text-gray-500 hover:border-gray-600'
              }`}
              onClick={() => setMode(id)}
              whileTap={{ scale: 0.97 }}
            >
              {label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Current scenario info */}
      {SCENARIOS[sim.scenario] && (
        <div className="bg-gray-800/40 rounded-xl p-3 border border-gray-700/30">
          <div className="text-white text-xs font-semibold mb-1">
            {SCENARIOS[sim.scenario].name}
          </div>
          <p className="text-gray-400 text-[10px] leading-relaxed">
            {SCENARIOS[sim.scenario].description}
          </p>
        </div>
      )}
    </div>
  );
};
