# =============================================================================
# CPU Atlas — Docker Build
# Multi-stage build: builds frontend (Node) + runs Python sim engine + serves
# =============================================================================

# ---- Stage 1: Build Frontend (Node) ----
FROM node:22-alpine AS frontend-builder

WORKDIR /app

# Copy package files and install dependencies
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Copy source code
COPY index.html vite.config.ts tsconfig.json ./
COPY src/ src/
COPY public/ public/

# Build production bundle (single HTML file)
RUN npm run build

# ---- Stage 2: Python Simulation Engine ----
FROM python:3.12-slim AS python-engine

WORKDIR /app/engine

# Copy Python simulation engine
COPY py_sim/ .

# Install Python dependencies (minimal — no heavy frameworks needed)
RUN pip install --no-cache-dir setuptools

# Create a simple HTTP API server for the sim engine
RUN mkdir -p /app/engine/server

# ---- Stage 3: Production Runtime (Nginx) ----
FROM nginx:1.27-alpine AS production

# Install Python for the simulation engine API server
RUN apk add --no-cache python3 py3-pip

# Copy built frontend from stage 1
COPY --from=frontend-builder /app/dist/index.html /usr/share/nginx/html/index.html

# Copy Python simulation engine from stage 2
COPY --from=python-engine /app/engine /app/engine

# Copy Nginx configuration
COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 80;
    server_name localhost;

    # Root for the SPA frontend
    root /usr/share/nginx/html;
    index index.html;

    # Gzip
    gzip on;
    gzip_types text/html text/plain text/css application/javascript application/json;
    gzip_min_length 1000;

    # Frontend SPA — serve index.html for all routes
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache, must-revalidate";
    }

    # Built assets — long cache
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Python simulation API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }

    # Health check
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Copy the Python API server script
COPY <<'PYEOF' /app/engine/server/api_server.py
#!/usr/bin/env python3
"""
CPU Atlas — Simulation Engine API Server
Provides REST API for the frontend to interact with the Python sim engine.
"""
import json
import sys
import os

# Add engine to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from engine.runner import SimulationRunner

runner = SimulationRunner("sort_array")


class APIHandler(BaseHTTPRequestHandler):
    """HTTP handler for simulation API."""

    def _send_json(self, data, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False, default=str).encode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/")

        if path == "/api/state":
            self._send_json(runner.get_state())
        elif path == "/api/health":
            self._send_json({"status": "ok", "tick": runner.state.tick, "running": runner.state.running})
        elif path == "/api/stats":
            self._send_json({
                "tick": runner.state.tick,
                "ipc": runner.state.cpu.ipc,
                "stallCycles": runner.state.cpu.stall_cycles,
                "branchMispredictions": runner.state.cpu.branch_mispredictions,
                "cacheHits": {
                    "L1d": runner.state.cpu.caches["L1d"].hits,
                    "L2": runner.state.cpu.caches["L2"].hits,
                    "L3": runner.state.cpu.caches["L3"].hits,
                },
                "gpuUtilization": runner.state.gpu.utilization,
                "ramBandwidth": runner.state.ram.bandwidth_gbps,
            })
        else:
            self._send_json({"error": "Not found"}, 404)

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path.rstrip("/")

        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length) if content_length else b"{}"
        try:
            data = json.loads(body)
        except json.JSONDecodeError:
            data = {}

        if path == "/api/start":
            runner.start()
            self._send_json({"status": "started"})
        elif path == "/api/pause":
            runner.pause()
            self._send_json({"status": "paused"})
        elif path == "/api/reset":
            runner.reset()
            self._send_json({"status": "reset"})
        elif path == "/api/step":
            runner.step()
            self._send_json({"status": "stepped", "tick": runner.state.tick})
        elif path == "/api/tick":
            # Advance simulation by N ticks
            count = data.get("count", 1)
            runner.state.running = True
            for _ in range(min(count, 100)):
                runner.step()
            runner.state.running = False
            self._send_json({"status": "ticked", "tick": runner.state.tick, "count": count})
        elif path == "/api/speed":
            speed = data.get("speed", 3)
            runner.set_speed(speed)
            self._send_json({"status": "speed_set", "speed": runner.state.speed})
        elif path == "/api/scenario":
            scenario = data.get("scenario", "idle")
            runner.set_scenario(scenario)
            self._send_json({"status": "scenario_changed", "scenario": runner.state.scenario.value})
        elif path == "/api/mode":
            mode = data.get("mode", "intermediate")
            runner.set_mode(mode)
            self._send_json({"status": "mode_changed", "mode": runner.state.mode.value})
        else:
            self._send_json({"error": "Not found"}, 404)

    def log_message(self, format, *args):
        """Suppress default logging."""
        pass


def main():
    port = int(os.environ.get("API_PORT", 8000))
    server = HTTPServer(("0.0.0.0", port), APIHandler)
    print(f"CPU Atlas Simulation API running on http://0.0.0.0:{port}")
    print(f"  GET  /api/state     — Full simulation state")
    print(f"  GET  /api/health    — Health check")
    print(f"  GET  /api/stats     — Quick stats")
    print(f"  POST /api/start     — Start simulation")
    print(f"  POST /api/pause     — Pause simulation")
    print(f"  POST /api/reset     — Reset")
    print(f"  POST /api/tick      — Advance N ticks (body: {{'count': N}})")
    print(f"  POST /api/speed     — Set speed (body: {{'speed': N}})")
    print(f"  POST /api/scenario  — Change scenario (body: {{'scenario': '...'}})")
    print(f"  POST /api/mode      — Set mode (body: {{'mode': '...'}})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.server_close()


if __name__ == "__main__":
    main()
PYEOF

# Make the API server executable
RUN chmod +x /app/engine/server/api_server.py

# Copy startup script
COPY <<'SCRIPT' /usr/local/bin/start.sh
#!/bin/sh
set -e

echo "=== CPU Atlas — Starting ==="
echo "Starting simulation API server on port ${API_PORT:-8000}..."
cd /app/engine
python3 server/api_server.py &
API_PID=$!

echo "Starting Nginx on port ${NGINX_PORT:-80}..."
nginx -g "daemon off;"
SCRIPT

RUN chmod +x /usr/local/bin/start.sh

# Default environment variables
ENV API_PORT=8000
ENV NGINX_PORT=80

EXPOSE 80

CMD ["/usr/local/bin/start.sh"]