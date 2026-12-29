import React, { useState } from "react";
import { useAuth } from "@clerk/react";
import { apiCall } from "../../lib/shipyardApi";

export default function AppsView({ workspaceId, workspaceName, projects, activeProjectId, onSelectProject, onReload }) {
  const { getToken } = useAuth();
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [runtimeType, setRuntimeType] = useState("edge-isolate");
  const [frontendUrl, setFrontendUrl] = useState("");
  const [backendUrl, setBackendUrl] = useState("");
  const [newKey, setNewKey] = useState("");
  const [busy, setBusy] = useState(false);

  async function createProject(e) {
    e.preventDefault();
    if (!workspaceId) return;
    setBusy(true);
    try {
      const token = await getToken();
      const res = await apiCall("/api/clerk/projects", {
        method: "POST",
        body: JSON.stringify({ workspaceId, workspaceName, slug, name, runtimeType, frontendUrl, backendUrl })
      }, token);
      if (res.apiKeyOnce) setNewKey(res.apiKeyOnce);
      setSlug(""); setName(""); setFrontendUrl(""); setBackendUrl("");
      onReload();
    } finally { setBusy(false); }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">📦 Isolated Projects in {workspaceName || "Workspace"} ({projects.length})</h3>
            <p className="text-slate-500 text-[11px]">Each project has its own API key, R2 folder prefix, and Edge Sockets</p>
          </div>
        </div>
        {newKey && (
          <div className="p-3.5 rounded-2xl bg-[#FBBC05]/15 border border-[#FBBC05]/40 font-mono text-[11px] break-all">
            <div className="font-bold text-amber-800 mb-1">Copy Project Secret Key Once:</div>{newKey}
          </div>
        )}
        {projects.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-500">
            No isolated projects in this workspace yet. Create Project #1 on the right →
          </div>
        ) : projects.map((p) => {
          const isSelected = p.id === activeProjectId;
          return (
            <div key={p.id} onClick={() => onSelectProject(p.id)} className={"cursor-pointer p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-2 transition " + (isSelected ? "bg-[#4285F4]/5 border-[#4285F4]" : "bg-slate-50 border-slate-200 hover:bg-slate-100/70")}>
              <div>
                <div className="font-extrabold text-sm text-slate-900">
                  {p.name} <span className="font-mono text-xs text-[#4285F4]">[{p.slug}]</span>
                </div>
                <div className="text-slate-500 mt-0.5">
                  ID: <b>{p.id}</b> • Runtime: <b>{p.runtimeType}</b> • Key: <code>{p.apiKeyPrefix}</code>
                </div>
              </div>
              <span className={"px-3 py-1 rounded-full font-extrabold uppercase " + (isSelected ? "bg-[#4285F4] text-white" : "bg-[#34A853]/15 text-[#1E8E3E]")}>
                {isSelected ? "● Active Project" : p.status}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={createProject} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">+ New Isolated Project</h3>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Project Name (e.g. Diary Book)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <input required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Project Slug (e.g. diary-book)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <select value={runtimeType} onChange={(e) => setRuntimeType(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5">
          <option value="edge-isolate">Edge Isolate (Lightweight Serverless)</option>
          <option value="heavy-container">Heavy Container / MicroVM (Node/Media)</option>
        </select>
        <input value={frontendUrl} onChange={(e) => setFrontendUrl(e.target.value)} placeholder="Frontend URL (https://...)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <input value={backendUrl} onChange={(e) => setBackendUrl(e.target.value)} placeholder="Backend URL (https://...)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <button disabled={busy} className="w-full py-3 rounded-full bg-[#4285F4] text-white font-extrabold">
          {busy ? "Provisioning..." : "⚓ Provision Isolated Project"}
        </button>
      </form>
    </div>
  );
}
