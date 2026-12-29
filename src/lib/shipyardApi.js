const BASE = import.meta.env.VITE_SHIPYARD_API || "https://the-ship-yard.davsarpong144.workers.dev";

export async function apiCall(path, opts = {}, sessionToken = "") {
  const headers = { ...(opts.headers || {}) };
  if (sessionToken) headers.Authorization = "Bearer " + sessionToken;
  if (!(opts.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(BASE + path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export { BASE as SHIPYARD_API_BASE };
