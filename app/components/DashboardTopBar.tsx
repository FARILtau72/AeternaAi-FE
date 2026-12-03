"use client";

import { useEffect, useState } from "react";
import { Activity, Database } from "lucide-react";
import { fetchSystemHealth } from "@/services/wasteService";
import type { HealthResponse } from "@/app/lib/types";

export default function DashboardTopBar() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    fetchSystemHealth()
      .then((res) => setHealth(res))
      .catch(() =>
        setHealth({
          status: "offline",
          db_connected: false,
          master_areas_count: 0,
          backend_reachable: false,
        })
      );
  }, []);

  const apiOk = health?.backend_reachable === true;
  const dbOk = health?.db_connected === true;

  return (
    <header className="page-header-bar">
      <div>
        <span className="page-kicker">Ruang Kerja Keputusan · 44 Kecamatan</span>
        <h1 className="page-title">Dasbor Prediksi &amp; Perencanaan Armada DKI Jakarta</h1>
        <p className="page-subtitle">
          Rencana pengangkutan armada, grafik ketidakpastian P10/P50/P90, simulasi ritase real-time, dan peta risiko 44 kecamatan.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <span
          className={`badge ${apiOk ? "badge-success" : "badge-critical"}`}
          title={
            health
              ? apiOk
                ? `Terhubung ke engine AI (${health.api_target_host ?? "aktif"})`
                : `Gagal terhubung ke ${health.api_target_host ?? "engine AI"}: ${health.backend_error ?? "periksa API_URL"}`
              : "Memeriksa koneksi API"
          }
        >
          <Activity size={12} />
          {health ? (apiOk ? "Engine AI Aktif" : "Engine AI Offline") : "Memeriksa API..."}
        </span>
        <span
          className={`badge ${dbOk ? "badge-info" : "badge-warning"}`}
          title={
            health
              ? dbOk
                ? `Prisma aktif (${health.master_areas_count} kecamatan tersinkron)`
                : `Fallback aktif: ${health.db_error ?? "SQLite/libSQL tidak dapat ditulis di environment ini"}`
              : "Memeriksa status database"
          }
        >
          <Database size={12} />
          {health ? (dbOk ? "Prisma DB Aktif" : "Mode Fallback") : "Memeriksa DB..."}
        </span>
      </div>
    </header>
  );
}
