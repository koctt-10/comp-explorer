"""
Core type definitions for the CPU Atlas simulation engine.
All models use Python dataclasses for clean, type-safe state management.
"""
from dataclasses import dataclass, field
from typing import Optional
from enum import Enum


class HazardType(Enum):
    RAW = "RAW"
    WAR = "WAR"
    WAW = "WAW"
    STRUCTURAL = "structural"
    BRANCH = "branch"


class InstructionType(Enum):
    ALU = "ALU"
    LOAD = "LOAD"
    STORE = "STORE"
    BRANCH = "BRANCH"
    NOP = "NOP"


class ScenarioType(Enum):
    IDLE = "idle"
    SORT_ARRAY = "sort_array"
    MATRIX_MULTIPLY = "matrix_multiply"
    CACHE_MISS_DEMO = "cache_miss_demo"
    BRANCH_PREDICTION = "branch_prediction"
    RAY_TRACE_FRAGMENT = "ray_trace_fragment"
    MEMORY_BANDWIDTH = "memory_bandwidth"


class SimulationMode(Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


@dataclass
class Instruction:
    address: int
    mnemonic: str
    operands: str
    type: InstructionType
    cycles: int
    memory_address: Optional[int] = None


@dataclass
class PipelineStage:
    id: str
    name: str
    short_name: str
    instruction: Optional[str] = None
    stalled: bool = False
    hazard_type: Optional[HazardType] = None


@dataclass
class CacheEntry:
    address: int
    data: int
    valid: bool = True
    dirty: bool = False
    tag: int = 0
    last_access: int = 0


@dataclass
class CacheLevel:
    name: str
    size_kb: int
    line_size: int = 64
    associativity: int = 8
    latency_cycles: int = 4
    hits: int = 0
    misses: int = 0
    entries: list = field(default_factory=list)


@dataclass
class CPUState:
    tick: int = 0
    registers: dict = field(default_factory=lambda: {
        "x0": 0, "x1": 0, "x2": 0, "x3": 0,
        "x4": 0, "x5": 0, "x6": 0, "x7": 0, "x8": 0, "pc": 0x1000
    })
    pc: int = 0x1000
    pipeline: list = field(default_factory=lambda: [
        PipelineStage("IF", "Выборка инструкции", "IF"),
        PipelineStage("ID", "Декодирование", "ID"),
        PipelineStage("EX", "Выполнение", "EX"),
        PipelineStage("MEM", "Доступ к памяти", "MEM"),
        PipelineStage("WB", "Запись результата", "WB"),
    ])
    caches: dict = field(default_factory=dict)
    ipc: float = 0.0
    frequency_ghz: float = 3.8
    stall_cycles: int = 0
    branch_mispredictions: int = 0
    instructions: list = field(default_factory=list)
    current_instruction_index: int = 0


@dataclass
class WarpState:
    id: int
    active: bool = False
    divergent: bool = False
    stalled: bool = False
    instruction: str = "NOP"
    progress: float = 0.0


@dataclass
class GraphicsPipelineStage:
    name: str
    active: bool = False
    throughput: float = 0.0


@dataclass
class GPUState:
    cores_active: int = 0
    total_cores: int = 4096
    vram_used_mb: int = 2048
    vram_total_mb: int = 8192
    utilization: float = 0.0
    temperature: float = 45.0
    warps: list = field(default_factory=lambda: [
        WarpState(i) for i in range(16)
    ])
    graphics_pipeline: list = field(default_factory=lambda: [
        GraphicsPipelineStage("Vertex Shader"),
        GraphicsPipelineStage("Rasterizer"),
        GraphicsPipelineStage("Fragment Shader"),
        GraphicsPipelineStage("Output Merger"),
    ])
    triangles_processed: int = 0
    pixels_filled: int = 0


@dataclass
class RAMState:
    total_size_mb: int = 16384
    used_size_mb: int = 4096
    frequency_mhz: int = 6000
    cl: int = 36
    trcd: int = 36
    trp: int = 36
    bandwidth_gbps: float = 96.0
    reads: int = 0
    writes: int = 0
    active_banks: list = field(default_factory=lambda: [False] * 16)
    row_buffer_hits: int = 0
    row_buffer_misses: int = 0
    latency_ns: float = 72.0


@dataclass
class SSDState:
    total_size_gb: int = 1000
    used_size_gb: int = 350
    read_speed_mbs: int = 7000
    write_speed_mbs: int = 6500
    wear_level: int = 12
    garbage_collecting: bool = False
    pages_filled: list = field(default_factory=lambda: [
        [1 if (i + j) % 3 != 0 else 0 for j in range(16)]
        for i in range(8)
    ])
    queue_depth: int = 0
    latency_us: int = 50


@dataclass
class DataParticle:
    id: str
    x: float = 0.0
    y: float = 0.0
    target_x: float = 0.0
    target_y: float = 0.0
    color: str = "#60a5fa"
    size: int = 4
    speed: float = 0.02
    label: Optional[str] = None
    progress: float = 0.0
    source_component: str = ""
    target_component: str = ""


@dataclass
class SimulationEvent:
    id: str
    tick: int
    type: str
    source: str
    target: str
    data: dict = field(default_factory=dict)


@dataclass
class GlobalStats:
    total_instructions: int = 0
    total_cycles: int = 0
    ipc: float = 0.0
    cache_hit_rate: float = 0.0
    memory_bandwidth_used: float = 0.0
    gpu_utilization: float = 0.0


@dataclass
class Scenario:
    id: ScenarioType
    name: str
    description: str
    difficulty: SimulationMode
    instructions: list
    expected_duration_ticks: int
    educational_points: list


@dataclass
class SimulationState:
    running: bool = False
    speed: int = 3
    tick: int = 0
    mode: SimulationMode = SimulationMode.INTERMEDIATE
    scenario: ScenarioType = ScenarioType.IDLE
    cpu: CPUState = field(default_factory=CPUState)
    ram: RAMState = field(default_factory=RAMState)
    gpu: GPUState = field(default_factory=GPUState)
    ssd: SSDState = field(default_factory=SSDState)
    particles: list = field(default_factory=list)
    events: list = field(default_factory=list)
    stats: GlobalStats = field(default_factory=GlobalStats)