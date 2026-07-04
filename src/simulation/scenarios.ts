import type { Scenario, Instruction } from './types';

const additionInstructions: Instruction[] = [
  { address: 0x1000, mnemonic: 'LW', operands: 'x1, 0(x0)', type: 'LOAD', cycles: 1, memoryAddress: 0x2000 },
  { address: 0x1004, mnemonic: 'LW', operands: 'x2, 4(x0)', type: 'LOAD', cycles: 1, memoryAddress: 0x2004 },
  { address: 0x1008, mnemonic: 'ADD', operands: 'x3, x1, x2', type: 'ALU', cycles: 1 },
  { address: 0x100C, mnemonic: 'SW', operands: 'x3, 8(x0)', type: 'STORE', cycles: 1, memoryAddress: 0x2008 },
  { address: 0x1010, mnemonic: 'NOP', operands: '', type: 'NOP', cycles: 1 },
];

const matrixInstructions: Instruction[] = [
  { address: 0x2000, mnemonic: 'LW', operands: 'x1, A[i][j]', type: 'LOAD', cycles: 1, memoryAddress: 0x3000 },
  { address: 0x2004, mnemonic: 'LW', operands: 'x2, B[j][k]', type: 'LOAD', cycles: 1, memoryAddress: 0x3100 },
  { address: 0x2008, mnemonic: 'MUL', operands: 'x3, x1, x2', type: 'ALU', cycles: 3 },
  { address: 0x200C, mnemonic: 'ADD', operands: 'x4, x4, x3', type: 'ALU', cycles: 1 },
  { address: 0x2010, mnemonic: 'ADDI', operands: 'x5, x5, 4', type: 'ALU', cycles: 1 },
  { address: 0x2014, mnemonic: 'BNE', operands: 'x5, x6, loop', type: 'BRANCH', cycles: 1, memoryAddress: 0x2000 },
  { address: 0x2018, mnemonic: 'SW', operands: 'x4, C[i][k]', type: 'STORE', cycles: 1, memoryAddress: 0x3200 },
  { address: 0x201C, mnemonic: 'NOP', operands: '', type: 'NOP', cycles: 1 },
];

const cacheMissInstructions: Instruction[] = [
  { address: 0x3000, mnemonic: 'LW', operands: 'x1, arr[0]', type: 'LOAD', cycles: 1, memoryAddress: 0x4000 },
  { address: 0x3004, mnemonic: 'LW', operands: 'x2, arr[256]', type: 'LOAD', cycles: 1, memoryAddress: 0x5000 },
  { address: 0x3008, mnemonic: 'LW', operands: 'x3, arr[512]', type: 'LOAD', cycles: 1, memoryAddress: 0x6000 },
  { address: 0x300C, mnemonic: 'ADD', operands: 'x4, x1, x2', type: 'ALU', cycles: 1 },
  { address: 0x3010, mnemonic: 'ADD', operands: 'x4, x4, x3', type: 'ALU', cycles: 1 },
  { address: 0x3014, mnemonic: 'SW', operands: 'x4, result', type: 'STORE', cycles: 1, memoryAddress: 0x7000 },
];

const branchInstructions: Instruction[] = [
  { address: 0x4000, mnemonic: 'ADDI', operands: 'x1, x0, 10', type: 'ALU', cycles: 1 },
  { address: 0x4004, mnemonic: 'BEQ', operands: 'x1, x0, end', type: 'BRANCH', cycles: 1, memoryAddress: 0x4020 },
  { address: 0x4008, mnemonic: 'ADDI', operands: 'x1, x1, -1', type: 'ALU', cycles: 1 },
  { address: 0x400C, mnemonic: 'MUL', operands: 'x2, x2, x1', type: 'ALU', cycles: 3 },
  { address: 0x4010, mnemonic: 'BNE', operands: 'x1, x0, loop', type: 'BRANCH', cycles: 1, memoryAddress: 0x4004 },
  { address: 0x4014, mnemonic: 'SW', operands: 'x2, result', type: 'STORE', cycles: 1, memoryAddress: 0x5000 },
  { address: 0x4018, mnemonic: 'NOP', operands: '', type: 'NOP', cycles: 1 },
];

export const SCENARIOS: Record<string, Scenario> = {
  idle: {
    id: 'idle',
    name: 'Ожидание',
    description: 'Процессор в режиме ожидания',
    difficulty: 'beginner',
    instructions: [{ address: 0x0, mnemonic: 'NOP', operands: '', type: 'NOP', cycles: 1 }],
    expectedDuration: 100,
    educationalPoints: [],
  },
  matrix_multiply: {
    id: 'matrix_multiply',
    name: 'Умножение матриц',
    description: 'Классическая O(n³) операция, демонстрирующая работу с памятью',
    difficulty: 'intermediate',
    instructions: matrixInstructions,
    expectedDuration: 200,
    educationalPoints: [
      'Умножение матриц — ключевой алгоритм в ML/Graphics',
      'Порядок обхода памяти критичен для кэша',
      'Cache-friendly доступ ускоряет в 10–100 раз',
    ],
  },
  sort_array: {
    id: 'sort_array',
    name: 'Сложение чисел',
    description: 'Загрузка операндов, сложение, сохранение результата',
    difficulty: 'beginner',
    instructions: additionInstructions,
    expectedDuration: 50,
    educationalPoints: [
      'Каждая инструкция проходит 5 стадий конвейера',
      'LOAD может вызвать задержку при промахе кэша',
      'Зависимость данных RAW: ADD ждёт результат LW',
    ],
  },
  ray_trace_fragment: {
    id: 'ray_trace_fragment',
    name: 'Трассировка лучей (GPU)',
    description: 'Фрагментный шейдер с расчётом освещения',
    difficulty: 'advanced',
    instructions: matrixInstructions,
    expectedDuration: 300,
    educationalPoints: [
      'GPU запускает тысячи потоков параллельно',
      'Warp divergence снижает эффективность',
      'Доступ к текстурам — главный bottleneck',
    ],
  },
  cache_miss_demo: {
    id: 'cache_miss_demo',
    name: 'Эпидемия промахов кэша',
    description: 'Случайный доступ к большому массиву',
    difficulty: 'intermediate',
    instructions: cacheMissInstructions,
    expectedDuration: 150,
    educationalPoints: [
      'Промах L1 стоит ~4 цикла → L2',
      'Промах L2 стоит ~12 циклов → L3',
      'Промах L3 стоит ~200 циклов → RAM',
      'Pointer chasing — худший паттерн доступа',
    ],
  },
  branch_prediction: {
    id: 'branch_prediction',
    name: 'Предсказание переходов',
    description: 'Цикл с условным переходом и факториал',
    difficulty: 'intermediate',
    instructions: branchInstructions,
    expectedDuration: 120,
    educationalPoints: [
      'Ошибка предсказания = сброс конвейера (~15 циклов)',
      'Branch predictor запоминает историю переходов',
      'Предсказуемые паттерны → 95%+ точность',
    ],
  },
  memory_bandwidth: {
    id: 'memory_bandwidth',
    name: 'Тест памяти',
    description: 'Измерение пропускной способности DDR5',
    difficulty: 'beginner',
    instructions: additionInstructions,
    expectedDuration: 80,
    educationalPoints: [
      'DDR5-6000 даёт ~96 GB/s пропускной способности',
      'Латентность RAM: 60–80 нс независимо от скорости',
      'Больше каналов памяти = больше пропускная способность',
    ],
  },
};
