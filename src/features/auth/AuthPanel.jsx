import React, { useState } from "react";
import { apiCall } from "../../lib/shipyardApi";

export default function AuthPanel({ onSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const path = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const body = mode === "signup" ? { email, password, displayName, username } : { email, password };
      const res = await apiCall(path, { method: "POST", body: JSON.stringify(body) });
      localStorage.setItem("sy_jwt", res.token);
      if (res.apiKeyOnce) localStorage.setItem("sy_last_key", res.apiKeyOnce);
      onSuccess(res);
    } catch (ex) {
      setErr(ex.message);
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="h-1.5 rounded-full flex overflow-hidden">
        <div className="w-1/4 bg-[#4285F4]" /><div className="w-1/4 bg-[#EA4335]" />
        <div className="w-1/4 bg-[#FBBC05]" /><div className="w-1/4 bg-[#34A853]" />
      </div>
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">
          {mode === "signup" ? "Create Shipyard Identity" : "Sign In to THE SHIP YARD"}
        </h2>
        <p className="text-xs text-slate-500 mt-1">Two-Tier Edge Core • Private Account ID + Public Developer Profile</p>
      </div>
      {err && <div className="p-3 rounded-2xl bg-[#EA4335]/10 text-[#EA4335] text-xs font-bold">{err}</div>}
      <form onSubmit={submit} className="space-y-3 text-xs">
        {mode === "signup" && (
          <>
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Display Name (e.g. David Sarpong)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 outline-none focus:border-[#4285F4]" />
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Public Handle (e.g. david)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 outline-none focus:border-[#4285F4]" />
          </>
        )}
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 outline-none focus:border-[#4285F4]" />
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (6+ characters)" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 outline-none focus:border-[#4285F4]" />
        <button disabled={busy} className="w-full py-3 rounded-full bg-[#4285F4] hover:bg-[#3367D6] text-white font-extrabold">
          {busy ? "Verifying at Edge..." : mode === "signup" ? "Create Account & Identity" : "Sign In"}
        </button>
      </form>
      <button onClick={() => setMode(mode === "signup" ? "login" : "signup")} className="w-full text-center text-xs font-bold text-[#4285F4]">
        {mode === "signup" ? "Already have an Account ID? Sign In" : "Need a Shipyard Identity? Create Account"}
      </button>
    </div>
  );
}
