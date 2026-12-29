import React, { useState } from "react";
import { apiCall } from "../../lib/shipyardApi";

export default function SocketsView() {
  const [to, setTo] = useState("0591977863");
  const [message, setMessage] = useState("Akwaaba from THE SHIP YARD!");
  const [result, setResult] = useState("");

  async function sendSms(e) {
    e.preventDefault();
    const res = await apiCall("/api/v1/sms/dispatch", { method: "POST", body: JSON.stringify({ to, message }) });
    setResult(JSON.stringify(res));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">⚡ Live Edge WebSocket Endpoints</h3>
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-[#EA4335]">Video Socket: wss://the-ship-yard.davsarpong144.workers.dev/ws/video</div>
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-amber-700">SMS Socket: wss://the-ship-yard.davsarpong144.workers.dev/ws/sms</div>
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-[#4285F4]">Messenger Socket: wss://the-ship-yard.davsarpong144.workers.dev/ws/messenger</div>
      </div>
      <form onSubmit={sendSms} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
        <h3 className="text-base font-extrabold text-amber-600">📲 Test Arkesel Ghana SMS Relay</h3>
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Ghana Phone (e.g. 0591977863)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="SMS Message" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <button className="px-5 py-2.5 rounded-full bg-[#FBBC05] text-slate-950 font-extrabold">Send Test SMS</button>
        {result && <pre className="p-3 rounded-2xl bg-slate-50 border border-slate-200 overflow-x-auto">{result}</pre>}
      </form>
    </div>
  );
}
