import React, { useState } from "react";
import { apiCall } from "../../lib/shipyardApi";

export default function AccountView({ account, profile, onReload }) {
  const [displayName, setDisplayName] = useState(profile?.display_name || profile?.displayName || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [location, setLocation] = useState(profile?.location || "Sokoban, Kumasi, Ghana");
  const [newKey, setNewKey] = useState(localStorage.getItem("sy_last_key") || "");
  const [msg, setMsg] = useState("");

  async function saveProfile(e) {
    e.preventDefault();
    await apiCall("/api/profile", { method: "PATCH", body: JSON.stringify({ displayName, bio, location }) });
    setMsg("Public edge profile updated!");
    onReload();
  }

  async function rotateKey() {
    const res = await apiCall("/api/account/rotate-key", { method: "POST" });
    setNewKey(res.apiKeyOnce);
    localStorage.setItem("sy_last_key", res.apiKeyOnce);
    setMsg("New live API key generated!");
    onReload();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">🔐 Tier 1: Private Auth Account</h3>
          <span className="px-3 py-1 rounded-full bg-[#34A853]/15 text-[#1E8E3E] font-extrabold uppercase">{account?.plan_tier || account?.planTier || "free-edge"}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 font-mono">
          <div><span className="text-slate-400">Owner Account ID:</span> <span className="font-bold text-[#4285F4]">{account?.id}</span></div>
          <div><span className="text-slate-400">Email:</span> {account?.email}</div>
          <div><span className="text-slate-400">Billing Country:</span> {account?.billing_country || account?.billingCountry || "Ghana"} ($0.00/mo)</div>
          <div><span className="text-slate-400">Active Key Prefix:</span> {account?.api_key_prefix || account?.apiKeyPrefix}</div>
        </div>
        {newKey && (
          <div className="p-3 rounded-2xl bg-[#FBBC05]/15 border border-[#FBBC05]/40 font-mono text-[11px] break-all">
            <div className="font-bold text-amber-800 mb-1">Copy Secret Key Now:</div>{newKey}
          </div>
        )}
        <button onClick={rotateKey} className="px-4 py-2.5 rounded-full bg-[#EA4335] text-white font-extrabold">↻ Rotate Live API Key</button>
      </div>

      <form onSubmit={saveProfile} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">🌐 Tier 2: Public Edge Profile (@{profile?.username})</h3>
        {msg && <div className="p-2.5 rounded-xl bg-[#34A853]/15 text-[#1E8E3E] font-bold">{msg}</div>}
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Display Name" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Developer / Founder Bio" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
        <button type="submit" className="px-5 py-2.5 rounded-full bg-[#4285F4] text-white font-extrabold">Save Public Profile</button>
      </form>
    </div>
  );
}
