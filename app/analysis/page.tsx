"use client";

import { useState, useEffect, useMemo } from "react";
import { fetchAutopilotData } from "@/services/wasteService";
import type { AutopilotLocation, AutopilotResponse } from "@/app/lib/types";
import dynamic from "next/dynamic";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import {
  Map,
  MapPin,
  Building,
  Locate,
  AlertTriangle,
  Loader2,
  Info,
  PieChart,
} from "lucide-react";

const MapComponent = dynamic(() => import("@/app/components/map/MapComponent"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "450px",
        background: "var(--bg-input)",
        borderRadius: "var(--radius-md)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text-muted)",
        gap: 12,
      }}
    >
      <Loader2 size={24} className="animate-spin" style={{ color: "var(--accent-blue)" }} />
      <span style={{ fontSize: "13px" }}>Memuat Peta Autopilot...</span>
    </div>
  ),
});

export default function AutopilotDashboard() {
  const [data, setData] = useState<AutopilotResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAutopilotData()
      .then((res) => {
        if (!active) return;
        const payload = res.data ? res.data : res;
        setData(payload);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        console.error(err);
        setError(err instanceof Error ? err.message : "Gagal mengambil data Autopilot.");
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    if (!data?.top_kecamatan) return null;
    const locations = data.top_kecamatan;
    const count = locations.length;
    const topVolume = locations.reduce((acc: number, curr: AutopilotLocation) => acc + (curr.volume_ton || 0), 0);
    const topTrucks = locations.reduce((acc: number, curr: AutopilotLocation) => acc + (curr.trucks || 0), 0);
    const criticalCount = locations.filter(
      (l: AutopilotLocation) => l.status === "CRITICAL" || l.status === "DANGER" || l.status === "DARURAT"
    ).length;

    return {
      topCount: count,
      topVolume: topVolume.toFixed(1),
      topTrucks,
      cityTotalVolume: Number(data.total_volume_ton || topVolume).toFixed(1),
      cityTotalTrucks: data.total_trucks || topTrucks,
      status: criticalCount > 0 ? "WASPADA" : "TERKENDALI",
      criticalCount,
    };
  }, [data]);

  if (isLoading) {
    return (
      <div style={styles.pageContainer}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "60vh", color: "var(--text-muted)", gap: 12 }}>
          <Loader2 size={32} className="animate-spin" style={{ color: "var(--accent-blue)" }} />
          <span style={{ fontSize: "14px" }}>Sinkronisasi Ringkasan Autopilot 44 Kecamatan...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.pageContainer}>
        <DataHonestyBanner />
        <div className="card" style={{ borderLeft: "4px solid var(--accent-red)", padding: "16px 20px" }}>
          <h3 style={{ color: "var(--accent-coral)", fontSize: "16px", margin: "0 0 8px 0", display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertTriangle size={18} /> Gagal Sinkronisasi Autopilot
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", margin: 0 }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const formatNumber = (num: number) => new Intl.NumberFormat("id-ID").format(num);

  return (
    <div style={styles.pageContainer}>
      <style>{`
        .list-row {
          padding: 12px 0;
          border-bottom: 1px solid var(--border-primary);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .list-row:last-child { border-bottom: none; }
        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
          margin-right: 6px;
        }
      `}</style>

      <div>
        <h1 style={{ fontSize: 21, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
          Ringkasan Autopilot Harian DKI Jakarta
        </h1>
        <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "4px 0 0 0" }}>
          Pemantauan harian 5 kecamatan volume tertinggi dari 44 kecamatan (data simulasi terkalibrasi).
        </p>
      </div>

      <DataHonestyBanner />

      <div className="card" style={{ padding: "14px 18px", border: "1px solid rgba(56, 189, 248, 0.2)", display: "flex", alignItems: "center", gap: 12 }}>
        <Info size={16} style={{ color: "var(--accent-blue)", flexShrink: 0 }} />
        <span style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.45 }}>
          {summary?.criticalCount && summary.criticalCount > 0 ? (
            <>
              Sistem simulasi mendeteksi <strong style={{ color: "var(--accent-coral)" }}>{summary.criticalCount} kecamatan prioritas kritis</strong> di daftar teratas ({data.event_today || "Aktivitas Harian"}). Gunakan tab Rencana Operasional untuk jadwal rinci.
            </>
          ) : (
            <>
              Kondisi harian berstatus <strong style={{ color: "var(--accent-green)" }}>terkendali</strong> ({data.event_today || "Operasional Rutin"}). Wilayah hujan terdeteksi: {data.rainy_regions ?? 0} kecamatan.
            </>
          )}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16 }}>
        <div className="card" style={{ padding: "18px" }}>
          <div className="card-title" style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 15 }}>
            <Map size={16} style={{ color: "var(--text-muted)" }} />
            Peta Top 5 Kecamatan Hari Ini
          </div>
          <div style={{ borderRadius: "var(--radius-sm)", overflow: "hidden", height: "450px", border: "1px solid var(--border-primary)" }}>
            <MapComponent locations={data.top_kecamatan || []} />
          </div>
        </div>

        <div className="card" style={{ padding: "18px" }}>
          <div className="card-title" style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 15 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <MapPin size={16} style={{ color: "var(--text-muted)" }} />
              Top 5 Kecamatan Volume Tertinggi
            </div>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {data.top_kecamatan?.length || 0} Kecamatan
            </span>
          </div>

          <div style={{ overflowY: "auto", maxHeight: "450px", paddingRight: 4 }} className="no-scrollbar">
            {data.top_kecamatan && data.top_kecamatan.length > 0 ? (
              data.top_kecamatan.map((loc: AutopilotLocation, idx: number) => {
                let statusColor = "var(--accent-green)";
                const s = (loc.status || "").toUpperCase();
                if (s === "CRITICAL" || s === "DANGER" || s === "DARURAT") {
                  statusColor = "var(--accent-coral)";
                } else if (s === "WARNING" || s === "WASPADA" || s === "SEDANG") {
                  statusColor = "var(--accent-orange)";
                }

                return (
                  <div key={idx} className="list-row">
                    <div>
                      <div style={{ fontSize: "14.5px", fontWeight: 600, color: "var(--text-primary)" }}>
                        #{idx + 1} · {loc.location}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: 2, display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Building size={11} /> {loc.city}
                        </span>
                        {loc.latitude && loc.longitude && (
                          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                            <Locate size={11} /> {loc.latitude.toFixed(3)}, {loc.longitude.toFixed(3)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                        {loc.volume_ton} T{" "}
                        <span style={{ fontSize: 12, fontWeight: 400, color: "var(--text-muted)" }}>
                          ({loc.trucks} Truk · asumsi 15T)
                        </span>
                      </div>
                      <span style={{ fontSize: 12, color: "var(--text-secondary)", display: "flex", alignItems: "center" }}>
                        <span className="status-dot" style={{ backgroundColor: statusColor }} />
                        {loc.status || "SAFE"}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: "40px", fontSize: 13 }}>
                Tidak ada data lokasi.
              </p>
            )}
          </div>
        </div>
      </div>

      {summary && (
        <div className="card" style={{ padding: "20px" }}>
          <div className="card-title" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 15 }}>
            <PieChart size={18} style={{ color: "var(--text-muted)" }} />
            Ringkasan DKI Jakarta (44 Kec.) &amp; Top 5 Kecamatan
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div style={styles.summaryItem}>
              <div style={styles.summaryLabel}>Total 44 Kec. (Simulasi)</div>
              <div style={styles.summaryValue}>{formatNumber(Number(summary.cityTotalVolume))} Ton</div>
            </div>

            <div style={styles.summaryItem}>
              <div style={styles.summaryLabel}>Truk DKI (Asumsi Lama 15T)</div>
              <div style={styles.summaryValue}>{formatNumber(summary.cityTotalTrucks)} Unit</div>
            </div>

            <div style={styles.summaryItem}>
              <div style={styles.summaryLabel}>Total Top 5 Kecamatan</div>
              <div style={styles.summaryValue}>{formatNumber(Number(summary.topVolume))} Ton</div>
            </div>

            <div style={styles.summaryItem}>
              <div style={styles.summaryLabel}>Rata-rata Top 5 / Kec.</div>
              <div style={styles.summaryValue}>
                {(Number(summary.topVolume) / Math.max(1, summary.topCount)).toFixed(1)} Ton
              </div>
            </div>
          </div>
        </div>
      )}

      <DataHonestyFooter />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  pageContainer: {
    padding: "clamp(14px, 4vw, 24px)",
    maxWidth: "1400px",
    margin: "0 auto",
    width: "100%",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  summaryItem: {
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    padding: "16px 20px",
    borderRadius: "10px",
    border: "1px solid var(--border-primary)",
  },
  summaryLabel: {
    fontSize: "12.5px",
    fontWeight: 600,
    color: "var(--text-muted)",
    marginBottom: "6px",
  },
  summaryValue: {
    fontSize: "17px",
    fontWeight: 700,
    color: "var(--text-primary)",
  },
};
