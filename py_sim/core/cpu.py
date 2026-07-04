"""
CPU Model — 5-stage RISC-V pipeline with cache hierarchy and branch prediction.
"""
import random
from .types import (
    CPUState, CacheLevel, CacheEntry, PipelineStage,
    Instruction, InstructionType, HazardType,
    DataParticle, SimulationEvent
)

_particle_counter = [0]


def _next_particle_id() -> str:
    _particle_counter[0] += 1
    return f"p_{_particle_counter[0]}"


def _create_cache_level(name: str, size_kb: int, assoc: int, latency: int) -> CacheLevel:
    num_entries = min(size_kb * 4, 64)
    entries = [
        CacheEntry(
            address=i * 64,
            data=random.randint(0, 0xFFFF),
            valid=random.random() > 0.5,
            dirty=random.random() > 0.8,
            tag=i,
            last_access=0,
        )
        for i in range(num_entries)
    ]
    return CacheLevel(
        name=name,
        size_kb=size_kb,
        line_size=64,
        associativity=assoc,
        latency_cycles=latency,
        entries=entries,
    )


def create_initial_cpu() -> CPUState:
    """Create a fresh CPU state with default pipeline and caches."""
    cpu = CPUState()
    cpu.caches = {
        "L1i": _create_cache_level("L1i", 32, 8, 4),
        "L1d": _create_cache_level("L1d", 32, 8, 4),
        "L2": _create_cache_level("L2", 256, 8, 12),
        "L3": _create_cache_level("L3", 8192, 16, 40),
    }
    return cpu


def advance_pipeline(
    cpu: CPUState,
    instructions: list,
    tick: int,
) -> tuple:
    """
    Advance the CPU pipeline by one cycle.
    Returns (new_cpu, new_particles, events).
    """
    new_cpu = CPUState(
        tick=tick,
        registers=dict(cpu.registers),
        pc=cpu.pc,
        pipeline=[PipelineStage(s.id, s.name, s.short_name) for s in cpu.pipeline],
        caches={k: CacheLevel(
            name=v.name, size_kb=v.size_kb, line_size=v.line_size,
            associativity=v.associativity, latency_cycles=v.latency_cycles,
            hits=v.hits, misses=v.misses,
            entries=[CacheEntry(
                address=e.address, data=e.data, valid=e.valid,
                dirty=e.dirty, tag=e.tag, last_access=e.last_access
            ) for e in v.entries]
        ) for k, v in cpu.caches.items()},
        ipc=cpu.ipc,
        frequency_ghz=cpu.frequency_ghz,
        stall_cycles=cpu.stall_cycles,
        branch_mispredictions=cpu.branch_mispredictions,
        instructions=cpu.instructions,
        current_instruction_index=cpu.current_instruction_index,
    )

    new_particles = []
    events = []

    pipeline = new_cpu.pipeline

    # Shift pipeline stages: WB <- MEM <- EX <- ID <- IF
    pipeline[4] = PipelineStage(
        pipeline[3].id, pipeline[3].name, pipeline[3].short_name,
        pipeline[3].instruction, pipeline[3].stalled, pipeline[3].hazard_type
    )
    pipeline[3] = PipelineStage(
        pipeline[2].id, pipeline[2].name, pipeline[2].short_name,
        pipeline[2].instruction, pipeline[2].stalled, pipeline[2].hazard_type
    )
    pipeline[2] = PipelineStage(
        pipeline[1].id, pipeline[1].name, pipeline[1].short_name,
        pipeline[1].instruction, pipeline[1].stalled, pipeline[1].hazard_type
    )
    pipeline[1] = PipelineStage(
        pipeline[0].id, pipeline[0].name, pipeline[0].short_name,
        pipeline[0].instruction, pipeline[0].stalled, pipeline[0].hazard_type
    )

    # Fetch new instruction
    instr_idx = cpu.current_instruction_index % max(len(instructions), 1)
    instr = instructions[instr_idx] if instructions else None

    if instr:
        pipeline[0] = PipelineStage(
            "IF", "Выборка инструкции", "IF",
            f"{instr.mnemonic} {instr.operands}",
            False, None
        )

        # Simulate hazards
        has_raw = instr.type == InstructionType.ALU and random.random() < 0.15
        has_branch = instr.type == InstructionType.BRANCH
        has_miss = instr.type == InstructionType.LOAD and random.random() < 0.25

        if has_raw:
            pipeline[1].stalled = True
            pipeline[1].hazard_type = HazardType.RAW
            new_cpu.stall_cycles += 1
        elif has_branch and random.random() < 0.2:
            pipeline[0].stalled = True
            pipeline[0].hazard_type = HazardType.BRANCH
            new_cpu.branch_mispredictions += 1
            events.append(SimulationEvent(
                id=f"evt_{tick}",
                tick=tick,
                type="branch_mispredict",
                source="CPU",
                target="BTB",
                data={"instruction": instr.mnemonic},
            ))
        elif has_miss:
            pipeline[2].stalled = True
            new_cpu.caches["L1d"].misses += 1

            cache_hit = random.random() < 0.6
            if cache_hit:
                new_cpu.caches["L2"].hits += 1
            else:
                new_cpu.caches["L2"].misses += 1
                new_cpu.caches["L3"].hits += 1

            new_particles.append(DataParticle(
                id=_next_particle_id(),
                color="#60a5fa",
                label=f"0x{(instr.memory_address or 0):04x}",
                source_component="RAM",
                target_component="L1d",
            ))
            events.append(SimulationEvent(
                id=f"evt_miss_{tick}",
                tick=tick,
                type="cache_miss",
                source="L1d",
                target="L2" if cache_hit else "RAM",
                data={"address": instr.memory_address},
            ))
        else:
            if instr.type == InstructionType.LOAD:
                new_cpu.caches["L1d"].hits += 1
                events.append(SimulationEvent(
                    id=f"evt_hit_{tick}",
                    tick=tick,
                    type="cache_hit",
                    source="L1d",
                    target="CPU",
                    data={},
                ))

        # Clear hazards on later stages
        for i in range(2, 5):
            pipeline[i].stalled = False
            pipeline[i].hazard_type = None

    new_cpu.pipeline = pipeline
    new_cpu.current_instruction_index = (cpu.current_instruction_index + 1) % max(len(instructions), 1)
    new_cpu.pc = cpu.pc + 4
    new_cpu.registers["pc"] = new_cpu.pc

    # Calculate IPC
    completed = sum(1 for s in pipeline if s.instruction and not s.stalled)
    new_cpu.ipc = completed / 5.0 if completed > 0 else 0.0

    return new_cpu, new_particles, events