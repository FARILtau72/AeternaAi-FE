"use client";

import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Database } from "lucide-react";
import { fetchSystemHealth } from "@/services/wasteService";
import type { HealthResponse } from "@/app/lib/types";

export default function HomeLiveStatus() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSystemHealth()
      .then((res) => {
        if (active) {
          setHealth(res);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return (
      <div
        role="status"
        style={{
          marginTop: 14,
          padding: "10px 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--accent-red-dim)",
          border: "1px solid rgba(239, 68, 68, 0.35)",
          fontSize: 12,
          color: "#fca5a5",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <AlertTriangle size={14} style={{ flexShrink: 0 }} />
        <span>Pemeriksaan status API gagal terhubung.</span>
      </div>
    );
  }

  if (!health) {
    return (
      <div
        role="status"
        style={{
          marginTop: 14,
          padding: "10px 12px",
          borderRadius: "var(--radius-sm)",
          background: "rgba(15, 23, 42, 0.65)",
          border: "1px solid var(--border-primary)",
          fontSize: 12,
          color: "var(--text-secondary)",
        }}
      >
        Memeriksa kesiapan backend AI &amp; Prisma SQLite...
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: 14,
        paddingTop: 12,
        borderTop: "1px solid var(--border-primary)",
        display: "flex",
        flexWrap: "wrap",
        gap: 8,
        alignItems: "center",
      }}
    >
      <span className={`badge ${health.backend_reachable ? "badge-success" : "badge-critical"}`}>
        <Activity size={12} />
        {health.backend_reachable ? "Engine FastAPI Aktif" : "Engine FastAPI Offline"}
      </span>
      <span className={`badge ${health.db_connected ? "badge-info" : "badge-warning"}`}>
        <Database size={12} />
        {health.db_connected
          ? `Prisma SQLite (${health.master_areas_count} Kec.)`
          : "Mode Fallback Registri"}
      </span>
    </div>
  );
}

