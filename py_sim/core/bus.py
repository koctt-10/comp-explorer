"""
Bus Model — Data buses connecting components (PCIe, DMI, Memory Bus).
"""
from .types import DataParticle


def create_particle(
    source: str,
    target: str,
    color: str = "#60a5fa",
    label: str = None,
) -> DataParticle:
    """Create a data particle for bus visualization."""
    import random
    return DataParticle(
        id=f"p_{random.randint(0, 999999)}",
        color=color,
        size=4,
        speed=0.02,
        label=label,
        progress=0.0,
        source_component=source,
        target_component=target,
    )


def generate_scenario_particles(scenario: str, tick: int) -> list:
    """Generate data particles based on the active scenario."""
    particles = []

    if tick % 8 != 0:
        return particles

    if scenario == "matrix_multiply":
        particles.append(create_particle("RAM", "L1d", "#a78bfa", "матрица A"))
        particles.append(create_particle("RAM", "L1d", "#f472b6", "матрица B"))
    elif scenario == "cache_miss_demo":
        if tick % 3 == 0:
            particles.append(create_particle("RAM", "L3", "#ef4444", "MISS"))
            particles.append(create_particle("L3", "L2", "#f97316", "MISS"))
            particles.append(create_particle("L2", "L1d", "#eab308", "MISS"))
    elif scenario == "ray_trace_fragment":
        particles.append(create_particle("CPU", "GPU", "#22d3ee", "draw call"))
        particles.append(create_particle("GPU", "VRAM", "#818cf8", "texture"))
    elif scenario == "memory_bandwidth":
        particles.append(create_particle("RAM", "CPU", "#34d399", "64B"))
        particles.append(create_particle("RAM", "CPU", "#34d399", "64B"))
    else:
        if tick % 12 == 0:
            particles.append(create_particle("RAM", "L1d", "#60a5fa", "data"))

    return particles


def update_particles(particles: list) -> list:
    """Update particle positions and remove completed ones."""
    updated = []
    for p in particles:
        p.progress += p.speed
        if p.progress < 1.0:
            updated.append(p)
    return updated