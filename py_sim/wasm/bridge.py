"""
WebAssembly bridge — provides C-compatible functions for WASM compilation.
This module is designed to be compiled with Cython and then to WASM via Emscripten.
"""
# cython: language_level=3

from ..engine.runner import SimulationRunner, create_initial_state, step_simulation, change_scenario
from ..core.types import SimulationState


# Global simulation state for WASM interop
_runner = None


def sim_init(scenario_id_ptr: int) -> int:
    """
    Initialize the simulation with a given scenario.
    Called from JavaScript via WASM.
    """
    global _runner
    # In WASM, strings are passed as pointers to null-terminated char arrays
    # For simplicity, we use a fixed scenario or parse from memory
    _runner = SimulationRunner("sort_array")
    return 1 if _runner else 0


def sim_start() -> None:
    """Start the simulation."""
    if _runner:
        _runner.start()


def sim_pause() -> None:
    """Pause the simulation."""
    if _runner:
        _runner.pause()


def sim_reset() -> None:
    """Reset the simulation."""
    if _runner:
        _runner.reset()


def sim_step() -> None:
    """Advance simulation by one tick."""
    if _runner and _runner.state.running:
        _runner.state = step_simulation(_runner.state)


def sim_set_speed(speed: int) -> None:
    """Set simulation speed (1-10)."""
    if _runner:
        _runner.set_speed(speed)


def sim_set_scenario(scenario_id_ptr: int) -> None:
    """Change the active scenario."""
    if _runner:
        # In real WASM, parse string from memory
        _runner.set_scenario("sort_array")


def sim_get_tick() -> int:
    """Get current tick count."""
    if _runner:
        return _runner.state.tick
    return 0


def sim_get_ipc() -> float:
    """Get current IPC value."""
    if _runner:
        return _runner.state.cpu.ipc
    return 0.0


def sim_get_cache_hits(level: int) -> int:
    """Get cache hits for a level (0=L1d, 1=L2, 2=L3)."""
    if not _runner:
        return 0
    levels = ["L1d", "L2", "L3"]
    if 0 <= level < len(levels):
        return _runner.state.cpu.caches[levels[level]].hits
    return 0


def sim_get_cache_misses(level: int) -> int:
    """Get cache misses for a level."""
    if not _runner:
        return 0
    levels = ["L1d", "L2", "L3"]
    if 0 <= level < len(levels):
        return _runner.state.cpu.caches[levels[level]].misses
    return 0


def sim_get_gpu_utilization() -> float:
    """Get GPU utilization percentage."""
    if _runner:
        return _runner.state.gpu.utilization
    return 0.0


def sim_get_ram_bandwidth() -> float:
    """Get RAM bandwidth in GB/s."""
    if _runner:
        return _runner.state.ram.bandwidth_gbps
    return 0.0


def sim_get_stall_cycles() -> int:
    """Get total stall cycles."""
    if _runner:
        return _runner.state.cpu.stall_cycles
    return 0


def sim_get_branch_mispredictions() -> int:
    """Get total branch mispredictions."""
    if _runner:
        return _runner.state.cpu.branch_mispredictions
    return 0


def sim_is_running() -> int:
    """Check if simulation is running (returns 1 or 0)."""
    if _runner:
        return 1 if _runner.state.running else 0
    return 0


def sim_get_state_json() -> str:
    """Get full simulation state as JSON string."""
    if _runner:
        import json
        return json.dumps(_runner.get_state(), ensure_ascii=False, default=str)
    return "{}"