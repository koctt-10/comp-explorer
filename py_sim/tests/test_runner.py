"""
Tests for the simulation runner.
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from engine.runner import create_initial_state, step_simulation, change_scenario, SimulationRunner


def test_create_initial_state():
    state = create_initial_state("sort_array")
    assert state is not None
    assert state.scenario.value == "sort_array"
    assert state.tick == 0
    assert state.running is False
    assert state.speed == 3
    assert len(state.cpu.instructions) > 0


def test_step_simulation():
    state = create_initial_state("sort_array")
    state.running = True
    new_state = step_simulation(state)
    assert new_state.tick == 1
    assert new_state.cpu.tick == 1


def test_step_simulation_multiple():
    state = create_initial_state("sort_array")
    state.running = True
    for _ in range(10):
        state = step_simulation(state)
    assert state.tick == 10
    assert state.stats.total_instructions > 0


def test_change_scenario():
    state = create_initial_state("sort_array")
    new_state = change_scenario(state, "matrix_multiply")
    assert new_state.scenario.value == "matrix_multiply"
    assert new_state.tick == 0
    assert len(new_state.events) == 0


def test_simulation_runner():
    runner = SimulationRunner("sort_array")
    assert runner.state.scenario.value == "sort_array"

    runner.start()
    assert runner.state.running is True

    runner.step()
    assert runner.state.tick == 1

    runner.pause()
    assert runner.state.running is False

    runner.reset()
    assert runner.state.tick == 0


def test_runner_set_speed():
    runner = SimulationRunner()
    runner.set_speed(5)
    assert runner.state.speed == 5
    runner.set_speed(0)  # Should clamp to 1
    assert runner.state.speed == 1
    runner.set_speed(20)  # Should clamp to 10
    assert runner.state.speed == 10


def test_runner_set_scenario():
    runner = SimulationRunner("idle")
    runner.set_scenario("ray_trace_fragment")
    assert runner.state.scenario.value == "ray_trace_fragment"


def test_runner_get_state():
    runner = SimulationRunner("sort_array")
    runner.start()
    runner.step()
    state_dict = runner.get_state()
    assert "cpu" in state_dict
    assert "ram" in state_dict
    assert "gpu" in state_dict
    assert "ssd" in state_dict
    assert "particles" in state_dict
    assert "events" in state_dict
    assert "stats" in state_dict
    assert state_dict["tick"] == 1


if __name__ == "__main__":
    test_create_initial_state()
    test_step_simulation()
    test_step_simulation_multiple()
    test_change_scenario()
    test_simulation_runner()
    test_runner_set_speed()
    test_runner_set_scenario()
    test_runner_get_state()
    print("All runner tests passed!")