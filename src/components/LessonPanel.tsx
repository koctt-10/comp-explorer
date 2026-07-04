import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SCENARIOS } from '../simulation/scenarios';
import type { ScenarioType } from '../simulation/types';

interface LessonPanelProps {
  scenario: ScenarioType;
  onClose: () => void;
}

const LESSON_CONTENT: Record<string, {
  title: string;
  icon: string;
  color: string;
  sections: { heading: string; body: string }[];
  quiz: { question: string; options: string[]; correct: number };
}> = {
  sort_array: {
    title: 'Конвейер процессора',
    icon: '⚙️',
    color: 'violet',
    sections: [
      {
        heading: 'Как работает конвейер',
        body: 'Каждая инструкция проходит 5 стадий: выборка (IF), декодирование (ID), выполнение (EX), доступ к памяти (MEM) и запись результата (WB). Пока одна инструкция в EX, следующая уже в ID — это и есть конвейер.',
      },
      {
        heading: 'Зависимость данных (RAW)',
        body: 'Read-After-Write: инструкция ADD пытается прочитать регистр, который ещё записывает предыдущая LW. Конвейер вставляет «пузырь» (NOP) и ждёт. Современные CPU решают это через data forwarding.',
      },
      {
        heading: 'Загрузка из памяти',
        body: 'Инструкция LW (Load Word) обращается к L1d-кэшу. При промахе данные запрашиваются из L2, L3 или RAM. Это может занять 4–200 циклов — главный источник задержек.',
      },
    ],
    quiz: {
      question: 'Сколько циклов займёт промах L1 кэша до уровня RAM?',
      options: ['1–4 цикла', '4–12 циклов', '40–200 циклов', '1000+ циклов'],
      correct: 2,
    },
  },
  matrix_multiply: {
    title: 'Кэш и доступ к памяти',
    icon: '🔢',
    color: 'blue',
    sections: [
      {
        heading: 'Умножение матриц и кэш',
        body: 'Классическое умножение матриц A×B обходит матрицу B по столбцам — не cache-friendly. Каждый элемент B[j][k] находится в разных кэш-линиях, что вызывает постоянные промахи L1.',
      },
      {
        heading: 'Cache-friendly алгоритм',
        body: 'Простое изменение порядка циклов (j↔k) делает доступ к B последовательным — и скорость растёт в 10–100 раз. Этот принцип лежит в основе всех оптимизаций BLAS-библиотек.',
      },
      {
        heading: 'Блочное умножение (tiling)',
        body: 'Разбивая матрицы на блоки, умещающиеся в L2/L3, мы максимизируем повторное использование данных. GPU использует shared memory как программируемый кэш для той же цели.',
      },
    ],
    quiz: {
      question: 'Почему column-major обход матрицы медленнее row-major?',
      options: [
        'Из-за более сложных вычислений',
        'Элементы столбца не в одной кэш-линии',
        'Процессор не умеет работать со столбцами',
        'Матрица слишком большая',
      ],
      correct: 1,
    },
  },
  cache_miss_demo: {
    title: 'Иерархия кэш-памяти',
    icon: '💥',
    color: 'amber',
    sections: [
      {
        heading: 'Пирамида задержек',
        body: 'L1 кэш: 32–64 KB, 4 цикла. L2: 256 KB–1 MB, 12 циклов. L3: 4–64 MB, 40 циклов. RAM: ГБ, 200+ циклов. Промах на каждом уровне — это многократное увеличение задержки.',
      },
      {
        heading: 'Pointer chasing',
        body: 'Связные списки — худший паттерн для кэша: каждый элемент указывает на случайный адрес в памяти. Предсказатель предвыборки не может угадать следующий адрес → постоянные промахи L3.',
      },
      {
        heading: 'Working set и кэш',
        body: 'Пока рабочее множество умещается в L2, программа работает быстро. Как только оно превышает L3 — производительность падает в десятки раз из-за обращений к DRAM.',
      },
    ],
    quiz: {
      question: 'Что такое "cache line"?',
      options: [
        'Адрес в памяти',
        'Минимальная единица передачи данных кэша (64 байта)',
        'Размер кэша L1',
        'Строка кода программы',
      ],
      correct: 1,
    },
  },
  branch_prediction: {
    title: 'Предсказание переходов',
    icon: '🔀',
    color: 'rose',
    sections: [
      {
        heading: 'Зачем предсказывать',
        body: 'Конвейер не может ждать результата условного перехода: к моменту его вычисления (стадия EX) в конвейере уже 2 инструкции. Если угадать неправильно — сброс конвейера = ~15 потерянных циклов.',
      },
      {
        heading: 'Branch Target Buffer (BTB)',
        body: 'Таблица, запоминающая историю переходов: брали ли мы этот переход в прошлый раз? 2-битные счётчики дают 95%+ точность на регулярных циклах, но плохо работают на хаотичных ветвлениях.',
      },
      {
        heading: 'Спекулятивное выполнение',
        body: 'Современные CPU не ждут — они спекулятивно выполняют предсказанную ветку. При ошибке — rollback. Именно здесь живут уязвимости Spectre/Meltdown: они эксплуатируют побочные эффекты спекуляции.',
      },
    ],
    quiz: {
      question: 'Чем грозит ошибка предсказания перехода в глубоком конвейере?',
      options: [
        'Программа завершается с ошибкой',
        'Сброс и повтор всех спекулятивных инструкций (~15 циклов)',
        'Снижение тактовой частоты',
        'Запись неверных данных в память',
      ],
      correct: 1,
    },
  },
  ray_trace_fragment: {
    title: 'Архитектура GPU и SIMT',
    icon: '✨',
    color: 'cyan',
    sections: [
      {
        heading: 'SIMT: одна инструкция, много потоков',
        body: 'GPU запускает тысячи потоков параллельно. Потоки группируются в warp\'ы по 32 (NVIDIA) и выполняют одну инструкцию синхронно. Это позволяет скрыть задержки памяти: пока один warp ждёт — другой работает.',
      },
      {
        heading: 'Warp divergence',
        body: 'Если потоки в warp\'е идут по разным ветвям if/else — GPU вынужден выполнить обе ветки последовательно, маскируя неактивные потоки. Occupancy падает — производительность тоже.',
      },
      {
        heading: 'Графический конвейер',
        body: 'Vertex Shader → Rasterizer → Fragment Shader → Output Merger. Растеризатор разбивает треугольники на фрагменты-пиксели. Fragment Shader запускается для каждого пикселя — именно здесь живут эффекты освещения.',
      },
    ],
    quiz: {
      question: 'Почему if/else внутри шейдера замедляет GPU?',
      options: [
        'GPU не умеет вычислять условия',
        'Warp divergence: оба пути выполняются последовательно',
        'Условия требуют больше регистров',
        'Компилятор не оптимизирует шейдеры',
      ],
      correct: 1,
    },
  },
  memory_bandwidth: {
    title: 'Оперативная память DDR5',
    icon: '📊',
    color: 'blue',
    sections: [
      {
        heading: 'DRAM: динамическая память',
        body: 'Каждый бит хранится в конденсаторе с транзистором. Конденсаторы разряжаются → нужна регенерация каждые 64 мс (Refresh). Во время refresh банк недоступен — задержка tRFC может быть 350–500 нс.',
      },
      {
        heading: 'Тайминги и пропускная способность',
        body: 'CL-tRCD-tRP (например, 36-36-36) — задержки в тактах. CL = Column Latency. Первый доступ медленный, но при Row Buffer Hit следующие данные из той же строки приходят быстро (burst mode).',
      },
      {
        heading: 'DDR5 vs DDR4',
        body: 'DDR5 удвоил ширину внутренней шины, добавил встроенный управляющий чип (on-die ECC), частоту поднял до 6400+ MT/s. Пропускная способность одного модуля: 38–51 GB/s vs 25 GB/s у DDR4.',
      },
    ],
    quiz: {
      question: 'Что происходит при Row Buffer Hit?',
      options: [
        'Данные читаются из кэша процессора',
        'Строка в DRAM уже активирована → нет задержки Row Activate',
        'Данные записываются в SSD',
        'Регенерация строки памяти',
      ],
      correct: 1,
    },
  },
};

