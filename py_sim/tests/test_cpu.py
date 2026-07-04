"""
Tests for the CPU model.
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from core.cpu import create_initial_cpu, advance_pipeline
from core.types import Instruction, InstructionType


def test_create_initial_cpu():
    cpu = create_initial_cpu()
    assert cpu is not None
    assert len(cpu.pipeline) == 5
    assert cpu.pipeline[0].id == "IF"
    assert cpu.pipeline[4].id == "WB"
    assert "L1d" in cpu.caches
    assert "L2" in cpu.caches
    assert "L3" in cpu.caches
    assert cpu.frequency_ghz == 3.8
    assert cpu.registers["pc"] == 0x1000


def test_advance_pipeline_empty():
    cpu = create_initial_cpu()
    new_cpu, particles, events = advance_pipeline(cpu, [], 1)
    assert new_cpu.tick == 1
    assert new_cpu.pc == cpu.pc + 4


def test_advance_pipeline_with_instructions():
    cpu = create_initial_cpu()
    instructions = [
        Instruction(0x1000, "ADD", "x1, x2, x3", InstructionType.ALU, 1),
        Instruction(0x1004, "NOP", "", InstructionType.NOP, 1),
    ]
    cpu.instructions = instructions

    new_cpu, particles, events = advance_pipeline(cpu, instructions, 1)
    assert new_cpu.current_instruction_index == 1
    # First stage should have the instruction
    assert new_cpu.pipeline[0].instruction is not None


def test_cache_hit_on_load():
    cpu = create_initial_cpu()
    instructions = [
        Instruction(0x1000, "LW", "x1, 0(x0)", InstructionType.LOAD, 1, 0x2000),
    ]
    cpu.instructions = instructions

    # Run many times to see both hit and miss paths
    hits = 0
    for _ in range(100):
        test_cpu = create_initial_cpu()
        test_cpu.instructions = instructions
        _, _, events = advance_pipeline(test_cpu, instructions, 1)
        if any(e.type == "cache_hit" for e in events):
            hits += 1

    # Should have some hits (probability ~75%)
    assert hits > 0


def test_branch_mispredict():
    cpu = create_initial_cpu()
    instructions = [
        Instruction(0x1000, "BNE", "x1, x0, loop", InstructionType.BRANCH, 1, 0x1000),
    ]
    cpu.instructions = instructions

    mispredicts = 0
    for _ in range(100):
        test_cpu = create_initial_cpu()
        test_cpu.instructions = instructions
        new_cpu, _, events = advance_pipeline(test_cpu, instructions, 1)
        if any(e.type == "branch_mispredict" for e in events):
            mispredicts += 1

    # Should have some mispredicts (probability ~20%)
    assert mispredicts > 0


def test_pipeline_stages_advance():
    cpu = create_initial_cpu()
    instructions = [
        Instruction(0x1000, "ADD", "x1, x2, x3", InstructionType.ALU, 1),
    ]
    cpu.instructions = instructions

    # Run 5 ticks to fill the pipeline
    for tick in range(1, 6):
        cpu, _, _ = advance_pipeline(cpu, instructions, tick)

    # After 5 ticks, instructions should be flowing through the pipeline
    # At minimum, the first stage should have an instruction
    has_instruction = any(s.instruction is not None for s in cpu.pipeline)
    assert has_instruction, "No instructions in any pipeline stage after 5 ticks"


if __name__ == "__main__":
    test_create_initial_cpu()
    test_advance_pipeline_empty()
    test_advance_pipeline_with_instructions()
    test_cache_hit_on_load()
    test_branch_mispredict()
    test_pipeline_stages_advance()
    print("All CPU tests passed!")