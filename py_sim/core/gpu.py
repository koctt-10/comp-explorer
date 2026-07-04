"""
GPU Model — SIMT architecture with warp scheduling and graphics pipeline.
"""
import random
from .types import GPUState, WarpState


def create_initial_gpu() -> GPUState:
    """Create a fresh GPU state."""
    return GPUState()


def advance_gpu(gpu: GPUState, is_gpu_scenario: bool, tick: int) -> GPUState:
    """
    Advance GPU state by one tick.
    Returns new GPU state.
    """
    new_gpu = GPUState(
        total_cores=gpu.total_cores,
        vram_used_mb=gpu.vram_used_mb,
        vram_total_mb=gpu.vram_total_mb,
        warps=[WarpState(w.id, w.active, w.divergent, w.stalled, w.instruction, w.progress)
               for w in gpu.warps],
        graphics_pipeline=[type(s)(s.name, s.active, s.throughput)
                          for s in gpu.graphics_pipeline],
    )

    if is_gpu_scenario:
        for warp in new_gpu.warps:
            warp.active = random.random() < 0.7
            warp.divergent = random.random() < 0.2
            warp.stalled = random.random() < 0.1
            warp.progress = (warp.progress + 0.05) % 1.0

        active_warps = sum(1 for w in new_gpu.warps if w.active and not w.stalled)
        new_gpu.cores_active = active_warps * 256
        new_gpu.utilization = min(100.0, (active_warps / len(new_gpu.warps)) * 100.0)
        new_gpu.triangles_processed += random.randint(0, 100)
        new_gpu.pixels_filled += random.randint(0, 1000)
        new_gpu.temperature = min(85.0, 45.0 + new_gpu.utilization * 0.4)

        for stage in new_gpu.graphics_pipeline:
            stage.active = True
            stage.throughput = 60.0 + random.random() * 40.0
    else:
        new_gpu.utilization = max(0.0, gpu.utilization - 2.0)
        new_gpu.cores_active = int(new_gpu.utilization * 40)
        new_gpu.temperature = max(40.0, 45.0 + new_gpu.utilization * 0.4)
        for warp in new_gpu.warps:
            warp.active = False
        for stage in new_gpu.graphics_pipeline:
            stage.active = False
            stage.throughput = 0.0

    return new_gpu