import type {
  SimulationState, CPUState, RAMState, GPUState, SSDState,
  PipelineStage, CacheLevel, WarpState, DataParticle, SimulationEvent,
  ScenarioType, Instruction
} from './types';
import { SCENARIOS } from './scenarios';

let particleIdCounter = 0;

function createParticle(
  sourceComponent: string,
  targetComponent: string,
  color: string,
  label?: string
): DataParticle {
  return {
    id: `p_${particleIdCounter++}`,
    x: 0, y: 0, targetX: 0, targetY: 0,
    color,
    size: 4,
    speed: 0.02,
    label,
    progress: 0,
    sourceComponent,
    targetComponent,
  };
}

function createCacheLevel(name: string, size: number, assoc: number, latency: number): CacheLevel {
  return {
    name,
    size,
    lineSize: 64,
    associativity: assoc,
    latency,
    hits: 0,
    misses: 0,
    entries: Array.from({ length: Math.min(size * 4, 64) }, (_, i) => ({
      address: i * 64,
      data: Math.floor(Math.random() * 0xFFFF),
      valid: Math.random() > 0.5,
      dirty: Math.random() > 0.8,
      tag: i,
      lastAccess: 0,
    })),
  };
}

function createInitialCPU(): CPUState {
  const pipeline: PipelineStage[] = [
    { id: 'IF', name: 'Выборка инструкции', shortName: 'IF', instruction: null, stalled: false },
    { id: 'ID', name: 'Декодирование', shortName: 'ID', instruction: null, stalled: false },
    { id: 'EX', name: 'Выполнение', shortName: 'EX', instruction: null, stalled: false },
    { id: 'MEM', name: 'Доступ к памяти', shortName: 'MEM', instruction: null, stalled: false },
    { id: 'WB', name: 'Запись результата', shortName: 'WB', instruction: null, stalled: false },
  ];

  return {
    tick: 0,
    registers: {
      x0: 0, x1: 0, x2: 0, x3: 0, x4: 0, x5: 0,
      x6: 0, x7: 0, x8: 0, pc: 0x1000,
    },
    pc: 0x1000,
    pipeline,
    caches: {
      L1i: createCacheLevel('L1i', 32, 8, 4),
      L1d: createCacheLevel('L1d', 32, 8, 4),
      L2: createCacheLevel('L2', 256, 8, 12),
      L3: createCacheLevel('L3', 8192, 16, 40),
    },
    ipc: 0,
    frequency: 3.8,
    stallCycles: 0,
    branchMispredictions: 0,
    instructions: [],
    currentInstructionIndex: 0,
  };
}

function createInitialRAM(): RAMState {
  return {
    totalSize: 16384,
    usedSize: 4096,
    frequency: 6000,
    cl: 36,
    tRCD: 36,
    tRP: 36,
    bandwidth: 96,
    reads: 0,
    writes: 0,
    activeBanks: Array(16).fill(false),
    rowBufferHits: 0,
    rowBufferMisses: 0,
    latency: 72,
  };
}

function createInitialGPU(): GPUState {
  const warps: WarpState[] = Array.from({ length: 16 }, (_, i) => ({
    id: i,
    active: false,
    divergent: false,
    stalled: false,
    instruction: 'NOP',
    progress: 0,
  }));

  return {
    coresActive: 0,
    totalCores: 4096,
    vramUsed: 2048,
    vramTotal: 8192,
    utilization: 0,
    temperature: 45,
    warps,
    graphicsPipeline: [
      { name: 'Vertex Shader', active: false, throughput: 0 },
      { name: 'Rasterizer', active: false, throughput: 0 },
      { name: 'Fragment Shader', active: false, throughput: 0 },
      { name: 'Output Merger', active: false, throughput: 0 },
    ],
    trianglesProcessed: 0,
    pixelsFilled: 0,
  };
}

