## Python Simulation Engine — CPU Atlas

This directory contains the Python simulation engine for the CPU Atlas project.

### Architecture

```
py_sim/
├── core/           # Core simulation models
│   ├── cpu.py      # CPU with 5-stage pipeline, caches, branch predictor
│   ├── gpu.py      # GPU with SIMT warps, graphics pipeline
│   ├── ram.py      # DRAM with banks, timings, refresh
│   ├── ssd.py      # NVMe SSD with NAND, garbage collection
│   ├── bus.py      # Data buses, PCIe, DMI
│   └── types.py    # Shared type definitions (dataclasses)
├── engine/         # Simulation engine
│   ├── scheduler.py # Discrete event scheduler
│   ├── runner.py    # Main simulation runner
│   └── state.py     # Global simulation state
├── scenarios/      # Built-in educational scenarios
│   ├── __init__.py
│   ├── sort_array.py
│   ├── matrix_multiply.py
│   ├── cache_miss.py
│   ├── branch_prediction.py
│   ├── ray_trace.py
│   └── memory_bandwidth.py
├── wasm/           # WebAssembly compilation
│   ├── bridge.py   # WASM bridge functions
│   └── setup.py    # Cython build config
├── tests/          # Test suite
│   ├── test_cpu.py
│   ├── test_gpu.py
│   ├── test_ram.py
│   └── test_scenarios.py
├── setup.py        # Package setup
├── pyproject.toml  # Python project config
├── requirements.txt
└── run_tests.py    # Test runner
```

### Development Setup

```bash
cd py_sim
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -e .
```

### Building to WebAssembly

```bash
cd py_sim/wasm
python setup.py build_ext --inplace
# or for WASM target:
cythonize -3 -o bridge.c bridge.py
# Then compile with Emscripten:
emcc bridge.c -o bridge.wasm
```

### Running Tests

```bash
cd py_sim
python run_tests.py