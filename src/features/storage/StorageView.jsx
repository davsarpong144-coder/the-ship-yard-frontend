import React, { useState } from "react";
import { useAuth } from "@clerk/react";
import { apiCall, SHIPYARD_API_BASE } from "../../lib/shipyardApi";

export default function StorageView({ workspaceId, projectSlug }) {
  const { getToken } = useAuth();
  const [uploaded, setUploaded] = useState(null);
  const [busy, setBusy] = useState(false);
  const scopePrefix = (workspaceId || "ws_default") + "/" + (projectSlug || "default-project");

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const token = await getToken();
      const fd = new FormData();
      fd.append("file", file);
      fd.append("appId", scopePrefix);
      const res = await apiCall("/api/v1/storage/r2/upload", { method: "POST", body: fd }, token);
      setUploaded(res);
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 space-y-4 text-xs">
      <h3 className="text-base font-extrabold text-[#34A853]">📦 Scoped R2 Media Vault (shipyard-media-vault)</h3>
      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 font-mono">
        Isolated Storage Path: <b className="text-[#4285F4]">{scopePrefix}/</b> ($0.00 Egress)
      </div>
      <input type="file" onChange={handleUpload} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5" />
      {busy && <div className="font-bold text-[#4285F4]">Uploading to Cloudflare R2...</div>}
      {uploaded && (
        <div className="p-4 rounded-2xl bg-[#34A853]/10 border border-[#34A853]/30 space-y-1 font-mono break-all">
          <div className="font-bold text-[#1E8E3E]">✓ Stored ({uploaded.bytes} bytes • Egress: $0.00)</div>
          <div>URL: {uploaded.publicUrl.startsWith("http") ? uploaded.publicUrl : SHIPYARD_API_BASE + uploaded.publicUrl}</div>
        </div>
      )}
    </div>
  );
}