function createInitialSSD(): SSDState {
  const pages = Array.from({ length: 8 }, () =>
    Array.from({ length: 16 }, () => Math.random() > 0.4 ? 1 : 0)
  );
  return {
    totalSize: 1000,
    usedSize: 350,
    readSpeed: 7000,
    writeSpeed: 6500,
    wearLevel: 12,
    garbageCollecting: false,
    pagesFilled: pages,
    queueDepth: 0,
    latency: 50,
  };
}

export function createInitialState(scenario: ScenarioType = 'idle'): SimulationState {
  const cpu = createInitialCPU();
  const scenarioData = SCENARIOS[scenario];
  cpu.instructions = scenarioData?.instructions || [];

  return {
    running: false,
    speed: 3,
    tick: 0,
    mode: 'intermediate',
    scenario,
    cpu,
    ram: createInitialRAM(),
    gpu: createInitialGPU(),
    ssd: createInitialSSD(),
    particles: [],
    events: [],
    stats: {
      totalInstructions: 0,
      totalCycles: 0,
      ipc: 0,
      cacheHitRate: 0,
      memoryBandwidthUsed: 0,
      gpuUtilization: 0,
    },
  };
}

function advancePipeline(cpu: CPUState, instructions: Instruction[], tick: number): {
  cpu: CPUState;
  newParticles: DataParticle[];
  events: SimulationEvent[];
} {
  const newCpu = { ...cpu, tick };
  const newParticles: DataParticle[] = [];
  const events: SimulationEvent[] = [];

  // Move instructions through the pipeline
  const pipeline = [...cpu.pipeline.map(s => ({ ...s }))];

  // Shift pipeline stages
  pipeline[4] = { ...pipeline[3] };  // WB <- MEM
  pipeline[3] = { ...pipeline[2] };  // MEM <- EX
  pipeline[2] = { ...pipeline[1] };  // EX <- ID
  pipeline[1] = { ...pipeline[0] };  // ID <- IF

  // Fetch new instruction
  const instrIdx = cpu.currentInstructionIndex % Math.max(instructions.length, 1);
  const instr = instructions[instrIdx];

  if (instr) {
    pipeline[0] = {
      ...pipeline[0],
      instruction: `${instr.mnemonic} ${instr.operands}`,
      stalled: false,
    };

    // Simulate hazards
    const hasRAW = instr.type === 'ALU' && Math.random() < 0.15;
    const hasBranch = instr.type === 'BRANCH';
    const hasMiss = instr.type === 'LOAD' && Math.random() < 0.25;

    if (hasRAW) {
      pipeline[1].stalled = true;
      pipeline[1].hazardType = 'RAW';
      newCpu.stallCycles++;
    } else if (hasBranch && Math.random() < 0.2) {
      pipeline[0].stalled = true;
      pipeline[0].hazardType = 'branch';
      newCpu.branchMispredictions++;
      events.push({
        id: `evt_${tick}`,
        tick,
        type: 'branch_mispredict',
        source: 'CPU',
        target: 'BTB',
        data: { instruction: instr.mnemonic },
      });
    } else if (hasMiss) {
      pipeline[2].stalled = true;
      // Cache miss → L2 fetch
      newCpu.caches.L1d.misses++;

      const cacheHit = Math.random() < 0.6;
      if (cacheHit) {
        newCpu.caches.L2.hits++;
      } else {
        newCpu.caches.L2.misses++;
        newCpu.caches.L3.hits++;
      }

      // Emit data particle: RAM → Cache
      newParticles.push(createParticle('RAM', 'L1d', '#60a5fa', `0x${(instr.memoryAddress || 0).toString(16)}`));

      events.push({
        id: `evt_miss_${tick}`,
        tick,
        type: 'cache_miss',
        source: 'L1d',
        target: cacheHit ? 'L2' : 'RAM',
        data: { address: instr.memoryAddress },
      });
    } else {
      if (instr.type === 'LOAD') {
        newCpu.caches.L1d.hits++;
        events.push({ id: `evt_hit_${tick}`, tick, type: 'cache_hit', source: 'L1d', target: 'CPU', data: {} });
      }
    }

    // Clear hazards on later stages
    pipeline.forEach((stage, i) => {
      if (i > 1) stage.stalled = false;
    });
  }

  newCpu.pipeline = pipeline;
  newCpu.currentInstructionIndex = (cpu.currentInstructionIndex + 1) % Math.max(instructions.length, 1);
  newCpu.pc = cpu.pc + 4;
  newCpu.registers = { ...cpu.registers, pc: newCpu.pc };

  // Calculate IPC
  const completedInstructions = pipeline.filter(s => s.instruction && !s.stalled).length;
  newCpu.ipc = completedInstructions / 5;

  return { cpu: newCpu, newParticles, events };
}

