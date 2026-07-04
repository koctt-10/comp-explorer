import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSimStore } from './store/useSimStore';
import { CPUPanel } from './components/CPUPanel';
import { RAMPanel } from './components/RAMPanel';
import { GPUPanel } from './components/GPUPanel';
import { SSDPanel } from './components/SSDPanel';
import { SimulationControls } from './components/SimulationControls';
import { StatsPanel } from './components/StatsPanel';
import { EventLog } from './components/EventLog';
import { LessonPanel } from './components/LessonPanel';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { OnboardingOverlay } from './components/OnboardingOverlay';

function App() {
  const {
    sim,
    activeComponent,
    selectedLesson,
    showOnboarding,
    setActiveComponent,
    setSelectedLesson,
  } = useSimStore();

  const tickRef = useRef<() => void>(() => {});
  tickRef.current = () => useSimStore.getState().tick();

  const speedRef = useRef(1);
  speedRef.current = sim.speed;

  const runningRef = useRef(false);
  runningRef.current = sim.running;

  // Simulation loop
  useEffect(() => {
    let raf: number;
    let lastTime = 0;
    const BASE_INTERVAL = 400; // ms at speed 1

    const loop = (time: number) => {
      if (runningRef.current) {
        const interval = BASE_INTERVAL / speedRef.current;
        if (time - lastTime >= interval) {
          tickRef.current();
          lastTime = time;
        }
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans" style={{ fontFamily: 'system-ui, sans-serif' }}>
      {/* Onboarding */}
      <AnimatePresence>
        {showOnboarding && <OnboardingOverlay />}
      </AnimatePresence>

      {/* Lesson Panel Modal */}
      <AnimatePresence>
        {selectedLesson && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={(e) => e.target === e.currentTarget && setSelectedLesson(null)}
          >
            <div className="w-full max-w-xl">
              <LessonPanel
                scenario={sim.scenario}
                onClose={() => setSelectedLesson(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-gray-800/60 px-6 py-3 flex items-center justify-between bg-gray-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="text-xl select-none">🖥️</div>
          <div>
            <h1 className="text-white font-bold text-base leading-none">CPU Atlas</h1>
            <p className="text-gray-500 text-[10px]">Интерактивный 3D-атлас компьютерного железа</p>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 ml-4">
            <div className={`w-2 h-2 rounded-full ${sim.running ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`} />
            <span className={`text-xs ${sim.running ? 'text-emerald-400' : 'text-gray-500'}`}>
              {sim.running ? 'Симуляция активна' : 'Пауза'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Tick display */}
          <div className="hidden md:flex items-center gap-2 bg-gray-900 border border-gray-700/50 rounded-lg px-3 py-1.5">
            <span className="text-gray-500 text-xs">Такт:</span>
            <span className="text-violet-400 font-mono text-xs">{sim.tick.toString().padStart(6, '0')}</span>
          </div>

          {/* Mode badge */}
          <div className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
            sim.mode === 'beginner' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' :
            sim.mode === 'intermediate' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' :
            'text-rose-400 border-rose-500/30 bg-rose-500/10'
          }`}>
            {sim.mode === 'beginner' ? 'Начинающий' : sim.mode === 'intermediate' ? 'Средний' : 'Продвинутый'}
          </div>

          {/* Lesson button */}
          <button
            onClick={() => setSelectedLesson(sim.scenario)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600/20 border border-violet-500/30 text-violet-300 rounded-lg text-xs hover:bg-violet-600/30 transition-all"
          >
            <span>📖</span>
            <span className="hidden sm:inline">Урок</span>
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex h-[calc(100vh-57px)]">

        {/* Left sidebar - Controls */}
        <aside className="w-72 xl:w-80 shrink-0 border-r border-gray-800/60 overflow-y-auto p-3 space-y-3 bg-gray-950/50">
          <SimulationControls />
          <StatsPanel stats={sim.stats} cpu={sim.cpu} tick={sim.tick} />
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Architecture Diagram */}
          <ArchitectureDiagram sim={sim} />

          {/* Component panels grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <CPUPanel
              cpu={sim.cpu}
              isActive={activeComponent === 'cpu'}
              onClick={() => setActiveComponent(activeComponent === 'cpu' ? null : 'cpu')}
            />
            <RAMPanel
              ram={sim.ram}
              isActive={activeComponent === 'ram'}
              onClick={() => setActiveComponent(activeComponent === 'ram' ? null : 'ram')}
            />
            <GPUPanel
              gpu={sim.gpu}
              isActive={activeComponent === 'gpu'}
              onClick={() => setActiveComponent(activeComponent === 'gpu' ? null : 'gpu')}
            />
            <SSDPanel
              ssd={sim.ssd}
              isActive={activeComponent === 'ssd'}
              onClick={() => setActiveComponent(activeComponent === 'ssd' ? null : 'ssd')}
            />
          </div>
        </main>

        {/* Right sidebar - Events */}
        <aside className="w-72 xl:w-80 shrink-0 border-l border-gray-800/60 overflow-y-auto p-3 space-y-3 bg-gray-950/50">
          <EventLog events={sim.events} />

          {/* Educational points */}
          <AnimatePresence>
            {sim.scenario !== 'idle' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">💡</span>
                  <span className="text-white font-semibold text-sm">Ключевые концепции</span>
                </div>
                <ul className="space-y-2">
                  {((sim.scenario as string) !== 'idle' ? [
                    ...({
                      sort_array: ['Конвейер: 5 стадий IF→WB', 'RAW hazard → bubble/stall', 'L1 промах = +4–200 циклов'],
                      matrix_multiply: ['Cache-friendly: row-major', 'Tiling: блочное умножение', 'N³ операций → кэш критичен'],
                      cache_miss_demo: ['Pointer chasing → DRAM', 'Working set > L3 = медленно', 'Prefetcher не угадывает'],
                      branch_prediction: ['BTB: 2-bit saturating counter', 'Mispredict = -15 циклов', 'Spectre/Meltdown: спекуляция'],
                      ray_trace_fragment: ['SIMT: 32 потока = 1 warp', 'Divergence → последоват. исп.', 'Texture cache: spatial locality'],
                      memory_bandwidth: ['Row Buffer Hit = быстро', 'CL = latency в тактах', 'DDR5: ×2 ширина канала'],
                    } as Record<string, string[]>)[sim.scenario] || []
                  ] : []).map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-violet-400 shrink-0 text-sm mt-0.5">▸</span>
                      <span className="text-gray-400 text-xs leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedLesson(sim.scenario)}
                  className="mt-3 w-full py-2 text-xs text-violet-400 border border-violet-500/30 rounded-lg hover:bg-violet-500/10 transition-all"
                >
                  Подробный урок →
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick stats summary */}
          <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4">
            <div className="text-white font-semibold text-sm mb-3">Сводка системы</div>
            <div className="space-y-2">
              {[
                { label: 'CPU', val: `${sim.cpu.frequency} ГГц`, badge: `${sim.cpu.ipc.toFixed(1)} IPC`, color: 'text-violet-400' },
                { label: 'RAM', val: `DDR5-${sim.ram.frequency}`, badge: `${sim.ram.bandwidth}GB/s`, color: 'text-blue-400' },
                { label: 'GPU', val: `${sim.gpu.totalCores}K ядер`, badge: `${sim.gpu.utilization.toFixed(0)}%`, color: 'text-cyan-400' },
                { label: 'SSD', val: 'NVMe PCIe4', badge: `${(sim.ssd.readSpeed / 1000).toFixed(0)}GB/s`, color: 'text-emerald-400' },
              ].map(({ label, val, badge, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className={`text-xs font-mono font-bold w-8 ${color}`}>{label}</span>
                  <span className="text-gray-500 text-xs flex-1">{val}</span>
                  <span className={`text-xs font-mono ${color} bg-gray-800 px-1.5 py-0.5 rounded`}>{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
