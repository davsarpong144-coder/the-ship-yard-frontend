import React from "react";

export const SIDEBAR_GROUPS = [
  {
    group: "Core",
    items: [
      { id: "overview", label: "Overview", badge: "Cmd", icon: "◈" }
    ]
  },
  {
    group: "Compute & Data",
    items: [
      { id: "compute", label: "Compute & Runtimes", badge: "V8/VM", icon: "⚡" },
      { id: "applications", label: "Applications", badge: "FE/BE", icon: "⬡" },
      { id: "storage", label: "Storage & Databases", badge: "R2/D1", icon: "▤" }
    ]
  },
  {
    group: "Real-Time Sockets",
    items: [
      { id: "messenger", label: "Messenger Socket", badge: "WS", icon: "⇄" },
      { id: "media", label: "Media & Streaming", badge: "RTC", icon: "▶" },
      { id: "sms", label: "SMS Gateway", badge: "GH", icon: "✉" }
    ]
  },
  {
    group: "Security",
    items: [
      { id: "identity", label: "Identity & API Keys", badge: "IAM", icon: "⚿" }
    ]
  }
];

export default function ResourceSidebar({ collapsed, onToggleCollapse, activeSection, onSelect }) {
  return (
    <>
      {/* Desktop Left Resource Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-zinc-950 border-r border-zinc-800 select-none transition-all duration-200 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Sidebar Top Header */}
        <div className="px-3.5 py-3 border-b border-zinc-900 flex items-center justify-between">
          {!collapsed && (
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-zinc-400">
              Resources
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            className="ml-auto px-2 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono text-xs"
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        {/* Grouped Navigation Items */}
        <div className="p-3 space-y-5 flex-1 overflow-y-auto">
          {SIDEBAR_GROUPS.map((g) => (
            <div key={g.group} className="space-y-1">
              {!collapsed && (
                <div className="px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-widest text-zinc-500">
                  {g.group}
                </div>
              )}
              {g.items.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    title={item.label}
                    className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-xl text-xs font-medium transition ${
                      active
                        ? "bg-sky-500/15 text-white border border-sky-500/40 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/90 border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={`font-mono text-sm shrink-0 ${active ? "text-sky-400" : "text-zinc-500"}`}>
                        {item.icon}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                          active
                            ? "bg-sky-500/20 text-sky-300 border-sky-500/30"
                            : "bg-zinc-900 text-zinc-500 border-zinc-800"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer Status */}
        {!collapsed && (
          <div className="p-3 border-t border-zinc-900 text-[11px] font-mono text-zinc-500 flex items-center justify-between">
            <span>Edge PoPs: 335+</span>
            <span className="text-emerald-400">● v1.0</span>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-zinc-950 border-t border-zinc-800 flex justify-around py-2 text-[10px] font-mono">
        {SIDEBAR_GROUPS.flatMap((g) => g.items).slice(0, 6).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={activeSection === item.id ? "text-sky-400 font-bold" : "text-zinc-500"}
          >
            <div>{item.icon}</div>
            <div>{item.label.split(" ")[0]}</div>
          </button>
        ))}
      </nav>
    </>
  );
}