function advanceRAM(ram: RAMState, _tick: number): RAMState {
  const newRam = { ...ram };
  // Simulate periodic bank activity
  const activeBanks = [...ram.activeBanks];
  activeBanks.forEach((_, i) => {
    activeBanks[i] = Math.random() < 0.15;
  });

  if (Math.random() < 0.3) {
    newRam.reads++;
    newRam.rowBufferHits += Math.random() < 0.6 ? 1 : 0;
    newRam.rowBufferMisses += Math.random() < 0.4 ? 1 : 0;
  }
  if (Math.random() < 0.15) {
    newRam.writes++;
  }

  newRam.activeBanks = activeBanks;
  newRam.usedSize = Math.min(ram.totalSize, ram.usedSize + (Math.random() < 0.1 ? 4 : 0));
  return newRam;
}

function advanceGPU(gpu: GPUState, scenario: ScenarioType, _tick: number): GPUState {
  const newGpu = { ...gpu };
  const isGPUScenario = scenario === 'ray_trace_fragment';

  if (isGPUScenario) {
    // Activate warps
    const warps = gpu.warps.map(w => ({
      ...w,
      active: Math.random() < 0.7,
      divergent: Math.random() < 0.2,
      stalled: Math.random() < 0.1,
      progress: (w.progress + 0.05) % 1,
    }));

    const activeWarps = warps.filter(w => w.active && !w.stalled).length;
    newGpu.warps = warps;
    newGpu.coresActive = Math.floor(activeWarps * 256);
    newGpu.utilization = Math.min(100, (activeWarps / warps.length) * 100);
    newGpu.trianglesProcessed += Math.floor(Math.random() * 100);
    newGpu.pixelsFilled += Math.floor(Math.random() * 1000);
    newGpu.temperature = Math.min(85, 45 + newGpu.utilization * 0.4);

    newGpu.graphicsPipeline = gpu.graphicsPipeline.map((stage) => ({
      ...stage,
      active: true,
      throughput: 60 + Math.random() * 40,
    }));
  } else {
    newGpu.utilization = Math.max(0, gpu.utilization - 2);
    newGpu.coresActive = Math.floor(newGpu.utilization * 40);
    newGpu.temperature = Math.max(40, 45 + newGpu.utilization * 0.4);
    newGpu.warps = gpu.warps.map(w => ({ ...w, active: false }));
    newGpu.graphicsPipeline = gpu.graphicsPipeline.map(s => ({ ...s, active: false, throughput: 0 }));
  }

  return newGpu;
}

function advanceSSD(ssd: SSDState, _tick: number): SSDState {
  const newSsd = { ...ssd };

  // Occasional garbage collection
  if (!ssd.garbageCollecting && Math.random() < 0.005) {
    newSsd.garbageCollecting = true;
  }
  if (ssd.garbageCollecting && Math.random() < 0.1) {
    newSsd.garbageCollecting = false;
    // Reset some pages
    newSsd.pagesFilled = ssd.pagesFilled.map(block =>
      block.map(page => (Math.random() < 0.3 ? 0 : page))
    );
  }

  // Write some pages occasionally
  if (Math.random() < 0.05) {
    const blockIdx = Math.floor(Math.random() * newSsd.pagesFilled.length);
    const pageIdx = Math.floor(Math.random() * newSsd.pagesFilled[blockIdx].length);
    newSsd.pagesFilled = newSsd.pagesFilled.map((block, bi) =>
      block.map((page, pi) => (bi === blockIdx && pi === pageIdx ? 1 : page))
    );
  }

  return newSsd;
}

