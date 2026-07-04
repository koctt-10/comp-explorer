import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import type { GlobalStats, CPUState } from '../simulation/types';

interface StatsPanelProps {
  stats: GlobalStats;
  cpu: CPUState;
  tick: number;
}

interface HistoryEntry {
  tick: number;
  ipc: number;
  cacheHitRate: number;
  bandwidth: number;
  gpuUtil: number;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats, cpu, tick }) => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    if (tick % 5 === 0) {
      setHistory(prev => {
        const entry: HistoryEntry = {
          tick,
          ipc: parseFloat(stats.ipc.toFixed(2)),
          cacheHitRate: parseFloat(stats.cacheHitRate.toFixed(1)),
          bandwidth: parseFloat(stats.memoryBandwidthUsed.toFixed(1)),
          gpuUtil: parseFloat(stats.gpuUtilization.toFixed(1)),
        };
        return [...prev.slice(-30), entry];
      });
    }
  }, [tick, stats]);

  const totalCacheOps = cpu.caches.L1d.hits + cpu.caches.L1d.misses + cpu.caches.L2.hits + cpu.caches.L2.misses;
  const totalHits = cpu.caches.L1d.hits + cpu.caches.L2.hits + cpu.caches.L3.hits;
  const overallHitRate = totalCacheOps > 0 ? ((totalHits / totalCacheOps) * 100).toFixed(1) : '0.0';

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-violet-500" />
        <span className="text-white font-semibold text-sm">Метрики производительности</span>
      </div>

      {/* Key metrics row */}
      <div className="grid grid-cols-2 gap-2">
        <MetricCard
          label="IPC"
          value={stats.ipc.toFixed(2)}
          subtitle="инструкций/такт"
          color="violet"
          good={stats.ipc > 0.8}
        />
        <MetricCard
          label="Cache Hit"
          value={`${overallHitRate}%`}
          subtitle="общий hit rate"
          color="emerald"
          good={parseFloat(overallHitRate) > 80}
        />
        <MetricCard
          label="Branch"
          value={`${cpu.branchMispredictions}`}
          subtitle="mispredicts"
          color="rose"
          good={cpu.branchMispredictions < 5}
          lower={true}
        />
        <MetricCard
          label="Stalls"
          value={`${cpu.stallCycles}`}
          subtitle="такты простоя"
          color="amber"
          good={cpu.stallCycles < 10}
          lower={true}
        />
      </div>

      {/* IPC Chart */}
      {history.length > 2 && (
        <div>
          <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">IPC во времени</div>
          <div className="h-20">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="ipcGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="tick" hide />
                <YAxis hide domain={[0, 2]} />
                <Tooltip
                  contentStyle={{
                    background: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    fontSize: '10px',
                    color: '#d1d5db',
                  }}
                  formatter={(val) => [Number(val).toFixed(2), 'IPC']}
                  labelFormatter={(label) => `Такт ${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="ipc"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fill="url(#ipcGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Cache hit rate chart */}
      {history.length > 2 && (
        <div>
          <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">Кэш hit rate %</div>
          <div className="h-16">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <XAxis dataKey="tick" hide />
                <YAxis hide domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    fontSize: '10px',
                    color: '#d1d5db',
                  }}
                  formatter={(val) => [`${Number(val).toFixed(1)}%`, 'Hit Rate']}
                />
                <Line
                  type="monotone"
                  dataKey="cacheHitRate"
                  stroke="#10b981"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Cache breakdown */}
      <div>
        <div className="text-gray-400 text-xs mb-2 font-medium uppercase tracking-wide">Статистика кэша</div>
        <div className="space-y-1">
          {[
            { name: 'L1i', cache: cpu.caches.L1i, color: '#8b5cf6' },
            { name: 'L1d', cache: cpu.caches.L1d, color: '#6366f1' },
            { name: 'L2', cache: cpu.caches.L2, color: '#3b82f6' },
            { name: 'L3', cache: cpu.caches.L3, color: '#06b6d4' },
          ].map(({ name, cache, color }) => {
            const ops = cache.hits + cache.misses;
            const hr = ops > 0 ? (cache.hits / ops) * 100 : 0;
            return (
              <div key={name} className="flex items-center gap-2">
                <span className="text-xs font-mono w-6" style={{ color }}>{name}</span>
                <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${hr}%`, backgroundColor: color }}
                  />
                </div>
                <span className="text-xs font-mono text-gray-400 w-10 text-right">{hr.toFixed(0)}%</span>
                <span className="text-[9px] text-gray-600 w-12 text-right">{ops} ops</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface MetricCardProps {
  label: string;
  value: string;
  subtitle: string;
  color: 'violet' | 'emerald' | 'rose' | 'amber' | 'cyan';
  good: boolean;
  lower?: boolean;
}

const COLOR_MAP = {
  violet: 'text-violet-300',
  emerald: 'text-emerald-300',
  rose: 'text-rose-300',
  amber: 'text-amber-300',
  cyan: 'text-cyan-300',
};

const MetricCard: React.FC<MetricCardProps> = ({ label, value, subtitle, color, good, lower }) => {
  const textColor = good ? COLOR_MAP[color] : lower ? 'text-red-400' : 'text-amber-400';

  return (
    <div className="bg-gray-800/60 rounded-xl p-2.5">
      <div className="flex items-start justify-between">
        <span className="text-gray-500 text-[10px] uppercase tracking-wide">{label}</span>
        <div className={`w-1.5 h-1.5 rounded-full mt-0.5 ${good ? 'bg-emerald-500' : 'bg-amber-500'}`} />
      </div>
      <div className={`text-sm font-mono font-bold mt-0.5 ${textColor}`}>{value}</div>
      <div className="text-gray-600 text-[9px] mt-0.5">{subtitle}</div>
    </div>
  );
};
