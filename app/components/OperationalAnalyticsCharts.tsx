"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";
import type { PlanRowItem } from "@/app/lib/types";

interface OperationalAnalyticsChartsProps {
  rows: PlanRowItem[];
  fleetCapacityGlobal: number;
  selectedCity: string;
  onSelectCity: (city: string) => void;
}

interface DailyAgg {
  tanggal: string;
  label: string;
  p10: number;
  p50: number;
  p90: number;
  trukDibutuhkan: number;
  trukTersedia: number;
  hujanRata: number;
}

interface CityAgg {
  kota: string;
  shortName: string;
  kebutuhanTruk: number;
  armadaTersedia: number;
  selisih: number;
  totalP50: number;
  kritisCount: number;
}

const SHORT_CITY: Record<string, string> = {
  "Jakarta Timur": "Jak. Timur",
  "Jakarta Barat": "Jak. Barat",
  "Jakarta Selatan": "Jak. Selatan",
  "Jakarta Utara": "Jak. Utara",
  "Jakarta Pusat": "Jak. Pusat",
  "Kepulauan Seribu": "Kep. Seribu",
};

interface TooltipPayloadEntry {
  name?: string;
  value?: number;
  color?: string;
}

function CustomChartTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-light)",
        borderRadius: "var(--radius-md)",
        padding: "10px 12px",
        fontSize: 12,
        boxShadow: "var(--shadow-elevated)",
      }}
    >
      <div style={{ fontWeight: 700, color: "var(--text-heading)", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {payload.map((entry, idx) => (
          <div
            key={idx}
            className="tabular-nums"
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}
          >
            <span style={{ color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: entry.color || "var(--accent-green)" }} />
              {entry.name}
            </span>
            <strong style={{ color: "var(--text-heading)" }}>
              {Number(entry.value ?? 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })} {unit}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OperationalAnalyticsCharts({
  rows,
  fleetCapacityGlobal,
  selectedCity,
  onSelectCity,
}: OperationalAnalyticsChartsProps) {
  const [trendMode, setTrendMode] = useState<"armada" | "volume">("armada");

  const dailySeries: DailyAgg[] = useMemo(() => {
    const map = new Map<string, {
      tanggal: string;
      hari: string;
      p10: number;
      p50: number;
      p90: number;
      trukDibutuhkan: number;
      trukTersedia: number;
      rainSum: number;
      count: number;
    }>();

    for (const r of rows) {
      const prev = map.get(r.tanggal) || {
        tanggal: r.tanggal,
        hari: r.hari,
        p10: 0,
        p50: 0,
        p90: 0,
        trukDibutuhkan: 0,
        trukTersedia: 0,
        rainSum: 0,
        count: 0,
      };
      prev.p10 += Number(r.prediksi_p10_ton || 0);
      prev.p50 += Number(r.prediksi_p50_ton || 0);
      prev.p90 += Number(r.prediksi_p90_ton || 0);
      prev.trukDibutuhkan += Number(r.kebutuhan_truk || 0);
      prev.trukTersedia += Number(r.armada_tersedia || 0);
      prev.rainSum += Number(r.curah_hujan_mm || 0);
      prev.count += 1;
      map.set(r.tanggal, prev);
    }

    return Array.from(map.values())
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
      .map((item) => ({
        tanggal: item.tanggal,
        label: `${item.hari.slice(0, 3)} ${item.tanggal.slice(8, 10)}/${item.tanggal.slice(5, 7)}`,
        p10: Number(item.p10.toFixed(1)),
        p50: Number(item.p50.toFixed(1)),
        p90: Number(item.p90.toFixed(1)),
        trukDibutuhkan: item.trukDibutuhkan,
        trukTersedia: item.trukTersedia,
        hujanRata: Number((item.rainSum / Math.max(1, item.count)).toFixed(1)),
      }));
  }, [rows]);

  const citySummary: CityAgg[] = useMemo(() => {
    const map = new Map<string, CityAgg>();
    for (const r of rows) {
      const prev = map.get(r.kota) || {
        kota: r.kota,
        shortName: SHORT_CITY[r.kota] || r.kota,
        kebutuhanTruk: 0,
        armadaTersedia: 0,
        selisih: 0,
        totalP50: 0,
        kritisCount: 0,
      };
      prev.kebutuhanTruk += Number(r.kebutuhan_truk || 0);
      prev.armadaTersedia += Number(r.armada_tersedia || 0);
      prev.selisih += Number(r.selisih_truk || 0);
      prev.totalP50 += Number(r.prediksi_p50_ton || 0);
      if (r.level_risiko === "KRITIS") prev.kritisCount += 1;
      map.set(r.kota, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.kebutuhanTruk - a.kebutuhanTruk);
  }, [rows]);

  if (rows.length === 0) {
    return null;
  }

  const capacityRef =
    dailySeries.length > 0 ? dailySeries[0].trukTersedia || fleetCapacityGlobal : fleetCapacityGlobal;

  return (
    <section aria-label="Grafik tren harian dan distribusi 6 wilayah" className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
      {/* Panel Kiri: Tren Harian Kebutuhan Truk vs Armada / Rentang P10-P90 */}
      <div className="card flex flex-col justify-between gap-3 h-full">
        <div className="card-header" style={{ marginBottom: 4 }}>
          <div>
            <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <TrendingUp size={16} style={{ color: "var(--accent-green)" }} />
              {trendMode === "armada"
                ? "Kapan Kebutuhan Truk Melampaui Armada Harian?"
                : "Rentang Prediksi Volume Harian (P10 / P50 / P90)"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "3px 0 0" }}>
              {trendMode === "armada"
                ? `Garis putus merah menandai batas kapasitas armada harian (${capacityRef.toLocaleString("id-ID")} unit).`
                : "Pita atas P90 dipakai untuk menghitung kebutuhan armada di kecamatan berisiko."}
            </p>
          </div>

          <div role="tablist" aria-label="Pilih metrik grafik harian" style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              role="tab"
              aria-selected={trendMode === "armada"}
              onClick={() => setTrendMode("armada")}
              className={`btn btn-sm ${trendMode === "armada" ? "btn-primary" : ""}`}
            >
              Armada
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={trendMode === "volume"}
              onClick={() => setTrendMode("volume")}
              className={`btn btn-sm ${trendMode === "volume" ? "btn-primary" : ""}`}
            >
              Tonase P10–P90
            </button>
          </div>
        </div>

        <div style={{ width: "100%", height: 245 }}>
          <ResponsiveContainer width="100%" height="100%">
            {trendMode === "armada" ? (
              <ComposedChart data={dailySeries} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} width={52} />
                <Tooltip content={<CustomChartTooltip unit="truk" />} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <ReferenceLine
                  y={capacityRef}
                  stroke="#ef4444"
                  strokeDasharray="5 4"
                  strokeWidth={2}
                />
                <Bar
                  dataKey="trukDibutuhkan"
                  name="Kebutuhan Truk"
                  fill="#2dd4a8"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={38}
                />
                <Line
                  type="monotone"
                  dataKey="trukTersedia"
                  name="Armada Tersedia"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            ) : (
              <ComposedChart data={dailySeries} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} width={58} />
                <Tooltip content={<CustomChartTooltip unit="ton" />} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} />
                <Area
                  type="monotone"
                  dataKey="p90"
                  name="Batas Atas P90"
                  stroke="#f59e0b"
                  fill="rgba(245, 158, 11, 0.16)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="p50"
                  name="Median P50"
                  stroke="#2dd4a8"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="p10"
                  name="Batas Bawah P10"
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  strokeWidth={1.8}
                  dot={false}
                />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Panel Kanan: Distribusi Kebutuhan vs Armada per 6 Wilayah Administrasi */}
      <div className="card flex flex-col justify-between gap-3 h-full">
        <div className="card-header" style={{ marginBottom: 4 }}>
          <div>
            <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BarChart3 size={16} style={{ color: "var(--accent-blue)" }} />
              Beban Truk-Hari per Wilayah Administrasi
            </h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "3px 0 0" }}>
              Klik tombol wilayah di bawah untuk menyaring tabel jadwal operasional secara instan.
            </p>
          </div>
          {selectedCity !== "SEMUA" && (
            <button type="button" className="btn btn-sm" onClick={() => onSelectCity("SEMUA")}>
              Semua Wilayah
            </button>
          )}
        </div>

        <div style={{ width: "100%", height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={citySummary} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="shortName" axisLine={false} tickLine={false} width={86} />
              <Tooltip content={<CustomChartTooltip unit="truk-hr" />} />
              <Legend wrapperStyle={{ fontSize: 11.5 }} />
              <Bar dataKey="kebutuhanTruk" name="Kebutuhan" fill="#38bdf8" radius={[0, 4, 4, 0]} barSize={10} />
              <Bar dataKey="armadaTersedia" name="Tersedia" fill="#2dd4a8" radius={[0, 4, 4, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingTop: 6, borderTop: "1px solid var(--border-primary)" }}>
          <button
            type="button"
            onClick={() => onSelectCity("SEMUA")}
            className={`btn btn-sm ${selectedCity === "SEMUA" ? "btn-primary" : ""}`}
            style={{ minHeight: 34, padding: "4px 10px", fontSize: 11.5 }}
          >
            Semua ({citySummary.length})
          </button>
          {citySummary.map((c) => {
            const active = selectedCity === c.kota;
            const deficit = c.selisih < 0;
            return (
              <button
                key={c.kota}
                type="button"
                onClick={() => onSelectCity(active ? "SEMUA" : c.kota)}
                className={`btn btn-sm ${active ? "btn-primary" : ""}`}
                style={{ minHeight: 34, padding: "4px 10px", fontSize: 11.5 }}
              >
                <span>{c.shortName}</span>
                <span
                  className="tabular-nums"
                  style={{
                    fontWeight: 700,
                    color: active ? "var(--btn-primary-fg)" : deficit ? "var(--accent-coral)" : "var(--accent-green)",
                  }}
                >
                  {deficit ? c.selisih : `+${c.selisih}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
