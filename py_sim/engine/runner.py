"""
Main simulation runner — orchestrates all component models.
"""
from core.types import (
    SimulationState, SimulationMode, ScenarioType, GlobalStats
)
from core.cpu import create_initial_cpu, advance_pipeline
from core.gpu import create_initial_gpu, advance_gpu
from core.ram import create_initial_ram, advance_ram
from core.ssd import create_initial_ssd, advance_ssd
from core.bus import generate_scenario_particles, update_particles
from scenarios import get_scenario


class SimulationRunner:
    """
    Main simulation runner that coordinates all component models.
    Provides a clean API for the frontend to interact with.
    """

    def __init__(self, scenario_id: str = "idle"):
        self.state = create_initial_state(scenario_id)

    def start(self):
        self.state.running = True

    def pause(self):
        self.state.running = False

    def reset(self):
        scenario = self.state.scenario
        self.state = create_initial_state(scenario.value)

    def step(self):
        """Advance simulation by one tick."""
        if not self.state.running:
            return
        self.state = step_simulation(self.state)

    def set_speed(self, speed: int):
        self.state.speed = max(1, min(10, speed))

    def set_scenario(self, scenario_id: str):
        self.state = change_scenario(self.state, scenario_id)

    def set_mode(self, mode: str):
        try:
            self.state.mode = SimulationMode(mode)
        except ValueError:
            pass

    def get_state(self) -> dict:
        """Serialize state to a JSON-compatible dict for the frontend."""
        return self._serialize_state(self.state)

    def _serialize_state(self, state: SimulationState) -> dict:
        """Convert SimulationState to a plain dict for JSON serialization."""
        return {
            "running": state.running,
            "speed": state.speed,
            "tick": state.tick,
            "mode": state.mode.value,
            "scenario": state.scenario.value,
            "cpu": {
                "tick": state.cpu.tick,
                "registers": state.cpu.registers,
                "pc": state.cpu.pc,
                "pipeline": [
                    {
                        "id": s.id,
                        "name": s.name,
                        "shortName": s.short_name,
                        "instruction": s.instruction,
                        "stalled": s.stalled,
                        "hazardType": s.hazard_type.value if s.hazard_type else None,
                    }
                    for s in state.cpu.pipeline
                ],
                "caches": {
                    name: {
                        "name": c.name,
                        "size": c.size_kb,
                        "lineSize": c.line_size,
                        "associativity": c.associativity,
                        "latency": c.latency_cycles,
                        "hits": c.hits,
                        "misses": c.misses,
                    }
                    for name, c in state.cpu.caches.items()
                },
                "ipc": state.cpu.ipc,
                "frequency": state.cpu.frequency_ghz,
                "stallCycles": state.cpu.stall_cycles,
                "branchMispredictions": state.cpu.branch_mispredictions,
                "currentInstructionIndex": state.cpu.current_instruction_index,
            },
            "ram": {
                "totalSize": state.ram.total_size_mb,
                "usedSize": state.ram.used_size_mb,
                "frequency": state.ram.frequency_mhz,
                "cl": state.ram.cl,
                "tRCD": state.ram.trcd,
                "tRP": state.ram.trp,
                "bandwidth": state.ram.bandwidth_gbps,
                "reads": state.ram.reads,
                "writes": state.ram.writes,
                "activeBanks": state.ram.active_banks,
                "rowBufferHits": state.ram.row_buffer_hits,
                "rowBufferMisses": state.ram.row_buffer_misses,
                "latency": state.ram.latency_ns,
            },
            "gpu": {
                "coresActive": state.gpu.cores_active,
                "totalCores": state.gpu.total_cores,
                "vramUsed": state.gpu.vram_used_mb,
                "vramTotal": state.gpu.vram_total_mb,
                "utilization": state.gpu.utilization,
                "temperature": state.gpu.temperature,
                "warps": [
                    {
                        "id": w.id,
                        "active": w.active,
                        "divergent": w.divergent,
                        "stalled": w.stalled,
                        "instruction": w.instruction,
                        "progress": w.progress,
                    }
                    for w in state.gpu.warps
                ],
                "graphicsPipeline": [
                    {
                        "name": s.name,
                        "active": s.active,
                        "throughput": s.throughput,
                    }
                    for s in state.gpu.graphics_pipeline
                ],
                "trianglesProcessed": state.gpu.triangles_processed,
                "pixelsFilled": state.gpu.pixels_filled,
            },
            "ssd": {
                "totalSize": state.ssd.total_size_gb,
                "usedSize": state.ssd.used_size_gb,
                "readSpeed": state.ssd.read_speed_mbs,
                "writeSpeed": state.ssd.write_speed_mbs,
                "wearLevel": state.ssd.wear_level,
                "garbageCollecting": state.ssd.garbage_collecting,
                "pagesFilled": state.ssd.pages_filled,
                "queueDepth": state.ssd.queue_depth,
                "latency": state.ssd.latency_us,
            },
            "particles": [
                {
                    "id": p.id,
                    "x": p.x,
                    "y": p.y,
                    "targetX": p.target_x,
                    "targetY": p.target_y,
                    "color": p.color,
                    "size": p.size,
                    "speed": p.speed,
                    "label": p.label,
                    "progress": p.progress,
                    "sourceComponent": p.source_component,
                    "targetComponent": p.target_component,
                }
                for p in state.particles
            ],
            "events": [
                {
                    "id": e.id,
                    "tick": e.tick,
                    "type": e.type,
                    "source": e.source,
                    "target": e.target,
                    "data": e.data,
                }
                for e in state.events
            ],
            "stats": {
                "totalInstructions": state.stats.total_instructions,
                "totalCycles": state.stats.total_cycles,
                "ipc": state.stats.ipc,
                "cacheHitRate": state.stats.cache_hit_rate,
                "memoryBandwidthUsed": state.stats.memory_bandwidth_used,
                "gpuUtilization": state.stats.gpu_utilization,
            },
        }


