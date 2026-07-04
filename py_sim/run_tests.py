#!/usr/bin/env python3
"""
Test runner for the CPU Atlas Python simulation engine.
"""
import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from tests.test_cpu import (
    test_create_initial_cpu,
    test_advance_pipeline_empty,
    test_advance_pipeline_with_instructions,
    test_cache_hit_on_load,
    test_branch_mispredict,
    test_pipeline_stages_advance,
)

from tests.test_runner import (
    test_create_initial_state,
    test_step_simulation,
    test_step_simulation_multiple,
    test_change_scenario,
    test_simulation_runner,
    test_runner_set_speed,
    test_runner_set_scenario,
    test_runner_get_state,
)


def run_all():
    """Run all tests and report results."""
    tests = [
        ("CPU: create_initial_cpu", test_create_initial_cpu),
        ("CPU: advance_pipeline_empty", test_advance_pipeline_empty),
        ("CPU: advance_pipeline_with_instructions", test_advance_pipeline_with_instructions),
        ("CPU: cache_hit_on_load", test_cache_hit_on_load),
        ("CPU: branch_mispredict", test_branch_mispredict),
        ("CPU: pipeline_stages_advance", test_pipeline_stages_advance),
        ("Runner: create_initial_state", test_create_initial_state),
        ("Runner: step_simulation", test_step_simulation),
        ("Runner: step_simulation_multiple", test_step_simulation_multiple),
        ("Runner: change_scenario", test_change_scenario),
        ("Runner: simulation_runner", test_simulation_runner),
        ("Runner: set_speed", test_runner_set_speed),
        ("Runner: set_scenario", test_runner_set_scenario),
        ("Runner: get_state", test_runner_get_state),
    ]

    passed = 0
    failed = 0

    print("=" * 60)
    print("CPU Atlas — Python Simulation Engine Tests")
    print("=" * 60)
    print()

    for name, test_fn in tests:
        try:
            test_fn()
            print(f"  [PASS] {name}")
            passed += 1
        except AssertionError as e:
            print(f"  [FAIL] {name}: {e}")
            failed += 1
        except Exception as e:
            print(f"  [FAIL] {name}: {type(e).__name__}: {e}")
            failed += 1

    print()
    print("=" * 60)
    print(f"Results: {passed} passed, {failed} failed, {passed + failed} total")
    print("=" * 60)

    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_all())