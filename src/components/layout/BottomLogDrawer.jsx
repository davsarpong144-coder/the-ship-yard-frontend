import React, { useState } from "react";

const SERVICES = ["ALL", "Backend", "Messenger", "Media", "SMS"];
const LEVELS = ["ALL", "INFO", "WARN", "ERROR"];

export default function BottomLogDrawer({ open, onToggle, logs }) {
  const [svcFilter, setSvcFilter] = useState("ALL");
  const [lvlFilter, setLvlFilter] = useState("ALL");

  const filtered = logs.filter((l) => {
    if (svcFilter !== "ALL" && l.svc !== svcFilter) return false;
    if (lvlFilter !== "ALL" && l.level !== lvlFilter) return false;
    return true;
  });

  return (
    <div className="fixed bottom-11 lg:bottom-0 inset-x-0 z-40 bg-zinc-950 border-t border-zinc-800 shadow-2xl">
      {/* Drawer Header Bar */}
      <div className="px-4 h-10 flex items-center justify-between gap-2 border-b border-zinc-900 text-xs font-mono">
        <div className="flex items-center gap-3 overflow-x-auto">
          <button onClick={onToggle} className="flex items-center gap-2 text-zinc-200 font-bold hover:text-white">
            <span className="text-emerald-400">&gt;_</span>
            <span>Unified Live Log Tail</span>
            <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400">
              {filtered.length}
            </span>
          </button>

          {open && (
            <>
              <div className="hidden sm:flex items-center gap-1 border-l border-zinc-800 pl-3">
                {SERVICES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSvcFilter(s)}
                    className={`px-2 py-0.5 rounded text-[10px] ${
                      svcFilter === s ? "bg-sky-500/20 text-sky-300 border border-sky-500/40" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="hidden md:flex items-center gap-1 border-l border-zinc-800 pl-3">
                {LEVELS.map((lv) => (
                  <button
                    key={lv}
                    onClick={() => setLvlFilter(lv)}
                    className={`px-2 py-0.5 rounded text-[10px] ${
                      lvlFilter === lv ? "bg-zinc-800 text-white border border-zinc-700" : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <button onClick={onToggle} className="text-[11px] text-zinc-400 hover:text-white px-2 py-1 rounded bg-zinc-900 border border-zinc-800">
          {open ? "▼ Collapse" : "▲ Expand Tail"}
        </button>
      </div>

      {/* Terminal Stream Body */}
      {open && (
        <div className="h-44 overflow-y-auto p-3 bg-black font-mono text-[11px] space-y-1">
          {filtered.map((l) => (
            <div key={l.id} className="flex items-start gap-2.5 leading-relaxed">
              <span className="text-zinc-600 shrink-0">{l.ts}</span>
              <span
                className={`px-1.5 rounded text-[10px] shrink-0 ${
                  l.level === "ERROR"
                    ? "bg-rose-500/20 text-rose-400"
                    : l.level === "WARN"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-emerald-500/15 text-emerald-400"
                }`}
              >
                {l.level}
              </span>
              <span className="text-sky-400 shrink-0">[{l.svc}]</span>
              <span className="text-zinc-300 break-all">{l.msg}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
