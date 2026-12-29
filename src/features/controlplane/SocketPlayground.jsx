import React, { useState, useRef, useEffect } from "react";
import { SHIPYARD_API_BASE } from "../../lib/shipyardApi";

export default function SocketPlayground({ activeProject, onLog }) {
  const [hub, setHub] = useState("messenger");
  const [connected, setConnected] = useState(false);
  const [payload, setPayload] = useState('{"type":"ping","room":"general","text":"Hello from Unified Control Plane"}');
  const [frames, setFrames] = useState([]);
  const wsRef = useRef(null);

  const wsBase = SHIPYARD_API_BASE.replace(/^http/, "ws");
  const endpoint = `${wsBase}/ws/${hub}?project=${encodeURIComponent(activeProject?.slug || "default")}`;

  function toggleConnect() {
    if (connected && wsRef.current) {
      wsRef.current.close();
      setConnected(false);
      return;
    }
    try {
      const ws = new WebSocket(endpoint);
      wsRef.current = ws;
      ws.onopen = () => {
        setConnected(true);
        const msg = { dir: "SYS", ts: new Date().toLocaleTimeString(), data: "Connected to " + endpoint };
        setFrames((p) => [msg, ...p]);
        onLog?.("SOCKETS", "Connected to /ws/" + hub);
      };
      ws.onmessage = (ev) => {
        const msg = { dir: "IN", ts: new Date().toLocaleTimeString(), data: ev.data };
        setFrames((p) => [msg, ...p]);
        onLog?.("SOCKETS", "Frame received on /ws/" + hub);
      };
      ws.onclose = () => {
        setConnected(false);
        setFrames((p) => [{ dir: "SYS", ts: new Date().toLocaleTimeString(), data: "Disconnected" }, ...p]);
      };
      ws.onerror = () => {
        setFrames((p) => [{ dir: "ERR", ts: new Date().toLocaleTimeString(), data: "Socket error (verify edge route)" }, ...p]);
      };
    } catch (e) {
      setFrames((p) => [{ dir: "ERR", ts: new Date().toLocaleTimeString(), data: e.message }, ...p]);
    }
  }

  function emitPayload() {
    if (!wsRef.current || wsRef.current.readyState !== 1) return;
    wsRef.current.send(payload);
    setFrames((p) => [{ dir: "OUT", ts: new Date().toLocaleTimeString(), data: payload }, ...p]);
    onLog?.("SOCKETS", "Emitted JSON to /ws/" + hub);
  }

  useEffect(() => () => { if (wsRef.current) wsRef.current.close(); }, [hub]);

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-3xl p-4">
        <div className="flex items-center gap-2">
          {["messenger", "video", "sms"].map((h) => (
            <button key={h} onClick={() => { if (connected) toggleConnect(); setHub(h); }} className={"px-3.5 py-2 rounded-full font-extrabold uppercase transition " + (hub === h ? "bg-[#4285F4] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}>
              {h === "messenger" ? "💬 Messenger Hub" : h === "video" ? "🎥 Media & Video Hub" : "📲 SMS Hub"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="hidden sm:inline text-slate-500 truncate max-w-xs">{endpoint}</span>
          <button onClick={toggleConnect} className={"px-4 py-2 rounded-full font-extrabold text-white " + (connected ? "bg-[#EA4335]" : "bg-[#34A853]")}>
            {connected ? "■ Disconnect" : "▶ Connect Live Socket"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3">
          <div className="font-extrabold text-slate-900">📤 Emit Test JSON Payload</div>
          <textarea rows={5} value={payload} onChange={(e) => setPayload(e.target.value)} className="w-full font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:border-[#4285F4]" />
          <button disabled={!connected} onClick={emitPayload} className="w-full py-2.5 rounded-full bg-[#4285F4] disabled:opacity-40 text-white font-extrabold">
            Send Payload Over WebSocket
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-slate-900">📥 Live Socket Stream ({frames.length})</span>
            <button onClick={() => setFrames([])} className="text-[11px] text-slate-400 hover:text-slate-700 font-bold">Clear</button>
          </div>
          <div className="h-48 overflow-y-auto space-y-1.5 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-2xl p-3">
            {frames.length === 0 ? <div className="text-slate-400">Click "Connect Live Socket" to stream real-time edge frames...</div> : frames.map((f, i) => (
              <div key={i} className="border-b border-slate-200/70 pb-1">
                <span className={"font-bold mr-2 " + (f.dir === "IN" ? "text-[#34A853]" : f.dir === "OUT" ? "text-[#4285F4]" : f.dir === "ERR" ? "text-[#EA4335]" : "text-amber-600")}>[{f.dir} {f.ts}]</span>
                <span className="break-all text-slate-800">{f.data}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