function updateParticles(particles: DataParticle[]): DataParticle[] {
  return particles
    .map(p => ({ ...p, progress: p.progress + p.speed }))
    .filter(p => p.progress < 1);
}

function generateScenarioParticles(scenario: ScenarioType, tick: number): DataParticle[] {
  const particles: DataParticle[] = [];

  if (tick % 8 === 0) {
    switch (scenario) {
      case 'matrix_multiply':
        particles.push(createParticle('RAM', 'L1d', '#a78bfa', 'матрица A'));
        particles.push(createParticle('RAM', 'L1d', '#f472b6', 'матрица B'));
        break;
      case 'cache_miss_demo':
        if (tick % 3 === 0) {
          particles.push(createParticle('RAM', 'L3', '#ef4444', 'MISS'));
          particles.push(createParticle('L3', 'L2', '#f97316', 'MISS'));
          particles.push(createParticle('L2', 'L1d', '#eab308', 'MISS'));
        }
        break;
      case 'ray_trace_fragment':
        particles.push(createParticle('CPU', 'GPU', '#22d3ee', 'draw call'));
        particles.push(createParticle('GPU', 'VRAM', '#818cf8', 'texture'));
        break;
      case 'memory_bandwidth':
        particles.push(createParticle('RAM', 'CPU', '#34d399', '64B'));
        particles.push(createParticle('RAM', 'CPU', '#34d399', '64B'));
        break;
      default:
        if (tick % 12 === 0) {
          particles.push(createParticle('RAM', 'L1d', '#60a5fa', 'data'));
        }
        break;
    }
  }

  return particles;
}

export function stepSimulation(state: SimulationState): SimulationState {
  const newTick = state.tick + 1;
  const scenario = SCENARIOS[state.scenario];
  const instructions = scenario?.instructions || [];

  // Advance CPU
  const { cpu: newCpu, newParticles: cpuParticles, events: cpuEvents } =
    advancePipeline(state.cpu, instructions, newTick);

  // Advance RAM
  const newRam = advanceRAM(state.ram, newTick);

  // Advance GPU
  const newGpu = advanceGPU(state.gpu, state.scenario, newTick);

  // Advance SSD
  const newSsd = advanceSSD(state.ssd, newTick);

  // Update particles
  const updatedParticles = updateParticles(state.particles);
  const scenarioParticles = generateScenarioParticles(state.scenario, newTick);
  const allParticles = [...updatedParticles, ...cpuParticles, ...scenarioParticles].slice(-50);

  // Update stats
  const totalCacheOps =
    newCpu.caches.L1d.hits + newCpu.caches.L1d.misses +
    newCpu.caches.L2.hits + newCpu.caches.L2.misses;
  const totalHits = newCpu.caches.L1d.hits + newCpu.caches.L2.hits + newCpu.caches.L3.hits;

  const stats = {
    totalInstructions: state.stats.totalInstructions + 1,
    totalCycles: newTick,
    ipc: newCpu.ipc,
    cacheHitRate: totalCacheOps > 0 ? (totalHits / totalCacheOps) * 100 : 0,
    memoryBandwidthUsed: newRam.reads * 64 / 1024,
    gpuUtilization: newGpu.utilization,
  };

  // Keep last 20 events
  const allEvents = [...state.events, ...cpuEvents].slice(-20);

  return {
    ...state,
    tick: newTick,
    cpu: newCpu,
    ram: newRam,
    gpu: newGpu,
    ssd: newSsd,
    particles: allParticles,
    events: allEvents,
    stats,
  };
}

export function changeScenario(state: SimulationState, scenario: ScenarioType): SimulationState {
  const scenarioData = SCENARIOS[scenario];
  const newCpu = { ...state.cpu, instructions: scenarioData?.instructions || [], currentInstructionIndex: 0 };

  const newGpu = scenario === 'ray_trace_fragment'
    ? { ...state.gpu, utilization: 0 }
    : state.gpu;

  return {
    ...state,
    scenario,
    cpu: newCpu,
    gpu: newGpu,
    particles: [],
    events: [],
  };
}
