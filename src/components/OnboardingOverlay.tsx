import React from 'react';
import { motion } from 'framer-motion';
import { useSimStore } from '../store/useSimStore';

export const OnboardingOverlay: React.FC = () => {
  const { dismissOnboarding, start } = useSimStore();

  const handleStart = () => {
    dismissOnboarding();
    start();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="relative max-w-2xl w-full mx-4 bg-gray-950/95 border border-gray-700/60 rounded-3xl p-8 overflow-hidden"
      >
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-48 bg-violet-600/10 blur-3xl rounded-full pointer-events-none" />

        {/* Header */}
        <div className="relative text-center mb-8">
          <motion.div
            className="text-6xl mb-4 select-none"
            animate={{ rotateY: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            🖥️
          </motion.div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            CPU Atlas
          </h1>
          <p className="text-gray-400 text-base">
            Живой интерактивный 3D-атлас компьютерного железа
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            {
              icon: '⚙️',
              title: 'Конвейер CPU',
              desc: 'Наблюдайте потактовое выполнение инструкций: IF → ID → EX → MEM → WB',
              color: 'border-violet-500/20 bg-violet-500/5',
            },
            {
              icon: '💾',
              title: 'Иерархия кэша',
              desc: 'Визуализация L1/L2/L3, промахов, задержек и поведения DRAM',
              color: 'border-blue-500/20 bg-blue-500/5',
            },
            {
              icon: '🎮',
              title: 'Графический GPU',
              desc: 'Warp\'ы, SIMT-выполнение, графический конвейер и трассировка лучей',
              color: 'border-cyan-500/20 bg-cyan-500/5',
            },
            {
              icon: '💿',
              title: 'NVMe SSD',
              desc: 'NAND-страницы, garbage collection, сравнение с HDD',
              color: 'border-emerald-500/20 bg-emerald-500/5',
            },
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className={`rounded-xl p-3.5 border ${f.color}`}
            >
              <div className="text-xl mb-1.5">{f.icon}</div>
              <div className="text-white text-sm font-semibold mb-1">{f.title}</div>
              <div className="text-gray-400 text-xs leading-relaxed">{f.desc}</div>
            </motion.div>
          ))}
        </div>

        {/* Instructions */}
        <div className="bg-gray-800/40 rounded-xl p-4 mb-6 border border-gray-700/30">
          <div className="text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">Как пользоваться</div>
          <ul className="space-y-1.5">
            {[
              '▶ Нажмите "Запуск" для начала симуляции',
              '🎚 Меняйте скорость от 1 до 10×',
              '🔬 Нажмите на компонент для подробной информации',
              '📖 Откройте урок для изучения теории',
              '⏭ Используйте "Шаг" для потактового анализа',
            ].map((step, i) => (
              <li key={i} className="text-gray-400 text-xs">{step}</li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <motion.button
          onClick={handleStart}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white font-semibold text-base hover:from-violet-500 hover:to-blue-500 transition-all shadow-lg shadow-violet-500/20"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          🚀 Начать исследование
        </motion.button>

        <p className="text-center text-gray-600 text-xs mt-3">
          Симуляция — упрощённая образовательная модель реальной архитектуры
        </p>
      </motion.div>
    </motion.div>
  );
};
