"use client";

import React, { useMemo } from "react";
import { Truck, Calendar, AlertTriangle, Activity, CheckCircle, TrendingDown } from "lucide-react";
import type { PredictApiResponse, PredictionDailyResult } from "@/app/lib/types";

interface DecisionDashboardSlice {
  predictionData: PredictApiResponse | null;
  totalVolume: number;
  staffCount: number;
  recommendedTrucks: number;
  rainfallMm?: number;
}

export default function DecisionSupportPanel({ dashboard }: { dashboard: DecisionDashboardSlice }) {
  const { predictionData, totalVolume, staffCount, recommendedTrucks } = dashboard;

  const results: PredictionDailyResult[] = useMemo(
    () => predictionData?.data?.prediction_results || [],
    [predictionData]
  );

  const costAnalysis = useMemo(() => {
    const WAGE_PER_HOUR = 25000;
    const TRUCK_COST_PER_DAY = 800000;

    const workerCost = staffCount * 8 * WAGE_PER_HOUR;
    const truckCost = recommendedTrucks * TRUCK_COST_PER_DAY;
    const totalCost = workerCost + truckCost;

    let maxVolume = 0;
    let maxTrucks = 0;
    results.forEach((r) => {
      const vol = r.total_volume_ton || 0;
      if (vol > maxVolume) maxVolume = vol;
      const trk = r.recommended_trucks || Math.ceil(vol / 6);
      if (trk > maxTrucks) maxTrucks = trk;
    });

    const reactiveTrucksPerDay = Math.max(maxTrucks, Math.ceil(maxVolume / 6));
    const reactiveStaffPerDay = Math.ceil(staffCount * (reactiveTrucksPerDay / Math.max(1, recommendedTrucks)));

    const reactiveWorkerCost = reactiveStaffPerDay * 8 * WAGE_PER_HOUR * (results.length || 1);
    const reactiveTruckCost = reactiveTrucksPerDay * TRUCK_COST_PER_DAY * (results.length || 1);
    const reactiveTotalCost = reactiveWorkerCost + reactiveTruckCost;

    const savings = Math.max(0, reactiveTotalCost - totalCost);
    const savingsPercent = reactiveTotalCost > 0 ? (savings / reactiveTotalCost) * 100 : 0;

    return {
      workerCost,
      truckCost,
      totalCost,
      reactiveTotalCost,
      savings,
      savingsPercent,
    };
  }, [staffCount, recommendedTrucks, results]);

  const truckBreakdown = useMemo(() => {
    const big = Math.round(recommendedTrucks * 0.6);
    const small = recommendedTrucks - big;
    return { big, small };
  }, [recommendedTrucks]);

  const scheduleHeatmap = useMemo(() => {
    const avgVolume = results.length > 0 ? totalVolume / results.length : 0;

    return results.map((r, idx) => {
      let status = "AMAN";
      let color = "var(--accent-green)";
      let bg = "var(--accent-green-dim)";

      const vol = r.total_volume_ton || 0;

      if (r.risk_status === "CRITICAL" || r.risk_status === "HIGH" || vol > avgVolume * 1.05) {
        status = "DARURAT";
        color = "var(--accent-coral)";
        bg = "var(--accent-red-dim)";
      } else if (r.risk_status === "WARNING" || vol > avgVolume * 0.95) {
        status = "SEDANG";
        color = "var(--accent-orange)";
        bg = "var(--accent-orange-dim)";
      }

      const dateObj = new Date(r.date || "");
      const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
      const dayName = isNaN(dateObj.getTime()) ? `H+${idx + 1}` : days[dateObj.getDay()];

      const trucks = r.recommended_trucks || Math.ceil((r.total_volume_ton || 0) / 6);
      const shifts = status === "DARURAT" ? 3 : 2;

      return {
        day: dayName,
        fullDate: r.date || `Hari ${idx + 1}`,
        volume: vol.toFixed(1),
        trucks,
        shifts,
        status,
        color,
        bg,
      };
    });
  }, [results, totalVolume]);

  const actionPlans = useMemo(() => {
    const plans: { dayTitle: string; description: string; type: "warning" | "danger" | "info" }[] = [];

    if (results.length === 0) return plans;

    let peakIdx = -1;
    let maxVol = 0;
    scheduleHeatmap.forEach((d, idx) => {
      const vol = parseFloat(d.volume);
      if (vol > maxVol) {
        maxVol = vol;
        peakIdx = idx;
      }
    });

    const isHeavyRainPeriod = (dashboard.rainfallMm || 0) > 8.0;

    scheduleHeatmap.forEach((dayData, idx) => {
      const isPeak = idx === peakIdx;
      const isDarurat = dayData.status === "DARURAT";
      const isSedang = dayData.status === "SEDANG";

      if (isPeak && isHeavyRainPeriod) {
        const prevIdx = idx - 1;
        if (prevIdx >= 0) {
          const prevDay = scheduleHeatmap[prevIdx];
          plans.push({
            dayTitle: `Aksi Hari ${prevDay.day} (Antisipasi Hujan Lebat Hari ${dayData.day})`,
            description:
              "Kosongkan TPS utama lebih awal (H-1 sebelum hujan lebat esok hari) untuk mencegah air genangan bercampur sampah basah.",
            type: "danger",
          });
        }

        plans.push({
          dayTitle: `Aksi Hari ${dayData.day} (Hujan Lebat & Beban Puncak)`,
          description: `Volume memuncak hingga ${dayData.volume} TON. Siapkan ritase tambahan di titik rawan genangan dan jaga kelancaran saluran drainase.`,
          type: "danger",
        });
      } else if (isDarurat) {
        plans.push({
          dayTitle: `Aksi Hari ${dayData.day} (Status Darurat)`,
          description: `Beban tinggi ${dayData.volume} TON. Kerahkan ${dayData.trucks} armada (3 shift) dan siapkan kru lapangan.`,
          type: "danger",
        });
      } else if (isSedang) {
        plans.push({
          dayTitle: `Aksi Hari ${dayData.day} (Status Sedang)`,
          description: `Volume meningkat (${dayData.volume} TON). Siapkan koordinasi rute tambahan agar tidak menumpuk.`,
          type: "warning",
        });
      } else if (isPeak) {
        plans.push({
          dayTitle: `Aksi Hari ${dayData.day} (Beban Puncak Mingguan)`,
          description: `Volume tertinggi minggu ini (${dayData.volume} TON). Optimalkan ritase agar selesai tepat waktu.`,
          type: "warning",
        });
      }
    });

    if (plans.length === 0) {
      plans.push({
        dayTitle: "Rencana Operasional Standar",
        description: "Beban kerja terpantau terkendali. Lanjutkan jadwal pengambilan rutin.",
        type: "info",
      });
    }

    return plans;
  }, [scheduleHeatmap, dashboard.rainfallMm, results.length]);

  const formatIDR = (num: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(num);

  if (!predictionData?.data) {
    return (
      <div className="card" style={{ padding: "28px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
        Belum ada data prediksi. Silakan jalankan model AI terlebih dahulu.
      </div>
    );
  }

  return (
    <section aria-label="Ringkasan keputusan kecamatan" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Activity size={20} style={{ color: "var(--accent-blue)" }} />
        <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "var(--text-heading)" }}>
          Ringkasan Keputusan Kecamatan
        </h2>
      </div>

      {/* 3 Kartu KPI Simetris */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <div className="stat-card">
          <div className="stat-label">Total Volume Prediksi (Simulasi)</div>
          <div className="stat-value">
            {totalVolume.toFixed(1)} <span className="unit">TON</span>
          </div>
          <div className="stat-trend positive">
            <CheckCircle size={14} /> Berhasil dihitung ({results.length} hari)
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Estimasi Biaya Operasional (Asumsi)</div>
          <div className="stat-value" style={{ fontSize: "clamp(19px, 2.2vw, 24px)" }}>
            {formatIDR(costAnalysis.totalCost)}
          </div>
          <div className="stat-trend">
            Asumsi Rp25rb/jam &amp; Rp800rb/truk/hari (belum divalidasi)
          </div>
        </div>

        <div className="stat-card" style={{ borderColor: "var(--accent-green)" }}>
          <div className="stat-label">Efisiensi Proaktif vs Reaktif (Simulasi)</div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            {costAnalysis.savingsPercent.toFixed(1)}%
          </div>
          <div className="stat-trend positive">
            <TrendingDown size={14} /> Estimasi hemat {formatIDR(costAnalysis.savings)} (asumsi)
          </div>
        </div>
      </div>

      {/* 2 Kolom Sejajar: Heatmap Harian + Komposisi & Aksi */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.45fr_1fr] gap-4 items-stretch">
        <div className="card flex flex-col justify-between h-full">
          <div className="card-header">
            <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Calendar size={17} style={{ color: "var(--accent-green)" }} />
              Peta Beban Kerja Harian
            </h3>
            <span className="badge badge-neutral">{scheduleHeatmap.length} Hari</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${Math.min(7, Math.max(1, scheduleHeatmap.length))}, minmax(92px, 1fr))`,
              gap: 8,
              overflowX: "auto",
              paddingBottom: 6,
            }}
          >
            {scheduleHeatmap.map((dayData, i) => (
              <div
                key={i}
                style={{
                  background: "var(--bg-input)",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  border: "1px solid var(--border-primary)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    background: dayData.bg,
                    color: dayData.color,
                    fontSize: 11,
                    fontWeight: 700,
                    textAlign: "center",
                    padding: "6px 4px",
                    textTransform: "uppercase",
                  }}
                >
                  {dayData.day}
                </div>
                <div style={{ padding: "12px 6px", textAlign: "center" }}>
                  <div className="tabular-nums" style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)" }}>
                    {dayData.volume}
                  </div>
                  <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>TON</div>
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    background: "var(--surface-subtle)",
                    padding: "6px 4px",
                    textAlign: "center",
                    fontSize: 11.5,
                    color: "var(--text-secondary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <Truck size={12} /> {dayData.trucks}
                </div>
                <div
                  style={{
                    padding: "6px 4px",
                    textAlign: "center",
                    fontSize: 9.5,
                    fontWeight: 700,
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    color: dayData.color,
                    borderTop: "1px solid var(--border-primary)",
                  }}
                >
                  <span>S1: 04–10</span>
                  <span>S2: 10–16</span>
                  <span>{dayData.shifts === 3 ? "S3: 19–01" : "Standar"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 h-full">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 12 }}>Komposisi Armada Campuran (Ilustrasi 60/40)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", padding: 12, borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ padding: 10, background: "var(--accent-blue-dim)", borderRadius: "var(--radius-sm)", color: "var(--accent-blue)", flexShrink: 0 }}>
                  <Truck size={20} />
                </div>
                <div>
                  <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)" }}>{truckBreakdown.big} Unit</div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.35 }}>Dump Truck &amp; Compactor</div>
                </div>
              </div>
              <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", padding: 12, borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ padding: 10, background: "var(--accent-orange-dim)", borderRadius: "var(--radius-sm)", color: "var(--accent-orange)", flexShrink: 0 }}>
                  <Truck size={20} />
                </div>
                <div>
                  <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)" }}>{truckBreakdown.small} Unit</div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.35 }}>Arm Roll &amp; Penunjang</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card flex-1 flex flex-col">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AlertTriangle size={16} style={{ color: "var(--accent-coral)" }} />
                Rencana Aksi Prioritas
              </h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 240, overflowY: "auto", paddingRight: 4 }}>
              {actionPlans.map((plan, i) => {
                const badgeClass =
                  plan.type === "danger"
                    ? "badge-critical"
                    : plan.type === "warning"
                    ? "badge-warning"
                    : "badge-success";

                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 5,
                      background: "var(--bg-input)",
                      border: "1px solid var(--border-primary)",
                      padding: "11px 14px",
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <strong style={{ color: "var(--text-heading)", fontSize: 12 }}>{plan.dayTitle}</strong>
                      <span className={`badge ${badgeClass}`}>
                        {plan.type === "danger" ? "Prioritas" : plan.type === "warning" ? "Pantau" : "Aman"}
                      </span>
                    </div>
                    <span style={{ lineHeight: 1.5, color: "var(--text-secondary)", fontSize: 12 }}>{plan.description}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
