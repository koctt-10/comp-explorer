"""
DRAM Model — Bank organization, timings, row buffer management.
"""
import random
from .types import RAMState


def create_initial_ram() -> RAMState:
    """Create a fresh RAM state."""
    return RAMState()


def advance_ram(ram: RAMState, tick: int) -> RAMState:
    """
    Advance RAM state by one tick.
    Simulates bank activation, row buffer hits/misses, refresh cycles.
    """
    new_ram = RAMState(
        total_size_mb=ram.total_size_mb,
        used_size_mb=ram.used_size_mb,
        frequency_mhz=ram.frequency_mhz,
        cl=ram.cl,
        trcd=ram.trcd,
        trp=ram.trp,
        bandwidth_gbps=ram.bandwidth_gbps,
        reads=ram.reads,
        writes=ram.writes,
        active_banks=[False] * 16,
        row_buffer_hits=ram.row_buffer_hits,
        row_buffer_misses=ram.row_buffer_misses,
        latency_ns=ram.latency_ns,
    )

    # Simulate bank activity
    for i in range(16):
        new_ram.active_banks[i] = random.random() < 0.15

    # Simulate read/write operations
    if random.random() < 0.3:
        new_ram.reads += 1
        if random.random() < 0.6:
            new_ram.row_buffer_hits += 1
        else:
            new_ram.row_buffer_misses += 1

    if random.random() < 0.15:
        new_ram.writes += 1

    # Gradual memory usage
    new_ram.used_size_mb = min(ram.total_size_mb, ram.used_size_mb + (4 if random.random() < 0.1 else 0))

    return new_ram