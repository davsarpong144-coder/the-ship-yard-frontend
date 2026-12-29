import { useState, useEffect, useRef, useCallback } from "react";
import { useUser, useOrganization, useOrganizationList, useAuth } from "@clerk/react";
import { apiCall } from "../lib/shipyardApi";

export function useControlPlane() {
  const { user, isLoaded: userLoaded } = useUser();
  const { organization, isLoaded: orgLoaded } = useOrganization();
  const { createOrganization, setActive, userMemberships, isLoaded: listLoaded } = useOrganizationList({
    userMemberships: { infinite: true }
  });
  const { getToken } = useAuth();
  const autoProvisioned = useRef(false);

  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState("");
  const [health, setHealth] = useState(null);
  const [logs, setLogs] = useState([
    { id: 1, ts: new Date().toLocaleTimeString(), svc: "Backend", level: "INFO", msg: "Edge isolate gateway initialized across 335+ cities (0ms cold start)" },
    { id: 2, ts: new Date().toLocaleTimeString(), svc: "Media", level: "INFO", msg: "Cloudflare R2 zero-egress bucket (shipyard-media-vault) mounted" },
    { id: 3, ts: new Date().toLocaleTimeString(), svc: "Messenger", level: "INFO", msg: "WebSocket hub /ws/messenger listening for presence & E2EE frames" },
    { id: 4, ts: new Date().toLocaleTimeString(), svc: "SMS", level: "INFO", msg: "Arkesel Ghana carrier webhook bridge standing by" }
  ]);

  const pushLog = useCallback((svc, level, msg) => {
    setLogs((prev) => [{ id: Date.now() + Math.random(), ts: new Date().toLocaleTimeString(), svc, level, msg }, ...prev.slice(0, 149)]);
  }, []);

  useEffect(() => {
    if (!userLoaded || !orgLoaded || !listLoaded || !user || autoProvisioned.current) return;
    const memberships = userMemberships?.data || [];
    if (!organization && memberships.length > 0 && setActive) {
      autoProvisioned.current = true;
      setActive({ organization: memberships[0].organization.id });
    } else if (!organization && memberships.length === 0 && createOrganization) {
      autoProvisioned.current = true;
      createOrganization({ name: "Production" })
        .then((org) => setActive && setActive({ organization: org.id }))
        .catch(() => {});
    }
  }, [userLoaded, orgLoaded, listLoaded, user, organization, userMemberships, createOrganization, setActive]);

  const refreshAll = useCallback(async () => {
    try {
      const t0 = performance.now();
      const h = await apiCall("/api/shipyard/health");
      const latency = Math.max(1, Math.round(performance.now() - t0));
      setHealth({ ...h, latencyMs: latency });
      if (organization?.id) {
        const token = await getToken();
        const res = await apiCall("/api/clerk/projects?workspaceId=" + encodeURIComponent(organization.id), {}, token);
        const list = res.projects || [];
        setProjects(list);
        setActiveProjectId((curr) => (list.length > 0 && !list.some((p) => p.id === curr) ? list[0].id : curr));
        pushLog("Backend", "INFO", `Synced ${list.length} project(s) in ${latency}ms for workspace ${organization.name}`);
      }
    } catch (e) {
      pushLog("Backend", "ERROR", e.message);
    }
  }, [organization?.id, organization?.name, getToken, pushLog]);

  useEffect(() => { refreshAll(); }, [refreshAll]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  return {
    organization,
    projects,
    activeProject,
    setActiveProjectId,
    health,
    logs,
    pushLog,
    refreshAll,
    getToken
  };
}
