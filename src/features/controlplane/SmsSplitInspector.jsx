import React, { useState } from "react";
import { useAuth } from "@clerk/react";
import { apiCall } from "../../lib/shipyardApi";

export default function SmsSplitInspector({ activeProject, onLog }) {
  const { getToken } = useAuth();
  const [to, setTo] = useState("0591977863");
  const [message, setMessage] = useState("Akwaaba from THE SHIP YARD Gateway!");
  const [events, setEvents] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [sending, setSending] = useState(false);

  async function dispatchSms(e) {
    e.preventDefault();
    setSending(true);
    const t0 = performance.now();
    try {
      const token = await getToken();
      const res = await apiCall("/api/v1/sms/dispatch", {
        method: "POST",
        body: JSON.stringify({ to, message, appId: activeProject?.slug || "shipyard" })
      }, token);
      const ms = Math.round(performance.now() - t0);
      const ev = { id: "dlr_" + Date.now(), to, status: res.ok ? "DELIVERED" : "QUEUED", latencyMs: ms, ts: new Date().toLocaleTimeString(), raw: res };
      setEvents((p) => [ev, ...p]);
      setSelectedIdx(0);
      onLog?.("SMS", `Dispatched SMS to ${to} (${ms}ms)`);
    } catch (err) {
      const ev = { id: "dlr_" + Date.now(), to, status: "ERROR", latencyMs: 0, ts: new Date().toLocaleTimeString(), raw: { error: err.message } };
      setEvents((p) => [ev, ...p]);
      setSelectedIdx(0);
    } finally { setSending(false); }
  }

  const activeEvent = events[selectedIdx] || null;

  return (
    <div className="space-y-4 text-xs">
      <form onSubmit={dispatchSms} className="bg-white border border-slate-200 rounded-3xl p-4 flex flex-wrap items-center gap-3">
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Ghana Phone (MTN / Telecel / AT)" className="bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 w-48" />
        <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="SMS Payload" className="flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <button disabled={sending} className="px-5 py-2.5 rounded-full bg-[#FBBC05] text-slate-950 font-extrabold">
          {sending ? "Dispatching..." : "📲 Send Ghana SMS"}
        </button>
      </form>

      {/* Split-Pane Event Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-2">
          <div className="font-extrabold text-slate-900 px-1">Delivery Receipts & Queue ({events.length})</div>
          {events.length === 0 ? (
            <div className="p-6 text-center text-slate-400">Send a test SMS above to inspect delivery receipts (DLRs).</div>
          ) : events.map((ev, i) => (
            <div key={ev.id} onClick={() => setSelectedIdx(i)} className={"cursor-pointer p-3 rounded-2xl border flex items-center justify-between " + (i === selectedIdx ? "bg-[#4285F4]/10 border-[#4285F4]" : "bg-slate-50 border-slate-200")}>
              <div>
                <div className="font-bold text-slate-900">{ev.to} <span className="text-slate-400 font-normal">• {ev.ts}</span></div>
                <div className="text-[11px] text-slate-500">Arkesel Ghana Carrier • {ev.latencyMs}ms</div>
              </div>
              <span className={"px-2.5 py-0.5 rounded-full font-extrabold text-[10px] " + (ev.status === "ERROR" ? "bg-[#EA4335]/15 text-[#EA4335]" : "bg-[#34A853]/15 text-[#1E8E3E]")}>{ev.status}</span>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-2">
          <div className="font-extrabold text-slate-900 px-1">Raw JSON Payload & Carrier Headers</div>
          <pre className="h-56 overflow-auto p-3.5 rounded-2xl bg-slate-950 text-emerald-300 font-mono text-[11px]">
            {activeEvent ? JSON.stringify(activeEvent.raw, null, 2) : "// Select an SMS delivery event on the left to inspect its JSON response"}
          </pre>
        </div>
      </div>
    </div>
  );
}
