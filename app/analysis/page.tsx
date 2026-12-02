"use client";

import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { fetchAutopilotData, fetchOperationalPlan } from "@/services/wasteService";
import { KECAMATAN_MAP } from "@/app/lib/kecamatan-registry";
import type { AutopilotLocation, AutopilotResponse, PlanRowItem } from "@/app/lib/types";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import AutopilotFleetDetailCard from "@/app/components/AutopilotFleetDetailCard";
import {
  Map,
  MapPin,
  Building,
  Locate,
  AlertTriangle,
  Loader2,
  Info,
  PieChart,
  ChevronRight,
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

function getTodayJakartaIso(): string {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

export default function AutopilotDashboard() {
  const [data, setData] = useState<AutopilotResponse | null>(null);
  const [all44Rows, setAll44Rows] = useState<PlanRowItem[]>([]);
  const [listMode, setListMode] = useState<"top5" | "all44">("top5");
  const [selectedKecamatan, setSelectedKecamatan] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAllLoading, setIsAllLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAutopilotData()
      .then((res) => {
        if (!active) return;
        const payload = res.data ? res.data : res;
        setData(payload);
        const firstLoc = payload.top_kecamatan?.[0]?.location ?? "Cakung";
        setSelectedKecamatan(firstLoc);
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

  const handleSelectKecamatan = (locName: string) => {
    setSelectedKecamatan(locName);
    const el = document.getElementById("autopilot-fleet-detail");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleSwitchMode = (mode: "top5" | "all44") => {
    setListMode(mode);
    if (mode === "all44" && all44Rows.length === 0 && !isAllLoading) {
      setIsAllLoading(true);
      fetchOperationalPlan({
        kecamatan: "all",
        tanggal_mulai: getTodayJakartaIso(),
        horizon_hari: 1,
        curah_hujan_mm: null,
        skenario: "autopilot_semua_kecamatan",
        event: { kelas_event: "tidak_ada", sertakan_kalender_2026: true },
        parameter_armada: {
          kapasitas_truk_ton: 6,
          ritase_per_truk_per_hari: 1,
          armada_tersedia_global: 1650,
        },
      })
        .then((res) => {
          const sorted = [...res.rencana_harian].sort((a, b) => b.prediksi_p50_ton - a.prediksi_p50_ton);
          setAll44Rows(sorted);
        })
        .catch((err) => {
          console.error("Gagal memuat seluruh 44 kecamatan:", err);
        })
        .finally(() => {
          setIsAllLoading(false);
        });
    }
  };

  const mapLocations: AutopilotLocation[] = useMemo(() => {
    if (listMode === "all44" && all44Rows.length > 0) {
      return all44Rows.map((row) => {
        const meta = KECAMATAN_MAP[row.kecamatan];
        return {
          location: row.kecamatan,
          city: row.kota,
          latitude: meta?.latitude,
          longitude: meta?.longitude,
          volume_ton: row.prediksi_p50_ton,
          trucks: row.kebutuhan_truk,
          status: row.level_risiko,
        };
      });
    }
    return data?.top_kecamatan || [];
  }, [listMode, all44Rows, data]);

  const summary = useMemo(() => {
    if (!data?.top_kecamatan) return null;
    const locations = data.top_kecamatan;
    const count = locations.length;
    const topVolume = locations.reduce((acc, curr) => acc + (curr.volume_ton || 0), 0);
    const topTrucks = locations.reduce((acc, curr) => acc + (curr.trucks || 0), 0);
    const criticalCount = locations.filter(
      (l) => l.status === "CRITICAL" || l.status === "DANGER" || l.status === "DARURAT"
    ).length;

    return {
      topCount: count,
      topVolume: topVolume.toFixed(1),
      topTrucks,
      cityTotalVolume: Number(data.total_volume_ton || topVolume).toFixed(1),
      cityTotalTrucks: data.total_trucks || topTrucks,
      criticalCount,
    };
  }, [data]);

  if (isLoading) {
    return (
      <div className="page-content">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            height: "60vh",
            color: "var(--text-muted)",
            gap: 12,
          }}
        >
          <Loader2 size={32} className="animate-spin" style={{ color: "var(--accent-blue)" }} />
          <span style={{ fontSize: "14px" }}>Sinkronisasi Ringkasan Autopilot 44 Kecamatan...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <DataHonestyBanner />
        <div className="card" style={{ borderLeft: "4px solid var(--accent-red)", padding: "16px 20px" }}>
          <h3
            style={{
              color: "var(--accent-coral)",
              fontSize: "16px",
              margin: "0 0 8px 0",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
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
    <div className="page-content" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 21, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
          Ringkasan Autopilot Harian DKI Jakarta
        </h1>
        <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "4px 0 0 0" }}>
          Klik salah satu kecamatan di daftar atau peta untuk memeriksa rincian kebutuhan armada (basis DLH DKI: 1.650 unit campuran, 6 T × 1 rit, 12.881 PJLP), P10/P50/P90, dan jendela angkutnya.
        </p>
      </div>

      <DataHonestyBanner />

      <div
        className="card"
        style={{
          padding: "14px 18px",
          border: "1px solid rgba(56, 189, 248, 0.25)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Info size={16} style={{ color: "var(--accent-blue)", flexShrink: 0 }} />
        <span style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.45 }}>
          {summary?.criticalCount && summary.criticalCount > 0 ? (
            <>
              Sistem mendeteksi{" "}
              <strong style={{ color: "var(--accent-coral)" }}>
                {summary.criticalCount} kecamatan berstatus kritis
              </strong>{" "}
              di Top 5 hari ini ({data.event_today || "Aktivitas Harian"}). Klik kecamatan untuk cek defisit armadanya.
            </>
          ) : (
            <>
              Kondisi harian berstatus <strong style={{ color: "var(--accent-green)" }}>terkendali</strong> (
              {data.event_today || "Operasional Rutin"}). Wilayah hujan terdeteksi: {data.rainy_regions ?? 0} kecamatan.
            </>
          )}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 16 }}>
        <div className="card" style={{ padding: "18px" }}>
          <div
            className="card-title"
            style={{
              marginBottom: 12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              fontSize: 15,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Map size={16} style={{ color: "var(--text-muted)" }} />
              {listMode === "all44" ? "Peta Seluruh 44 Kecamatan" : "Peta Top 5 Kecamatan Hari Ini"}
            </span>
            {selectedKecamatan && (
              <span className="badge badge-info">Terpilih: {selectedKecamatan}</span>
            )}
          </div>
          <div style={{ borderRadius: "var(--radius-sm)", overflow: "hidden", height: "450px", border: "1px solid var(--border-primary)" }}>
            <MapComponent
              locations={mapLocations}
              selectedLocation={selectedKecamatan}
              onSelectLocation={handleSelectKecamatan}
            />
          </div>
        </div>

        <div className="card" style={{ padding: "18px", display: "flex", flexDirection: "column" }}>
          <div
            style={{
              marginBottom: 12,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, margin: 0 }}>
              <MapPin size={16} style={{ color: "var(--accent-green)" }} />
              Klik Kecamatan untuk Detail Armada
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className={`btn ${listMode === "top5" ? "btn-primary" : ""}`}
                onClick={() => handleSwitchMode("top5")}
                style={{ padding: "6px 12px", fontSize: 12, minHeight: 36 }}
              >
                Top 5
              </button>
              <button
                type="button"
                className={`btn ${listMode === "all44" ? "btn-primary" : ""}`}
                onClick={() => handleSwitchMode("all44")}
                style={{ padding: "6px 12px", fontSize: 12, minHeight: 36 }}
              >
                Semua 44 Kec.
              </button>
            </div>
          </div>

          <div
            style={{
              overflowY: "auto",
              maxHeight: "430px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              paddingRight: 4,
            }}
            className="no-scrollbar"
          >
            {listMode === "all44" && isAllLoading ? (
              <div style={{ padding: "40px 12px", textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
                <Loader2 size={20} className="animate-spin" style={{ margin: "0 auto 8px", color: "var(--accent-blue)" }} />
                Menghitung seluruh 44 kecamatan...
              </div>
            ) : mapLocations.length > 0 ? (
              mapLocations.map((loc, idx) => {
                const s = (loc.status || "").toUpperCase();
                let statusColor = "var(--accent-green)";
                if (s === "CRITICAL" || s === "KRITIS" || s === "DANGER") {
                  statusColor = "var(--accent-coral)";
                } else if (s === "WARNING" || s === "WASPADA" || s === "SEDANG") {
                  statusColor = "var(--accent-orange)";
                }

                const isSelected = selectedKecamatan === loc.location;
                const unitNote = listMode === "all44" ? "Truk (P90 · 6T)" : "Truk (6T Campuran)";

                return (
                  <button
                    key={loc.location}
                    type="button"
                    onClick={() => handleSelectKecamatan(loc.location)}
                    aria-pressed={isSelected}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "11px 13px",
                      borderRadius: "var(--radius-md)",
                      background: isSelected ? "rgba(45, 212, 168, 0.1)" : "var(--bg-input)",
                      border: isSelected ? "1px solid var(--accent-green)" : "1px solid var(--border-primary)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      cursor: "pointer",
                      transition: "border-color 0.15s ease, background 0.15s ease",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-heading)", display: "flex", alignItems: "center", gap: 6 }}>
                        <span>#{idx + 1} · {loc.location}</span>
                      </div>
                      <div style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: 3, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <Building size={11} /> {loc.city}
                        </span>
                        {loc.latitude && loc.longitude && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Locate size={11} /> {loc.latitude.toFixed(3)}, {loc.longitude.toFixed(3)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--text-primary)" }}>
                          {loc.volume_ton} T
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-secondary)", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 5 }}>
                          <span
                            style={{
                              width: 7,
                              height: 7,
                              borderRadius: "50%",
                              backgroundColor: statusColor,
                              display: "inline-block",
                            }}
                          />
                          {loc.trucks} {unitNote}
                        </div>
                      </div>
                      <ChevronRight size={16} style={{ color: isSelected ? "var(--accent-green)" : "var(--text-muted)" }} />
                    </div>
                  </button>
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

      {selectedKecamatan && (
        <div id="autopilot-fleet-detail">
          <AutopilotFleetDetailCard kecamatan={selectedKecamatan} />
        </div>
      )}

      {summary && (
        <div className="card" style={{ padding: "20px" }}>
          <div className="card-title" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 15 }}>
            <PieChart size={18} style={{ color: "var(--text-muted)" }} />
            Ringkasan DKI Jakarta (44 Kec.) &amp; Top 5 Kecamatan
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div style={summaryItemStyle}>
              <div style={summaryLabelStyle}>Total 44 Kec. (Simulasi)</div>
              <div style={summaryValueStyle}>{formatNumber(Number(summary.cityTotalVolume))} Ton</div>
            </div>

            <div style={summaryItemStyle}>
              <div style={summaryLabelStyle}>Estimasi Truk DKI (Armada 6T)</div>
              <div style={summaryValueStyle}>{formatNumber(summary.cityTotalTrucks)} Unit</div>
            </div>

            <div style={summaryItemStyle}>
              <div style={summaryLabelStyle}>Total Top 5 Kecamatan</div>
              <div style={summaryValueStyle}>{formatNumber(Number(summary.topVolume))} Ton</div>
            </div>

            <div style={summaryItemStyle}>
              <div style={summaryLabelStyle}>Rata-rata Top 5 / Kec.</div>
              <div style={summaryValueStyle}>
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

const summaryItemStyle: React.CSSProperties = {
  backgroundColor: "rgba(15, 23, 42, 0.4)",
  padding: "16px 20px",
  borderRadius: "10px",
  border: "1px solid var(--border-primary)",
};

const summaryLabelStyle: React.CSSProperties = {
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--text-muted)",
  marginBottom: "6px",
};

const summaryValueStyle: React.CSSProperties = {
  fontSize: "17px",
  fontWeight: 700,
  color: "var(--text-primary)",
};
