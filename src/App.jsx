import React, { useState, useRef, useEffect } from "react";
import { Show, SignIn } from "@clerk/react";
import { useControlPlane } from "./hooks/useControlPlane";
import { apiCall, SHIPYARD_API_BASE } from "./lib/shipyardApi";
import TopNavBar from "./components/layout/TopNavBar";
import ResourceSidebar from "./components/layout/ResourceSidebar";
import TelemetryKpiRow from "./components/ui/TelemetryKpiRow";
import BottomLogDrawer from "./components/layout/BottomLogDrawer";

function ControlPlaneWorkspace() {
  const cp = useControlPlane();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [section, setSection] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [logOpen, setLogOpen] = useState(false);

  // Selected Inspector & Socket Console State
  const [selectedPayload, setSelectedPayload] = useState(null);
  const [testPayload, setTestPayload] = useState('{"event":"ping","workspace":"production","message":"Hello Edge"}');
  const [consoleOutput, setConsoleOutput] = useState("// Ready — select an item or emit a live test payload");
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef(null);

  // Project Provisioning State
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newRuntime, setNewRuntime] = useState("edge-isolate");
  const [newFrontend, setNewFrontend] = useState("");
  const [busy, setBusy] = useState(false);

  // Compute Dispatch & SMS State
  const [dispatchPath, setDispatchPath] = useState("/api/health");
  const [dispatchBusy, setDispatchBusy] = useState(false);
  const [smsTo, setSmsTo] = useState("0591977863");
  const [smsText, setSmsText] = useState("Akwaaba from THE SHIP YARD Unified Control Plane");

  const activeWsHub = section === "media" ? "video" : section === "sms" ? "sms" : "messenger";
  const wsEndpoint = `${SHIPYARD_API_BASE.replace(/^http/, "ws")}/ws/${activeWsHub}?project=${encodeURIComponent(cp.activeProject?.slug || "default")}`;

  function toggleSocket() {
    if (wsConnected && wsRef.current) {
      wsRef.current.close();
      setWsConnected(false);
      return;
    }
    try {
      const ws = new WebSocket(wsEndpoint);
      wsRef.current = ws;
      ws.onopen = () => {
        setWsConnected(true);
        setConsoleOutput(`[CONNECTED] ${wsEndpoint}`);
        cp.pushLog(activeWsHub === "video" ? "Media" : "Messenger", "INFO", "WebSocket connected: " + wsEndpoint);
      };
      ws.onmessage = (ev) => {
        setConsoleOutput((prev) => `[IN ${new Date().toLocaleTimeString()}] ${ev.data}\n` + prev);
        cp.pushLog(activeWsHub === "video" ? "Media" : "Messenger", "INFO", "Frame received: " + String(ev.data).slice(0, 80));
      };
      ws.onclose = () => {
        setWsConnected(false);
        cp.pushLog("Backend", "WARN", "WebSocket closed");
      };
    } catch (e) {
      cp.pushLog("Backend", "ERROR", e.message);
    }
  }

  function sendTestConsolePayload() {
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(testPayload);
      setConsoleOutput((prev) => `[OUT ${new Date().toLocaleTimeString()}] ${testPayload}\n` + prev);
      cp.pushLog("Messenger", "INFO", "Emitted live frame over WebSocket");
    } else {
      setConsoleOutput(`[SIMULATED] ${testPayload}\n// Click 'Connect Socket' above for live bidirectional frames`);
      cp.pushLog("Backend", "INFO", "Simulated payload executed");
    }
  }

  useEffect(() => () => { if (wsRef.current) wsRef.current.close(); }, [section]);

  async function handleProvisionProject(e) {
    e.preventDefault();
    if (!cp.organization?.id) return;
    setBusy(true);
    try {
      const token = await cp.getToken();
      const res = await apiCall("/api/clerk/projects", {
        method: "POST",
        body: JSON.stringify({
          workspaceId: cp.organization.id,
          name: newName,
          slug: newSlug,
          runtimeType: newRuntime,
          frontendUrl: newFrontend
        })
      }, token);
      setSelectedPayload(res);
      setConsoleOutput(JSON.stringify(res, null, 2));
      cp.pushLog("Backend", "INFO", `Provisioned project '${newName}' (${newSlug})`);
      setNewName(""); setNewSlug(""); setNewFrontend("");
      cp.refreshAll();
    } catch (err) {
      cp.pushLog("Backend", "ERROR", err.message);
    } finally { setBusy(false); }
  }

  async function runDynamicDispatch(e) {
    e.preventDefault();
    const slug = cp.activeProject?.slug || "diarybook";
    setDispatchBusy(true);
    const t0 = performance.now();
    try {
      const cleanPath = dispatchPath.startsWith("/") ? dispatchPath : "/" + dispatchPath;
      const target = `${SHIPYARD_API_BASE}/dispatch/${encodeURIComponent(slug)}${cleanPath}`;
      const res = await fetch(target);
      const ms = Math.round(performance.now() - t0);
      const bodyText = await res.text();
      setConsoleOutput(`// DISPATCH ${res.status} (${ms}ms) -> ${target}\n${bodyText}`);
      cp.pushLog("Backend", res.ok ? "INFO" : "WARN", `Dispatch ${slug}${cleanPath} -> HTTP ${res.status} (${ms}ms)`);
    } catch (err) {
      cp.pushLog("Backend", "ERROR", err.message);
    } finally { setDispatchBusy(false); }
  }

  async function handleQuickSms(e) {
    e.preventDefault();
    try {
      const token = await cp.getToken();
      const res = await apiCall("/api/v1/sms/dispatch", {
        method: "POST",
        body: JSON.stringify({ to: smsTo, message: smsText, appId: cp.activeProject?.slug || "shipyard" })
      }, token);
      setSelectedPayload(res);
      setConsoleOutput(JSON.stringify(res, null, 2));
      cp.pushLog("SMS", "INFO", `Dispatched SMS to ${smsTo}`);
    } catch (err) {
      cp.pushLog("SMS", "ERROR", err.message);
    }
  }

  async function handleQuickR2Upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const token = await cp.getToken();
      const fd = new FormData();
      fd.append("file", file);
      fd.append("appId", `${cp.organization?.id || "ws"}/${cp.activeProject?.slug || "default"}`);
      const res = await apiCall("/api/v1/storage/r2/upload", { method: "POST", body: fd }, token);
      setSelectedPayload(res);
      setConsoleOutput(JSON.stringify(res, null, 2));
      cp.pushLog("Media", "INFO", `Uploaded ${file.name} (${res.bytes} bytes) to R2`);
    } catch (err) {
      cp.pushLog("Media", "ERROR", err.message);
    }
  }

  const filteredProjects = cp.projects.filter(
    (p) => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col pb-24">
      <TopNavBar
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        projects={cp.projects}
        activeProject={cp.activeProject}
        onSelectProject={cp.setActiveProjectId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        health={cp.health}
      />

      <div className="flex-1 flex min-h-0">
        <ResourceSidebar collapsed={sidebarCollapsed} activeSection={section} onSelect={setSection} />

        <main className="flex-1 p-5 sm:p-8 max-w-6xl mx-auto w-full space-y-6">
          {/* 1. OVERVIEW (COMMAND CENTER) */}
          {section === "overview" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white">Command Center Overview</h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Workspace: <span className="text-zinc-200">{cp.organization?.name}</span> • Active Project:{" "}
                  <span className="text-sky-400 font-mono">{cp.activeProject?.slug || "none"}</span>
                </p>
              </div>

              <TelemetryKpiRow
                activeSocketCount={wsConnected ? 1 : 0}
                latencyMs={cp.health?.latencyMs}
                projectCount={cp.projects.length}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div onClick={() => setSection("compute")} className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:border-sky-500/50 rounded-2xl p-5 space-y-2 transition">
                  <div className="text-sky-400 font-mono font-bold">⚡ COMPUTE & RUNTIMES</div>
                  <div className="text-base font-bold text-white">V8 Isolates & Containers</div>
                  <p className="text-zinc-400">Execute Dynamic Dispatch routes and manage serverless compute.</p>
                </div>
                <div onClick={() => setSection("applications")} className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl p-5 space-y-2 transition">
                  <div className="text-emerald-400 font-mono font-bold">⬡ APPLICATIONS ({cp.projects.length})</div>
                  <div className="text-base font-bold text-white">Isolated Project Registry</div>
                  <p className="text-zinc-400">Provision new projects, inspect API keys, and configure domains.</p>
                </div>
                <div onClick={() => setSection("messenger")} className="cursor-pointer bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 rounded-2xl p-5 space-y-2 transition">
                  <div className="text-purple-400 font-mono font-bold">⇄ REAL-TIME SOCKETS</div>
                  <div className="text-base font-bold text-white">Messenger, Media & SMS</div>
                  <p className="text-zinc-400">Connect to live WebSocket hubs and test JSON frames.</p>
                </div>
              </div>
            </div>
          )}

          {/* 2. COMPUTE & RUNTIMES */}
          {section === "compute" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white">Compute & Runtimes</h1>
                <p className="text-xs text-zinc-400 mt-0.5">Serverless V8 Edge Isolates, Heavy MicroVMs, and SSRF-protected Dynamic Dispatch</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-1.5">
                  <div className="flex justify-between font-mono text-sky-400"><span>V8 EDGE ISOLATES</span><span>0ms COLD</span></div>
                  <div className="text-base font-bold text-white">Cloudflare Workers</div>
                  <div className="text-zinc-400">128 MB RAM • 335+ Global PoPs • Stateless JS/Wasm</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-1.5">
                  <div className="flex justify-between font-mono text-purple-400"><span>HEAVY CONTAINERS</span><span>MICRO-VM</span></div>
                  <div className="text-base font-bold text-white">Node / Media / Python</div>
                  <div className="text-zinc-400">Persistent memory for video transcoding & heavy backends</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-1.5">
                  <div className="flex justify-between font-mono text-emerald-400"><span>DYNAMIC DISPATCH</span><span>SSRF SAFE</span></div>
                  <div className="text-base font-bold text-white">/dispatch/{cp.activeProject?.slug || "diarybook"}/*</div>
                  <div className="text-zinc-400">Zero-trust edge proxy to project backend origins</div>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-xs">
                <div className="font-bold text-white text-sm">Edge Dynamic Dispatch Runner</div>
                <form onSubmit={runDynamicDispatch} className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-zinc-400">GET /dispatch/{cp.activeProject?.slug || "diarybook"}</span>
                  <input value={dispatchPath} onChange={(e) => setDispatchPath(e.target.value)} placeholder="/api/health" className="flex-1 min-w-[180px] bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono" />
                  <button disabled={dispatchBusy} className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-bold">
                    {dispatchBusy ? "Executing..." : "⚡ Execute at Edge"}
                  </button>
                </form>
                <pre className="h-56 overflow-auto bg-black border border-zinc-800 rounded-xl p-3 font-mono text-[11px] text-emerald-300">
                  {consoleOutput}
                </pre>
              </div>
            </div>
          )}

          {/* 3. APPLICATIONS (PROJECT REGISTRY & PROVISIONING) */}
          {section === "applications" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white">Applications & Isolated Projects</h1>
                <p className="text-xs text-zinc-400 mt-0.5">Manage hosted services inside {cp.organization?.name}</p>
              </div>

              <form onSubmit={handleProvisionProject} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <input
                  required
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                  }}
                  placeholder="Project Name (e.g. Sokoban Market)"
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                />
                <input required value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="Slug (auto-fills)" className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white font-mono" />
                <select value={newRuntime} onChange={(e) => setNewRuntime(e.target.value)} className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white">
                  <option value="edge-isolate">Edge Isolate</option>
                  <option value="heavy-container">Heavy Container</option>
                </select>
                <input value={newFrontend} onChange={(e) => setNewFrontend(e.target.value)} placeholder="Frontend URL (https://...)" className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white" />
                <button disabled={busy} className="rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-bold py-2 px-4">
                  {busy ? "Creating..." : "+ Provision Project"}
                </button>
              </form>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl divide-y divide-zinc-800">
                  {filteredProjects.length === 0 ? (
                    <div className="p-8 text-center text-xs text-zinc-500">No projects found. Provision one above.</div>
                  ) : filteredProjects.map((p) => (
                    <div key={p.id} onClick={() => { cp.setActiveProjectId(p.id); setSelectedPayload(p); }} className="p-4 hover:bg-zinc-800/50 cursor-pointer flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">{p.name} <span className="font-mono text-xs text-sky-400">[{p.slug}]</span></div>
                        <div className="text-xs font-mono text-zinc-400 mt-0.5">{p.runtimeType} • Key: {p.apiKeyPrefix}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-mono text-[10px] uppercase">● {p.status}</span>
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="font-bold text-white">Selected Project JSON</div>
                  <pre className="h-52 overflow-auto bg-black border border-zinc-800 rounded-xl p-3 font-mono text-[11px] text-emerald-300">
                    {JSON.stringify(selectedPayload || cp.activeProject || { hint: "Select a project on the left" }, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* 4. STORAGE & DATABASES */}
          {section === "storage" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white">Storage & Edge Databases</h1>
                <p className="text-xs text-zinc-400 mt-0.5">Cloudflare R2 Zero-Egress Object Vault & D1 Serverless SQL</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                  <div className="font-bold text-emerald-400 text-sm">R2 Zero-Egress Media Vault (shipyard-media-vault)</div>
                  <div className="p-3 rounded-xl bg-black border border-zinc-800 font-mono text-zinc-300">
                    Active Prefix: <span className="text-sky-400">{cp.organization?.id || "ws"}/{cp.activeProject?.slug || "default"}/</span>
                  </div>
                  <input type="file" onChange={handleQuickR2Upload} className="text-zinc-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-500 file:text-zinc-950 file:font-bold" />
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
                  <div className="font-bold text-sky-400 text-sm">Cloudflare D1 SQL (shipyard-core-db)</div>
                  <div className="p-3 rounded-xl bg-black border border-zinc-800 font-mono space-y-1 text-zinc-300">
                    <div>Binding: <b>env.DB</b></div>
                    <div>Database ID: <b>39a2b087-4794-4325-b066-a5b31f68b14f</b></div>
                    <div>Tables: <b>clerk_projects, docked_apps, sms_logs</b></div>
                  </div>
                </div>
              </div>

              <pre className="h-44 overflow-auto bg-black border border-zinc-800 rounded-2xl p-4 font-mono text-[11px] text-emerald-300">
                {consoleOutput}
              </pre>
            </div>
          )}

          {/* 5 & 6. MESSENGER SOCKET & MEDIA STREAMING HUBS */}
          {(section === "messenger" || section === "media") && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-white">
                    {section === "media" ? "Media & WebRTC Streaming Hub" : "Messenger Real-Time Socket Hub"}
                  </h1>
                  <p className="text-xs font-mono text-zinc-400 mt-0.5">{wsEndpoint}</p>
                </div>
                <button
                  onClick={toggleSocket}
                  className={`px-4 py-2 rounded-lg font-mono text-xs font-bold ${wsConnected ? "bg-rose-500/20 text-rose-300 border border-rose-500/40" : "bg-emerald-500 text-zinc-950"}`}
                >
                  {wsConnected ? "■ Disconnect Socket" : "▶ Connect Live Socket"}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
                  <div className="font-bold text-white">Emit Test WebSocket Frame</div>
                  <textarea rows={5} value={testPayload} onChange={(e) => setTestPayload(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-xl p-3 font-mono text-[11px] text-sky-300 outline-none" />
                  <button onClick={sendTestConsolePayload} className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-bold">
                    Send Frame Over WebSocket →
                  </button>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-2">
                  <div className="font-bold text-white">Live Bidirectional Socket Stream</div>
                  <pre className="h-52 overflow-auto bg-black border border-zinc-800 rounded-xl p-3 font-mono text-[11px] text-emerald-300">
                    {consoleOutput}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* 7. SMS GATEWAY */}
          {section === "sms" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white">Arkesel Ghana SMS Gateway</h1>
                <p className="text-xs text-zinc-400 mt-0.5">Dispatch carrier SMS (MTN, Telecel, AT) and inspect delivery receipts</p>
              </div>

              <form onSubmit={handleQuickSms} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-wrap items-center gap-3 text-xs">
                <input value={smsTo} onChange={(e) => setSmsTo(e.target.value)} placeholder="Ghana Phone (e.g. 0591977863)" className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white font-mono w-48" />
                <input value={smsText} onChange={(e) => setSmsText(e.target.value)} placeholder="SMS message body" className="flex-1 min-w-[200px] bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white" />
                <button className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold">📲 Dispatch SMS</button>
              </form>

              <pre className="h-56 overflow-auto bg-black border border-zinc-800 rounded-2xl p-4 font-mono text-[11px] text-emerald-300">
                {consoleOutput}
              </pre>
            </div>
          )}

          {/* 8. IDENTITY & API KEYS */}
          {section === "identity" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-white">Identity, Clerk RS256 & API Keys</h1>
                <p className="text-xs text-zinc-400 mt-0.5">Workspace governance and scoped project credentials</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-1">
                  <div className="text-zinc-500">Clerk Workspace ID</div>
                  <div className="text-sky-400 font-bold break-all">{cp.organization?.id || "—"}</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-1">
                  <div className="text-zinc-500">Active Project Key Prefix</div>
                  <div className="text-emerald-400 font-bold">{cp.activeProject?.apiKeyPrefix || "No project selected"}</div>
                </div>
              </div>

              <pre className="bg-black border border-zinc-800 rounded-2xl p-5 font-mono text-[11px] text-emerald-300 overflow-x-auto">{
`// Connect ${cp.activeProject?.name || "your project"} to THE SHIP YARD Edge API
const SHIPYARD_API = "${SHIPYARD_API_BASE}";
const SCOPE = "${cp.organization?.id || "ws_id"}/${cp.activeProject?.slug || "project"}";`
              }</pre>
            </div>
          )}
        </main>
      </div>

      <BottomLogDrawer open={logOpen} onToggle={() => setLogOpen(!logOpen)} logs={cp.logs} />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Show when="signed-out">
        <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4 space-y-4">
          <div className="text-center space-y-1">
            <div className="font-mono text-xs uppercase tracking-widest text-emerald-400">Unified Control Plane</div>
            <h1 className="text-2xl font-bold tracking-tight">THE SHIP YARD</h1>
          </div>
          <SignIn />
        </div>
      </Show>
      <Show when="signed-in">
        <ControlPlaneWorkspace />
      </Show>
    </>
  );
}
