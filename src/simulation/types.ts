// Core simulation types for the CPU Atlas

export type ComponentType = 'cpu' | 'gpu' | 'ram' | 'ssd' | 'hdd' | 'bus';

export interface SimulationEvent {
  id: string;
  tick: number;
  type: 'instruction_fetch' | 'decode' | 'execute' | 'memory_access' | 'writeback'
    | 'cache_hit' | 'cache_miss' | 'branch_predict' | 'branch_mispredict'
    | 'dram_read' | 'dram_write' | 'gpu_warp' | 'data_transfer';
  source: string;
  target: string;
  data?: Record<string, unknown>;
}

export interface PipelineStage {
  id: string;
  name: string;
  shortName: string;
  instruction: string | null;
  stalled: boolean;
  hazardType?: 'RAW' | 'WAR' | 'WAW' | 'structural' | 'branch';
}

export interface CacheEntry {
  address: number;
  data: number;
  valid: boolean;
  dirty: boolean;
  tag: number;
  lastAccess: number;
}

export interface CacheLevel {
  name: string;
  size: number; // KB
  lineSize: number; // bytes
  associativity: number;
  latency: number; // cycles
  hits: number;
  misses: number;
  entries: CacheEntry[];
}

export interface CPUState {
  tick: number;
  registers: Record<string, number>;
  pc: number;
  pipeline: PipelineStage[];
  caches: {
    L1i: CacheLevel;
    L1d: CacheLevel;
    L2: CacheLevel;
    L3: CacheLevel;
  };
  ipc: number; // instructions per cycle
  frequency: number; // GHz
  stallCycles: number;
  branchMispredictions: number;
  instructions: Instruction[];
  currentInstructionIndex: number;
}

export interface Instruction {
  address: number;
  mnemonic: string;
  operands: string;
  type: 'ALU' | 'LOAD' | 'STORE' | 'BRANCH' | 'NOP';
  cycles: number;
  memoryAddress?: number;
}

export interface RAMState {
  totalSize: number; // MB
  usedSize: number; // MB
  frequency: number; // MHz
  cl: number;
  tRCD: number;
  tRP: number;
  bandwidth: number; // GB/s
  reads: number;
  writes: number;
  activeBanks: boolean[];
  rowBufferHits: number;
  rowBufferMisses: number;
  latency: number; // ns
}

export interface GPUState {
  coresActive: number;
  totalCores: number;
  vramUsed: number; // MB
  vramTotal: number; // MB
  utilization: number; // 0-100%
  temperature: number; // Celsius
  warps: WarpState[];
  graphicsPipeline: GraphicsPipelineStage[];
  trianglesProcessed: number;
  pixelsFilled: number;
}

export interface WarpState {
  id: number;
  active: boolean;
  divergent: boolean;
  stalled: boolean;
  instruction: string;
  progress: number; // 0-1
}

export interface GraphicsPipelineStage {
  name: string;
  active: boolean;
  throughput: number;
}

export interface SSDState {
  totalSize: number; // GB
  usedSize: number; // GB
  readSpeed: number; // MB/s
  writeSpeed: number; // MB/s
  wearLevel: number; // 0-100%
  garbageCollecting: boolean;
  pagesFilled: number[][];
  queueDepth: number;
  latency: number; // microseconds
}

export interface DataParticle {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  color: string;
  size: number;
  speed: number;
  label?: string;
  progress: number;
  sourceComponent: string;
  targetComponent: string;
}

export interface SimulationState {
  running: boolean;
  speed: number; // 1-10
  tick: number;
  mode: 'beginner' | 'intermediate' | 'advanced';
  scenario: ScenarioType;
  cpu: CPUState;
  ram: RAMState;
  gpu: GPUState;
  ssd: SSDState;
  particles: DataParticle[];
  events: SimulationEvent[];
  stats: GlobalStats;
}

export interface GlobalStats {
  totalInstructions: number;
  totalCycles: number;
  ipc: number;
  cacheHitRate: number;
  memoryBandwidthUsed: number;
  gpuUtilization: number;
}

export type ScenarioType =
  | 'matrix_multiply'
  | 'sort_array'
  | 'ray_trace_fragment'
  | 'cache_miss_demo'
  | 'branch_prediction'
  | 'memory_bandwidth'
  | 'idle';

export interface Scenario {
  id: ScenarioType;
  name: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  instructions: Instruction[];
  expectedDuration: number; // ticks
  educationalPoints: string[];
}
