import React from "react";
import { OrganizationSwitcher, UserButton } from "@clerk/react";

export default function TopNavBar({
  sidebarCollapsed,
  onToggleSidebar,
  projects,
  activeProject,
  onSelectProject,
  searchQuery,
  onSearchChange,
  health
}) {
  return (
    <header className="h-14 bg-zinc-950/95 backdrop-blur border-b border-zinc-800 px-4 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Left: Collapse Toggle + Workspace Switcher -> Project Switcher */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onToggleSidebar}
          title="Toggle Sidebar"
          className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-mono"
        >
          {sidebarCollapsed ? "☰" : "◧"}
        </button>

        <div className="hidden sm:flex items-center gap-2 font-mono font-bold text-xs tracking-wider text-white">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
          <span>SHIPYARD</span>
        </div>

        <span className="text-zinc-700">/</span>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-1.5 py-0.5">
          <OrganizationSwitcher
            hidePersonal
            afterCreateOrganizationUrl="/"
            afterSelectOrganizationUrl="/"
            appearance={{
              variables: { colorText: "#f4f4f5", colorBackground: "#18181b" }
            }}
          />
        </div>

        <span className="text-zinc-700">/</span>

        <select
          value={activeProject?.id || ""}
          onChange={(e) => onSelectProject(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-100 outline-none focus:border-sky-500 max-w-[180px] truncate"
        >
          {projects.length === 0 ? (
            <option value="">default-project</option>
          ) : (
            projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.slug}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Right: Global Search Bar, System Health Badge, User Profile Menu */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400 w-64 focus-within:border-zinc-600">
          <span className="mr-2">⌕</span>
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search apps, sockets, logs..."
            className="bg-transparent text-zinc-100 placeholder-zinc-500 outline-none w-full"
          />
          <kbd className="text-[10px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">/</kbd>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{health ? "All Systems Operational" : "Connecting Edge..."}</span>
        </div>

        <UserButton />
      </div>
    </header>
  );
}
