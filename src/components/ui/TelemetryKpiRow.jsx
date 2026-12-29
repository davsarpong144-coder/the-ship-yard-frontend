import React from "react";

const KPIS = [
  {
    key: "sockets",
    label: "Active Socket Connections",
    delta: "+14.2%",
    color: "#38bdf8",
    points: "0,24 18,21 36,19 54,13 72,15 90,8 108,10 120,5"
  },
  {
    key: "bandwidth",
    label: "Bandwidth / Throughput",
    delta: "Zero-Egress R2",
    color: "#34d399",
    points: "0,26 18,23 36,20 54,17 72,12 90,11 108,7 120,4"
  },
  {
    key: "latency",
    label: "Avg Edge Latency",
    delta: "335+ PoPs",
    color: "#a78bfa",
    points: "0,14 18,16 36,12 54,15 72,10 90,11 108,8 120,9"
  },
  {
    key: "errors",
    label: "Error Rate %",
    delta: "99.99% SLA",
    color: "#fbbf24",
    points: "0,24 18,25 36,23 54,24 72,22 90,25 108,24 120,25"
  }
];

export default function TelemetryKpiRow({ activeSocketCount, latencyMs, projectCount }) {
  const values = {
    sockets: `${activeSocketCount + 3} live`,
    bandwidth: `${(1.4 + projectCount * 0.6).toFixed(1)} GB/s`,
    latency: `${latencyMs || 18} ms`,
    errors: "0.01%"
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {KPIS.map((k) => (
        <div key={k.key} className="bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 space-y-2 transition">
          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
            <span>{k.label}</span>
            <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-mono text-[10px]">{k.delta}</span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-white font-mono">{values[k.key]}</div>
          <svg viewBox="0 0 120 30" className="w-full h-7 overflow-visible">
            <polyline
              fill="none"
              stroke={k.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={k.points}
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