def create_initial_state(scenario_id: str = "idle") -> SimulationState:
    """Create a fresh simulation state for the given scenario."""
    scenario = get_scenario(scenario_id)
    cpu = create_initial_cpu()
    cpu.instructions = scenario.instructions

    return SimulationState(
        running=False,
        speed=3,
        tick=0,
        mode=SimulationMode.INTERMEDIATE,
        scenario=scenario.id,
        cpu=cpu,
        ram=create_initial_ram(),
        gpu=create_initial_gpu(),
        ssd=create_initial_ssd(),
        particles=[],
        events=[],
        stats=GlobalStats(),
    )


def step_simulation(state: SimulationState) -> SimulationState:
    """Advance the simulation by one tick."""
    new_tick = state.tick + 1
    scenario = get_scenario(state.scenario.value)
    instructions = scenario.instructions

    # Advance CPU
    new_cpu, cpu_particles, cpu_events = advance_pipeline(
        state.cpu, instructions, new_tick
    )

    # Advance RAM
    new_ram = advance_ram(state.ram, new_tick)

    # Advance GPU
    is_gpu_scenario = state.scenario == ScenarioType.RAY_TRACE_FRAGMENT
    new_gpu = advance_gpu(state.gpu, is_gpu_scenario, new_tick)

    # Advance SSD
    new_ssd = advance_ssd(state.ssd, new_tick)

    # Update particles
    updated_particles = update_particles(state.particles)
    scenario_particles = generate_scenario_particles(
        state.scenario.value, new_tick
    )
    all_particles = (updated_particles + cpu_particles + scenario_particles)[-50:]

    # Update stats
    l1d = new_cpu.caches["L1d"]
    l2 = new_cpu.caches["L2"]
    l3 = new_cpu.caches["L3"]
    total_cache_ops = l1d.hits + l1d.misses + l2.hits + l2.misses
    total_hits = l1d.hits + l2.hits + l3.hits

    stats = GlobalStats(
        total_instructions=state.stats.total_instructions + 1,
        total_cycles=new_tick,
        ipc=new_cpu.ipc,
        cache_hit_rate=(total_hits / total_cache_ops * 100) if total_cache_ops > 0 else 0,
        memory_bandwidth_used=new_ram.reads * 64 / 1024,
        gpu_utilization=new_gpu.utilization,
    )

    # Keep last 20 events
    all_events = (state.events + cpu_events)[-20:]

    return SimulationState(
        running=state.running,
        speed=state.speed,
        tick=new_tick,
        mode=state.mode,
        scenario=state.scenario,
        cpu=new_cpu,
        ram=new_ram,
        gpu=new_gpu,
        ssd=new_ssd,
        particles=all_particles,
        events=all_events,
        stats=stats,
    )


def change_scenario(state: SimulationState, scenario_id: str) -> SimulationState:
    """Switch to a different scenario, resetting relevant state."""
    scenario = get_scenario(scenario_id)
    new_cpu = create_initial_cpu()
    new_cpu.instructions = scenario.instructions

    new_gpu = create_initial_gpu() if scenario_id == "ray_trace_fragment" else state.gpu

    return SimulationState(
        running=state.running,
        speed=state.speed,
        tick=0,
        mode=state.mode,
        scenario=scenario.id,
        cpu=new_cpu,
        ram=state.ram,
        gpu=new_gpu,
        ssd=state.ssd,
        particles=[],
        events=[],
        stats=GlobalStats(),
    )