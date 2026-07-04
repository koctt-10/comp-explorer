"""
NVMe SSD Model — NAND flash with pages, blocks, garbage collection.
"""
import random
from .types import SSDState


def create_initial_ssd() -> SSDState:
    """Create a fresh SSD state."""
    return SSDState()


def advance_ssd(ssd: SSDState, tick: int) -> SSDState:
    """
    Advance SSD state by one tick.
    Simulates page writes, garbage collection, wear.
    """
    pages = [list(block) for block in ssd.pages_filled]
    new_ssd = SSDState(
        total_size_gb=ssd.total_size_gb,
        used_size_gb=ssd.used_size_gb,
        read_speed_mbs=ssd.read_speed_mbs,
        write_speed_mbs=ssd.write_speed_mbs,
        wear_level=ssd.wear_level,
        garbage_collecting=ssd.garbage_collecting,
        pages_filled=pages,
        queue_depth=ssd.queue_depth,
        latency_us=ssd.latency_us,
    )

    # Trigger garbage collection occasionally
    if not ssd.garbage_collecting and random.random() < 0.005:
        new_ssd.garbage_collecting = True

    # GC completion
    if ssd.garbage_collecting and random.random() < 0.1:
        new_ssd.garbage_collecting = False
        # Reset some pages
        new_ssd.pages_filled = [
            [0 if random.random() < 0.3 else page for page in block]
            for block in new_ssd.pages_filled
        ]

    # Write some pages occasionally
    if random.random() < 0.05:
        block_idx = random.randint(0, len(new_ssd.pages_filled) - 1)
        page_idx = random.randint(0, len(new_ssd.pages_filled[block_idx]) - 1)
        new_ssd.pages_filled[block_idx][page_idx] = 1
        new_ssd.used_size_gb = min(ssd.total_size_gb, ssd.used_size_gb + 4)

    return new_ssd