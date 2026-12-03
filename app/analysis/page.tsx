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
  Search,
} from "lucide-react";

const MapComponent = dynamic(() => import("@/app/components/map/MapComponent"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: 460,
        background: "var(--bg-input)",
        borderRadius: "var(--radius-md)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text-muted)",
        gap: 10,
      }}
    >
      <Loader2 size={24} className="animate-spin" style={{ color: "var(--accent-blue)" }} />
      <span style={{ fontSize: 13 }}>Memuat Peta Autopilot...</span>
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
  const [searchTerm, setSearchTerm] = useState("");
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
    setSearchTerm("");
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

  const filteredLocations = useMemo(() => {
    if (!searchTerm.trim()) return mapLocations;
    const q = searchTerm.toLowerCase();
    return mapLocations.filter(
      (loc) => loc.location.toLowerCase().includes(q) || loc.city.toLowerCase().includes(q)
    );
  }, [mapLocations, searchTerm]);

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
        <div className="page-shell">
          <div
            className="card"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "52vh",
              color: "var(--text-muted)",
              gap: 12,
            }}
          >
            <Loader2 size={30} className="animate-spin" style={{ color: "var(--accent-blue)" }} />
            <span style={{ fontSize: 14 }}>Sinkronisasi Ringkasan Autopilot 44 Kecamatan...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <div className="page-shell">
          <DataHonestyBanner />
          <div
            role="alert"
            className="card"
            style={{ borderColor: "var(--banner-danger-border)", background: "var(--banner-danger-bg)" }}
          >
            <h2
              style={{
                color: "var(--banner-danger-text)",
                fontSize: 16,
                margin: "0 0 6px 0",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <AlertTriangle size={18} /> Gagal Sinkronisasi Autopilot
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: 0 }}>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const formatNumber = (num: number) => new Intl.NumberFormat("id-ID").format(num);

  return (
    <div className="page-content">
      <div className="page-shell">
        <header className="page-header-bar">
          <div>
            <span className="page-kicker">Pemantauan Cepat · Basis DLH DKI</span>
            <h1 className="page-title">Ringkasan Autopilot Harian DKI Jakarta</h1>
            <p className="page-subtitle">
              Klik kecamatan di daftar atau peta untuk memeriksa rincian kebutuhan armada (1.650 unit campuran · 6 T × 1 rit · 12.881 PJLP), P10/P50/P90, dan jendela angkutnya.
            </p>
          </div>
          {selectedKecamatan && (
            <span className="badge badge-info">Kecamatan Aktif: {selectedKecamatan}</span>
          )}
        </header>

        <DataHonestyBanner />

        {/* Status Bar Autopilot */}
        <div
          role="status"
          style={{
            padding: "12px 16px",
            borderRadius: "var(--radius-md)",
            background: "var(--banner-info-bg)",
            border: "1px solid var(--banner-info-border)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 13,
            color: "var(--banner-info-text)",
          }}
        >
          <Info size={16} style={{ color: "var(--accent-blue)", flexShrink: 0 }} />
          <span>
            {summary?.criticalCount && summary.criticalCount > 0 ? (
              <>
                Sistem mendeteksi{" "}
                <strong style={{ color: "var(--accent-coral)" }}>
                  {summary.criticalCount} kecamatan berstatus kritis
                </strong>{" "}
                di Top 5 hari ini ({data.event_today || "Aktivitas Harian"}). Klik kecamatan untuk memeriksa defisit armadanya.
              </>
            ) : (
              <>
                Kondisi harian berstatus <strong style={{ color: "var(--accent-green)" }}>terkendali</strong> (
                {data.event_today || "Operasional Rutin"}). Wilayah hujan terdeteksi: {data.rainy_regions ?? 0} kecamatan.
              </>
            )}
          </span>
        </div>

        {/* 2 Panel Utama Sama Tinggi (Peta Kiri + Daftar Kecamatan Kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-4 items-stretch">
          <div className="card flex flex-col h-full">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Map size={16} style={{ color: "var(--text-muted)" }} />
                {listMode === "all44" ? "Peta Seluruh 44 Kecamatan" : "Peta Top 5 Kecamatan Hari Ini"}
              </h2>
              <span className="badge badge-neutral tabular-nums">{mapLocations.length} Titik</span>
            </div>

            <div style={{ borderRadius: "var(--radius-md)", overflow: "hidden", height: 460, border: "1px solid var(--border-primary)" }}>
              <MapComponent
                locations={mapLocations}
                selectedLocation={selectedKecamatan}
                onSelectLocation={handleSelectKecamatan}
              />
            </div>
          </div>

          <div className="card flex flex-col h-full">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MapPin size={16} style={{ color: "var(--accent-green)" }} />
                Pilih Kecamatan
              </h2>

              <div role="tablist" aria-label="Filter daftar kecamatan" style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={listMode === "top5"}
                  className={`btn btn-sm ${listMode === "top5" ? "btn-primary" : ""}`}
                  onClick={() => handleSwitchMode("top5")}
                >
                  Top 5
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={listMode === "all44"}
                  className={`btn btn-sm ${listMode === "all44" ? "btn-primary" : ""}`}
                  onClick={() => handleSwitchMode("all44")}
                >
                  Semua 44 Kec.
                </button>
              </div>
            </div>

            {/* Pencarian Cepat di Panel Daftar */}
            <div style={{ position: "relative", marginBottom: 10 }}>
              <Search size={14} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
              <input
                type="text"
                aria-label="Cari kecamatan atau wilayah kota"
                placeholder="Cari nama kecamatan / wilayah..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input-compact"
                style={{ width: "100%", paddingLeft: 32 }}
              />
            </div>

            <div
              style={{
                overflowY: "auto",
                height: 408,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                paddingRight: 4,
              }}
            >
              {listMode === "all44" && isAllLoading ? (
                <div style={{ padding: "40px 12px", textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
                  <Loader2 size={20} className="animate-spin" style={{ margin: "0 auto 8px", color: "var(--accent-blue)" }} />
                  Menghitung seluruh 44 kecamatan...
                </div>
              ) : filteredLocations.length > 0 ? (
                filteredLocations.map((loc, idx) => {
                  const s = (loc.status || "").toUpperCase();
                  let statusBadge = "badge-success";
                  let statusLabel = "AMAN";
                  if (s === "CRITICAL" || s === "KRITIS" || s === "DANGER") {
                    statusBadge = "badge-critical";
                    statusLabel = "KRITIS";
                  } else if (s === "WARNING" || s === "WASPADA" || s === "SEDANG") {
                    statusBadge = "badge-warning";
                    statusLabel = "WASPADA";
                  }

                  const isSelected = selectedKecamatan === loc.location;

                  return (
                    <button
                      key={loc.location}
                      type="button"
                      onClick={() => handleSelectKecamatan(loc.location)}
                      aria-pressed={isSelected}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "11px 14px",
                        borderRadius: "var(--radius-md)",
                        background: isSelected ? "var(--accent-green-dim)" : "var(--bg-input)",
                        border: isSelected ? "1.5px solid var(--accent-green)" : "1px solid var(--border-primary)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        cursor: "pointer",
                        transition: "border-color 0.15s ease, background-color 0.15s ease",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-heading)", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <span>#{idx + 1} · {loc.location}</span>
                          <span className={`badge ${statusBadge}`} style={{ padding: "2px 6px", fontSize: 10 }}>
                            {statusLabel}
                          </span>
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 4, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Building size={11} /> {loc.city}
                          </span>
                          {loc.latitude && loc.longitude && (
                            <span className="tabular-nums" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                              <Locate size={11} /> {loc.latitude.toFixed(3)}, {loc.longitude.toFixed(3)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                        <div className="tabular-nums" style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-heading)" }}>
                            {loc.volume_ton} T
                          </div>
                          <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                            {loc.trucks} truk
                          </div>
                        </div>
                        <ChevronRight size={16} style={{ color: isSelected ? "var(--accent-green)" : "var(--text-muted)" }} />
                      </div>
                    </button>
                  );
                })
              ) : (
                <div style={{ padding: "36px 12px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
                  Kecamatan &quot;{searchTerm}&quot; tidak ditemukan.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detail Armada Kecamatan Terpilih */}
        {selectedKecamatan && (
          <div id="autopilot-fleet-detail">
            <AutopilotFleetDetailCard kecamatan={selectedKecamatan} />
          </div>
        )}

        {/* 4 Kartu Ringkasan Simetris (ZERO orphan card di tablet!) */}
        {summary && (
          <section className="card" aria-label="Ringkasan agregat DKI Jakarta">
            <div className="card-header" style={{ marginBottom: 14 }}>
              <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <PieChart size={17} style={{ color: "var(--accent-blue)" }} />
                Ringkasan DKI Jakarta (44 Kec.) &amp; Top 5 Kecamatan
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
              <div className="stat-card" style={{ background: "var(--bg-input)" }}>
                <span className="stat-label">Total 44 Kec. (Simulasi)</span>
                <div className="stat-value" style={{ fontSize: 22 }}>
                  {formatNumber(Number(summary.cityTotalVolume))} <span className="unit">Ton</span>
                </div>
                <span className="stat-trend">Basis kalibrasi DLH 8.445,6 T/hr</span>
              </div>

              <div className="stat-card" style={{ background: "var(--bg-input)" }}>
                <span className="stat-label">Estimasi Truk DKI (6T)</span>
                <div className="stat-value" style={{ fontSize: 22 }}>
                  {formatNumber(summary.cityTotalTrucks)} <span className="unit">Unit</span>
                </div>
                <span className="stat-trend">Rentang armada DLH 1.600–1.700 unit</span>
              </div>

              <div className="stat-card" style={{ background: "var(--bg-input)" }}>
                <span className="stat-label">Total Top 5 Kecamatan</span>
                <div className="stat-value" style={{ fontSize: 22 }}>
                  {formatNumber(Number(summary.topVolume))} <span className="unit">Ton</span>
                </div>
                <span className="stat-trend">Konsentrasi volume tertinggi hari ini</span>
              </div>

              <div className="stat-card" style={{ background: "var(--bg-input)" }}>
                <span className="stat-label">Rata-rata Top 5 / Kec.</span>
                <div className="stat-value" style={{ fontSize: 22 }}>
                  {(Number(summary.topVolume) / Math.max(1, summary.topCount)).toFixed(1)} <span className="unit">Ton</span>
                </div>
                <span className="stat-trend">Prioritas utama alokasi ritase</span>
              </div>
            </div>
          </section>
        )}

        <DataHonestyFooter />
      </div>
    </div>
  );
}
