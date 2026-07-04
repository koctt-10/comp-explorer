# CPU Atlas 🖥️

**Interactive 3D Hardware Atlas** — a cross-platform application that lets you see and "touch" how every computer component works: from the CPU pipeline to NAND flash pages in an SSD.

![Version](https://img.shields.io/badge/version-0.1.0-blueviolet)
![Build](https://img.shields.io/badge/build-passing-brightgreen)
![Python](https://img.shields.io/badge/python-3.11+-blue)
![TypeScript](https://img.shields.io/badge/typescript-5.9-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

### 🔬 Architecture Simulation
- **5-stage CPU pipeline**: IF → ID → EX → MEM → WB with RAW hazard visualization and stalls
- **L1/L2/L3 cache hierarchy**: hit/miss rates, latency at each level
- **GPU with SIMT architecture**: warps, divergence, graphics pipeline (Vertex → Raster → Fragment → Output)
- **DRAM with banks**: row activation, Row Buffer Hit/Miss, CL-tRCD-tRP timings
- **NVMe SSD**: NAND pages, garbage collection, wear leveling
- **Data buses**: DDR5, PCIe 5.0, DMI 4.0 with animated data particles

### 📚 Educational Scenarios
| Scenario | Level | Description |
|----------|-------|-------------|
| Number Addition | Beginner | LW → ADD → SW, pipeline basics |
| Matrix Multiply | Intermediate | Loops, cache-friendly access |
| Cache Misses | Intermediate | Pointer chasing, working set > L3 |
| Branch Prediction | Intermediate | BTB, mispredict, speculation |
| Ray Tracing (GPU) | Advanced | Warps, divergence, shaders |
| Memory Test | Beginner | DDR5, bandwidth, latency |

### 🎮 Interactivity
- **Control panel**: Play/Pause, step-by-step, speed 1–10×
- **Detailed panels**: every component with full information
- **Lessons with quizzes**: 6 lessons with interactive tests
- **Performance charts**: IPC, cache hit rate in real-time
- **Event log**: all micro-events of the simulation
- **SVG diagram**: motherboard with animated buses

---

## 🚀 Quick Start

### Option 1: Docker (recommended)

```bash
# Clone and build
cd project
docker compose up -d

# Open in browser
open http://localhost:8080
```

### Option 2: Local Development

```bash
# Frontend
cd project
npm install
npm run dev

# Open http://localhost:5173
```

### Option 3: Python API Server

```bash
# Start the simulation API server
cd project
docker compose --profile api-only up -d

# Or directly:
cd py_sim
python engine/server/api_server.py
```

---

## 🏗️ Project Architecture

```
project/
├── Dockerfile              # Docker build (multi-stage)
├── docker-compose.yml      # Docker Compose with healthcheck
├── .dockerignore
│
├── src/                           # Frontend (TypeScript + React)
│   ├── App.tsx                    # Main application
│   ├── main.tsx                   # Entry point
│   ├── index.css                  # Tailwind CSS 4 + styles
│   │
│   ├── components/                # UI components
│   │   ├── ArchitectureDiagram.tsx # SVG motherboard diagram
│   │   ├── CPUPanel.tsx           # Pipeline, cache, registers
│   │   ├── GPUPanel.tsx           # Warps, graphics pipeline
│   │   ├── RAMPanel.tsx           # DRAM banks, timings
│   │   ├── SSDPanel.tsx           # NAND pages, GC
│   │   ├── SimulationControls.tsx  # Control panel
│   │   ├── StatsPanel.tsx         # IPC, hit rate (Recharts)
│   │   ├── EventLog.tsx           # Event log
│   │   ├── LessonPanel.tsx        # Lessons with quizzes
│   │   ├── OnboardingOverlay.tsx  # Welcome screen
│   │   └── DataBus.tsx            # Canvas bus animation
│   │
│   ├── simulation/               # Simulation engine (TypeScript)
│   │   ├── engine.ts             # Main simulation loop
│   │   ├── scenarios.ts          # Educational scenarios
│   │   └── types.ts              # Data types
│   │
│   ├── store/
│   │   └── useSimStore.ts       # Zustand store
│   │
│   └── utils/
│       └── cn.ts                 # Tailwind merge
│
├── py_sim/                       # Python Simulation Engine
│   ├── core/                     # Component models
│   │   ├── types.py              # Dataclasses, enums
│   │   ├── cpu.py                # 5-stage pipeline + cache
│   │   ├── gpu.py                # SIMT, warps
│   │   ├── ram.py                # DRAM, banks, timings
│   │   ├── ssd.py                # NAND, garbage collection
│   │   └── bus.py                # Buses, data particles
│   │
│   ├── engine/                   # Simulation engine
│   │   ├── runner.py             # SimulationRunner + step()
│   │   └── server/               # HTTP API server
│   │       └── api_server.py     # REST API (std lib, zero deps)
│   │
│   ├── scenarios/                # 6 educational scenarios
│   │   ├── __init__.py
│   │   └── scenario_data.py      # Instructions + educational points
│   │
│   ├── wasm/                     # WASM bridge (Cython → Emscripten)
│   │   └── bridge.py             # C-compatible WASM functions
│   │
│   ├── tests/                    # Unit tests
│   │   ├── test_cpu.py           # CPU model tests
│   │   └── test_runner.py        # SimulationRunner tests
│   │
│   ├── run_tests.py              # Test runner
│   ├── pyproject.toml            # Python package config
│   └── README.md                 # Python module docs
│
├── package.json                  # Node.js dependencies
├── vite.config.ts                # Vite + singlefile
├── tsconfig.json                 # TypeScript config
└── README.md                     # This file
```

---

## 🐳 Docker Deployment

### Production Build

```bash
# Build and start
docker compose up -d

# View logs
docker compose logs -f

# Rebuild
docker compose build --no-cache
docker compose up -d
```

### Multi-stage Build

The Dockerfile uses **multi-stage build**:
1. **frontend-builder**: Node 22 → `npm ci` → `vite build` → 815 KB HTML
2. **python-engine**: Python 3.12 → copy simulation → tests
3. **production**: Nginx 1.27 + Python 3 → run both processes

Final image size: ~120 MB (Alpine Linux based).

### Healthcheck

```bash
# Health check
curl http://localhost:8080/health
# → OK

# API simulation state
curl http://localhost:8080/api/state
# → { "tick": 42, "cpu": {...}, ... }
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `API_PORT` | `8000` | Python API server port |
| `NGINX_PORT` | `80` | Nginx port (external) |
| `PYTHONUNBUFFERED` | `1` | Unbuffered stdout |

---

## 🧪 Testing

### Python (14 tests, 100% passing)

```bash
cd py_sim
python run_tests.py

# Result:
#   14 passed, 0 failed, 14 total
```

### Frontend Build

```bash
cd project
npm run build

# → dist/index.html (815 KB single file)
```

---

## 💻 Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.2 | UI components |
| TypeScript | 5.9 | Type safety |
| Tailwind CSS | 4.1 | Styling |
| Vite | 7.3 | Build tool |
| Three.js / R3F | 0.185 / 9.6 | 3D rendering |
| Framer Motion | 12.42 | Animations |
| Recharts | 3.9 | Charts |
| Zustand | 5.0 | State management |
| vite-plugin-singlefile | 2.3 | Single HTML build |

### Backend / Simulation
| Technology | Purpose |
|-----------|---------|
| Python 3.11+ | Simulation engine |
| Cython | C / WASM compilation |
| NumPy | Vectorized operations |
| Nginx 1.27 | HTTP server / reverse proxy |
| Docker / Compose | Containerization |

### Tools
| Tool | Purpose |
|------|---------|
| Blender | 3D models (glTF export) |
| Figma | UI/UX design |
| pytest | Python testing |
| GitHub Actions | CI/CD |

---

## 📈 Roadmap

| Phase | What's Implemented | Status |
|-------|-------------------|--------|
| **1. Core + CPU** | 5-stage RISC-V, L1 cache, registers, tick-by-tick mode | ✅ MVP |
| **2. Memory + Cache** | DRAM, banks, L2/L3, coherence, visual data flow | ✅ MVP |
| **3. GPU** | SIMT, warps, graphics pipeline, ray tracing | ✅ MVP |
| **4. Storage + Buses** | SSD/HDD, chipset, PCIe, DMI, full data path | ✅ MVP |
| **5. Education Platform** | Lessons, quizzes, LMS, sandbox | ✅ MVP |
| **Python Simulation** | Full Python engine with REST API | ✅ Release |
| **Docker Deployment** | Multi-stage Dockerfile + Docker Compose | ✅ Release |

### Planned
- [ ] WASM compilation Python → browser (Cython + Emscripten)
- [ ] Tauri desktop application
- [ ] Mobile PWA version
- [ ] Custom scenario editor
- [ ] Content marketplace
- [ ] Multi-core CPU simulation
- [ ] Out-of-order execution

---

## 🤝 Contributing

We welcome community contributions! Here's how you can help:

- 🐛 Report bugs via Issues
- 💡 Suggest new scenarios/lessons
- 🔧 Improve simulation accuracy
- 🌐 Translate the interface
- 📝 Write documentation

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🙏 Acknowledgments

- [RISC-V ISA](https://riscv.org/) — for the open architecture
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber) — for declarative 3D
- [Tailwind CSS](https://tailwindcss.com/) — for utility-first styling

---

<p align="center">
  <b>CPU Atlas</b> — see how your computer works. Literally.
</p>