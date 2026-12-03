"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Activity, Users, Clock, Truck } from "lucide-react";
import type { PredictApiResponse } from "@/app/lib/types";

function CustomBarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-light)",
        borderRadius: "var(--radius-md)",
        padding: "10px 14px",
        fontSize: 12,
        boxShadow: "var(--shadow-elevated)",
      }}
    >
      <div style={{ color: "var(--text-secondary)", marginBottom: 4 }}>{label}</div>
      <div className="tabular-nums" style={{ color: "var(--text-heading)", fontWeight: 700 }}>
        {payload[0].value} ton
      </div>
    </div>
  );
}

interface PredictionResultsProps {
  wasteBreakdown: { name: string; value: number; color: string }[];
  riskDonutData: { name: string; value: number; color: string }[];
  riskStatusText: string;
  predictionData: PredictApiResponse | null;
  totalVolume: number;
  staffCount: number;
  manHours: number;
  recommendedTrucks: number;
  isLoading: boolean;
}

function EmptyState() {
  return (
    <div
      className="card"
      style={{
        textAlign: "center",
        padding: "44px 20px",
        borderStyle: "dashed",
      }}
    >
      <Activity size={40} style={{ color: "var(--text-muted)", margin: "0 auto 12px" }} />
      <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
        Belum Ada Data Simulasi Kecamatan
      </h3>
      <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: 0 }}>
        Atur parameter di atas lalu klik &quot;Jalankan Prediksi AI&quot; untuk melihat estimasi komposisi &amp; logistik pada data simulasi.
      </p>
    </div>
  );
}

export default function PredictionResults({
  wasteBreakdown,
  riskDonutData,
  riskStatusText,
  predictionData,
  totalVolume,
  staffCount,
  manHours,
  recommendedTrucks,
  isLoading,
}: PredictionResultsProps) {
  if (!predictionData) return <EmptyState />;

  const isWarning = riskStatusText === "WARNING" || riskStatusText === "WASPADA";
  const isCritical = riskStatusText === "HIGH" || riskStatusText === "CRITICAL" || riskStatusText === "KRITIS";
  const riskColor = isWarning ? "var(--accent-orange)" : isCritical ? "var(--accent-coral)" : "var(--accent-green)";
  const confidencePct = Math.round((predictionData?.confidence_score ?? 0.9) * 100);

  return (
    <section aria-label="Hasil estimasi komposisi dan logistik" className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr_1fr] gap-4 items-stretch">
      {/* Komposisi Fraksi Sampah */}
      <div className="card flex flex-col justify-between h-full">
        <div className="card-header">
          <h3 className="card-title">Komposisi Sampah (Asumsi Baku)</h3>
          <span className="badge badge-neutral tabular-nums">TOTAL: {totalVolume.toFixed(1)} TON</span>
        </div>
        <div style={{ width: "100%", height: 220 }}>
          {wasteBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wasteBreakdown} barSize={36} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} width={44} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "var(--table-row-hover)" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {wasteBreakdown.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: 13 }}>
              Data komposisi belum tersedia
            </div>
          )}
        </div>
      </div>

      {/* Status Risiko & Keyakinan Simulasi */}
      <div className="card flex flex-col justify-between h-full">
        <div className="card-header">
          <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            Status Risiko &amp; Skor
            <Activity size={16} style={{ color: riskColor }} />
          </h3>
        </div>
        <div style={{ position: "relative", width: "100%", height: 170, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <ResponsiveContainer width={170} height={170}>
            <PieChart>
              <Pie
                data={riskDonutData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={70}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
                stroke="none"
              >
                {riskDonutData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center">
            <div className="label" style={{ color: riskColor }}>{riskStatusText}</div>
            <div className="tabular-nums" style={{ fontSize: 11, color: "var(--text-muted)" }}>{confidencePct}% (simulasi)</div>
          </div>
        </div>
        <div
          style={{
            background: isWarning
              ? "var(--banner-warn-bg)"
              : isCritical
              ? "var(--banner-danger-bg)"
              : "var(--accent-green-dim)",
            border: `1px solid ${
              isWarning
                ? "var(--banner-warn-border)"
                : isCritical
                ? "var(--banner-danger-border)"
                : "var(--border-light)"
            }`,
            borderRadius: "var(--radius-md)",
            padding: "9px 12px",
            fontSize: 12,
            color: riskColor,
            lineHeight: 1.45,
          }}
        >
          {predictionData?.message || `Status Risiko: ${riskStatusText}`}
        </div>
      </div>

      {/* Logistik & Armada (2 Kartu Sejajar Penuh) */}
      <div className="flex flex-col gap-4 h-full">
        <div className="card flex-1 flex flex-col justify-between">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Kru &amp; Durasi Operasi</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div className="form-label" style={{ marginBottom: 2 }}>Estimasi Kru Lapangan</div>
                <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: "var(--text-heading)" }}>
                  {isLoading ? "-" : `${staffCount} org`}
                </div>
              </div>
              <Users size={20} style={{ color: "var(--accent-green)" }} />
            </div>
            <div style={{ height: 1, background: "var(--border-primary)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div className="form-label" style={{ marginBottom: 2 }}>Estimasi Durasi Angkut</div>
                <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: "var(--text-heading)" }}>
                  {isLoading ? "-" : manHours}{" "}
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text-secondary)" }}>jam</span>
                </div>
              </div>
              <Clock size={20} style={{ color: "var(--accent-blue)" }} />
            </div>
          </div>
        </div>

        <div className="card flex flex-col justify-between">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <h3 className="card-title">Rekomendasi Armada</h3>
            <span className="badge badge-info">Basis 6T × 1 Rit</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 12.5 }}>
            <Truck size={18} style={{ color: "var(--accent-green)", flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="tabular-nums" style={{ fontWeight: 700, color: "var(--text-heading)", fontSize: 15 }}>
                {recommendedTrucks} Truk-Hari
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: 11.5, marginTop: 2, lineHeight: 1.45 }}>
                Untuk {totalVolume.toFixed(1)} ton (pakai tab Rencana Operasional untuk batas atas P90 &amp; relokasi).
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
