"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Clock, ExternalLink, Loader2, RefreshCw, Truck } from "lucide-react";
import { fetchOperationalPlan } from "@/services/wasteService";
import type { OperationalPlanResponse, PlanRowItem } from "@/app/lib/types";

interface AutopilotFleetDetailCardProps {
  kecamatan: string;
}

function getTodayJakartaIso(): string {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

export default function AutopilotFleetDetailCard({ kecamatan }: AutopilotFleetDetailCardProps) {
  const [plan, setPlan] = useState<OperationalPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetchOperationalPlan({
      kecamatan,
      tanggal_mulai: getTodayJakartaIso(),
      horizon_hari: 3,
      curah_hujan_mm: null,
      skenario: "autopilot_detail",
      event: {
        kelas_event: "tidak_ada",
        sertakan_kalender_2026: true,
      },
      parameter_armada: {
        kapasitas_truk_ton: 6,
        ritase_per_truk_per_hari: 1,
      },
    })
      .then((res) => {
        if (active) {
          setPlan(res);
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat rincian armada kecamatan.");
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [kecamatan, reloadKey]);

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const todayRow: PlanRowItem | undefined = plan?.rencana_harian?.[0];
  const encodedKec = encodeURIComponent(kecamatan);

  return (
    <section
      aria-labelledby="fleet-detail-title"
      className="card"
      style={{ borderColor: "rgba(45, 212, 168, 0.35)" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
          paddingBottom: 12,
          borderBottom: "1px solid var(--border-primary)",
        }}
      >
        <div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--accent-green)",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            Rincian Armada &amp; SDM Kecamatan Terpilih (Basis DLH DKI: 6 Ton × 1 Rit/Hari, 1.650 Unit)
          </span>
          <h2
            id="fleet-detail-title"
            style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: "4px 0 0" }}
          >
            {kecamatan}
            {todayRow ? ` (${todayRow.kota} · ${todayRow.zona})` : ""}
          </h2>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Link href={`/dashboard?kecamatan=${encodedKec}`} className="btn btn-primary">
            <Truck size={14} /> Ubah Asumsi &amp; Jadwal Lengkap
          </Link>
          <Link href={`/dashboard?tab=predict&kecamatan=${encodedKec}`} className="btn">
            <ExternalLink size={14} /> Simulasi &amp; Ekspor Excel
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div
          style={{
            padding: "28px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            color: "var(--text-secondary)",
            fontSize: 13,
          }}
        >
          <Loader2 size={18} className="animate-spin" style={{ color: "var(--accent-green)" }} />
          Menghitung kebutuhan truk P10/P50/P90 untuk {kecamatan}...
        </div>
      ) : error ? (
        <div
          style={{
            background: "var(--accent-red-dim)",
            border: "1px solid rgba(239, 68, 68, 0.35)",
            borderRadius: "var(--radius-sm)",
            padding: "12px 14px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            fontSize: 13,
            color: "#fca5a5",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn" onClick={handleRetry} style={{ padding: "6px 12px", fontSize: 12 }}>
            <RefreshCw size={13} /> Coba Lagi
          </button>
        </div>
      ) : plan && todayRow ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" style={{ marginBottom: 16 }}>
            <div className="stat-card" style={{ padding: "14px 16px" }}>
              <span className="stat-label">Kebutuhan Armada Hari Ini</span>
              <div className="stat-value" style={{ fontSize: 26 }}>
                {todayRow.kebutuhan_truk} <span className="unit">Truk</span>
              </div>
              <span className="stat-trend" style={{ color: "var(--text-secondary)" }}>
                Basis: {todayRow.basis_perhitungan_truk}
              </span>
            </div>

            <div className="stat-card" style={{ padding: "14px 16px" }}>
              <span className="stat-label">Alokasi Armada &amp; PJLP</span>
              <div className="stat-value" style={{ fontSize: 26 }}>
                {todayRow.armada_tersedia} <span className="unit">Unit (DLH)</span>
              </div>
              <span className={`stat-trend ${todayRow.selisih_truk >= 0 ? "positive" : "negative"}`}>
                {todayRow.selisih_truk >= 0
                  ? `Surplus +${todayRow.selisih_truk} truk`
                  : `Defisit ${Math.abs(todayRow.selisih_truk)} truk`}
                {todayRow.alokasi_pjlp_estimasi ? ` · ~${todayRow.alokasi_pjlp_estimasi} PJLP` : ""}
              </span>
            </div>

            <div className="stat-card" style={{ padding: "14px 16px" }}>
              <span className="stat-label">Rentang Volume Hari Ini</span>
              <div className="stat-value" style={{ fontSize: 24 }}>
                {todayRow.prediksi_p50_ton} <span className="unit">Ton (P50)</span>
              </div>
              <span className="stat-trend" style={{ color: "var(--text-secondary)" }}>
                P10: {todayRow.prediksi_p10_ton} T · P90: {todayRow.prediksi_p90_ton} T
              </span>
            </div>

            <div className="stat-card" style={{ padding: "14px 16px" }}>
              <span className="stat-label">Jendela Waktu &amp; Risiko</span>
              <div style={{ marginTop: 4 }}>
                <span
                  className={`badge ${
                    todayRow.level_risiko === "KRITIS"
                      ? "badge-critical"
                      : todayRow.level_risiko === "WASPADA"
                      ? "badge-warning"
                      : "badge-success"
                  }`}
                >
                  {todayRow.level_risiko}
                </span>
              </div>
              <span className="stat-trend" style={{ color: "var(--text-secondary)", marginTop: 6 }}>
                <Clock size={13} style={{ color: "var(--accent-blue)", flexShrink: 0 }} />
                {todayRow.jendela_waktu}
              </span>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Hujan</th>
                  <th>P10 / P50 / P90 (Ton)</th>
                  <th>Truk (Butuh / Alokasi / Selisih)</th>
                  <th>Risiko</th>
                  <th>Jendela Jadwal &amp; Rekomendasi</th>
                </tr>
              </thead>
              <tbody>
                {plan.rencana_harian.map((row) => (
                  <tr key={`${row.tanggal}-${row.kecamatan}`}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{row.tanggal}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{row.hari}</div>
                    </td>
                    <td>{row.curah_hujan_mm} mm</td>
                    <td>
                      <strong>{row.prediksi_p50_ton} T</strong>{" "}
                      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        ({row.prediksi_p10_ton}-{row.prediksi_p90_ton} T)
                      </span>
                    </td>
                    <td>
                      <strong>
                        {row.kebutuhan_truk} / {row.armada_tersedia}
                      </strong>{" "}
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 600,
                          color: row.selisih_truk < 0 ? "var(--accent-coral)" : "var(--accent-green)",
                        }}
                      >
                        ({row.selisih_truk < 0 ? `Defisit ${Math.abs(row.selisih_truk)}` : `Surplus +${row.selisih_truk}`})
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          row.level_risiko === "KRITIS"
                            ? "badge-critical"
                            : row.level_risiko === "WASPADA"
                            ? "badge-warning"
                            : "badge-success"
                        }`}
                      >
                        {row.level_risiko}
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      <div style={{ fontWeight: 600 }}>{row.jendela_waktu}</div>
                      <div style={{ color: "var(--text-secondary)", marginTop: 2 }}>{row.rekomendasi_aksi}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  );
}