export const LessonPanel: React.FC<LessonPanelProps> = ({ scenario, onClose }) => {
  const [selectedAnswer, setSelectedAnswer] = React.useState<number | null>(null);
  const lesson = LESSON_CONTENT[scenario];

  if (!lesson) return null;

  const colorMap: Record<string, string> = {
    violet: 'border-violet-500/30 bg-violet-500/5',
    blue: 'border-blue-500/30 bg-blue-500/5',
    amber: 'border-amber-500/30 bg-amber-500/5',
    rose: 'border-rose-500/30 bg-rose-500/5',
    cyan: 'border-cyan-500/30 bg-cyan-500/5',
  };

  const headerColorMap: Record<string, string> = {
    violet: 'text-violet-300',
    blue: 'text-blue-300',
    amber: 'text-amber-300',
    rose: 'text-rose-300',
    cyan: 'text-cyan-300',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-gray-900/95 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-5 max-h-[80vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{lesson.icon}</span>
            <div>
              <h2 className={`text-lg font-bold ${headerColorMap[lesson.color]}`}>{lesson.title}</h2>
              <p className="text-gray-500 text-xs">{SCENARIOS[scenario]?.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Educational points from scenario */}
        {SCENARIOS[scenario]?.educationalPoints.length > 0 && (
          <div className={`rounded-xl p-3 mb-4 border ${colorMap[lesson.color]}`}>
            <div className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Ключевые концепции</div>
            <ul className="space-y-1">
              {SCENARIOS[scenario].educationalPoints.map((point, i) => (
                <li key={i} className="text-gray-300 text-xs flex items-start gap-1.5">
                  <span className={`${headerColorMap[lesson.color]} mt-0.5 shrink-0`}>▸</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Content sections */}
        <div className="space-y-4 mb-5">
          {lesson.sections.map((section, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <h3 className={`text-sm font-semibold ${headerColorMap[lesson.color]} mb-1.5`}>
                {section.heading}
              </h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                {section.body}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Quiz */}
        <div className={`rounded-xl p-4 border ${colorMap[lesson.color]}`}>
          <div className="text-xs font-semibold text-gray-400 mb-2.5 uppercase tracking-wide flex items-center gap-1.5">
            <span>🧠</span> Проверь себя
          </div>
          <p className="text-white text-sm mb-3">{lesson.quiz.question}</p>
          <div className="space-y-2">
            {lesson.quiz.options.map((option, i) => {
              const isSelected = selectedAnswer === i;
              const isCorrect = i === lesson.quiz.correct;
              const showResult = selectedAnswer !== null;

              return (
                <motion.button
                  key={i}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-all border ${
                    showResult
                      ? isCorrect
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : isSelected
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                        : 'bg-gray-800/30 border-gray-700/30 text-gray-500'
                      : 'bg-gray-800/50 border-gray-700/30 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
                  }`}
                  onClick={() => !showResult && setSelectedAnswer(i)}
                  whileTap={!showResult ? { scale: 0.98 } : {}}
                  disabled={showResult}
                >
                  <span className="mr-2 font-mono">{['A', 'B', 'C', 'D'][i]}.</span>
                  {option}
                  {showResult && isCorrect && <span className="ml-2">✓</span>}
                  {showResult && isSelected && !isCorrect && <span className="ml-2">✗</span>}
                </motion.button>
              );
            })}
          </div>
          {selectedAnswer !== null && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 text-xs px-3 py-2 rounded-lg ${
                selectedAnswer === lesson.quiz.correct
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
              }`}
            >
              {selectedAnswer === lesson.quiz.correct
                ? '✓ Верно! Отличное понимание материала.'
                : `✗ Не совсем. Правильный ответ: ${lesson.quiz.options[lesson.quiz.correct]}`}
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
