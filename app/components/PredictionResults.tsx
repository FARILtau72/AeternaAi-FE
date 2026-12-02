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
      }}
    >
      <div style={{ color: "var(--text-secondary)", marginBottom: 4 }}>{label}</div>
      <div style={{ color: "var(--text-heading)", fontWeight: 600 }}>{payload[0].value} ton</div>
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
      style={{
        marginTop: 24,
        textAlign: "center",
        padding: "48px 20px",
        background: "var(--bg-card)",
        borderRadius: "var(--radius-lg)",
        border: "1px dashed var(--border-primary)",
      }}
    >
      <Activity size={44} style={{ color: "var(--text-muted)", margin: "0 auto 14px" }} />
      <h3 style={{ fontSize: 17, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
        Belum Ada Data Simulasi Kecamatan
      </h3>
      <p style={{ color: "var(--text-secondary)", fontSize: 13.5 }}>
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
    <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr_1fr] gap-4 mt-6">
      {/* Komposisi Fraksi Sampah */}
      <div className="card animate-fade-in-delay-1">
        <div className="card-header">
          <span className="card-title">Estimasi Komposisi Sampah (Asumsi Baku)</span>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-heading)",
              background: "var(--bg-input)",
              padding: "4px 8px",
              borderRadius: "var(--radius-sm)",
            }}
          >
            TOTAL: {totalVolume.toFixed(2)} TON
          </div>
        </div>
        <div style={{ width: "100%", height: 200 }}>
          {wasteBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wasteBreakdown} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#5a6f85" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#5a6f85" }} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {wasteBreakdown.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
              Data komposisi belum tersedia
            </div>
          )}
        </div>
      </div>

      {/* Status Risiko & Keyakinan Simulasi */}
      <div className="card animate-fade-in-delay-2">
        <div className="card-header">
          <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            Status Risiko &amp; Skor Simulasi
            <Activity size={16} style={{ color: riskColor }} />
          </span>
        </div>
        <div style={{ position: "relative", width: "100%", height: 160, display: "flex", justifyContent: "center" }}>
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={riskDonutData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={68}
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
            <div className="label" style={{ fontSize: 15, color: riskColor }}>{riskStatusText}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{confidencePct}% (simulasi)</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          <div
            style={{
              background: isWarning
                ? "var(--accent-orange-dim)"
                : isCritical
                ? "var(--accent-red-dim)"
                : "rgba(45,212,168,0.1)",
              border: isWarning
                ? "1px solid rgba(245,158,11,0.2)"
                : isCritical
                ? "1px solid rgba(239,68,68,0.2)"
                : "1px solid rgba(45,212,168,0.2)",
              borderRadius: "var(--radius-md)",
              padding: "8px 12px",
              fontSize: 12,
              color: riskColor,
            }}
          >
            {predictionData?.message || `Status Risiko: ${riskStatusText}`}
          </div>
        </div>
      </div>

      {/* Logistik & Armada */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="card animate-fade-in-delay-3" style={{ padding: "16px 20px" }}>
          <div className="card-title" style={{ marginBottom: 12 }}>Kru &amp; Durasi Operasi</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  ESTIMASI KRU LAPANGAN
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: "var(--text-heading)" }}>
                  {isLoading ? "-" : `${staffCount} org`}
                </div>
              </div>
              <Users size={20} style={{ color: "var(--accent-green)" }} />
            </div>
            <div style={{ height: 1, background: "var(--border-primary)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  ESTIMASI DURASI ANGKUT
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: "var(--text-heading)" }}>
                  {isLoading ? "-" : manHours}{" "}
                  <span style={{ fontSize: 14, fontWeight: 400, color: "var(--text-secondary)" }}>jam</span>
                </div>
              </div>
              <Clock size={20} style={{ color: "var(--accent-blue)" }} />
            </div>
          </div>
        </div>

        <div className="card animate-fade-in-delay-4" style={{ padding: "16px 20px", flex: 1 }}>
          <div className="card-title" style={{ marginBottom: 12 }}>Rekomendasi Armada (Endpoint Legacy)</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Truck size={15} style={{ color: "var(--text-muted)" }} />
              <div>
                <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{recommendedTrucks} Truk-Hari</div>
                <div style={{ color: "var(--text-muted)", fontSize: 11 }}>
                  Untuk {totalVolume.toFixed(1)} ton (basis armada campuran 6T × 1 rit; pakai tab Rencana Operasional untuk simulasi P90)
                </div>
              </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-coral)" }}>Siap Kirim</span>
          </div>
        </div>
      </div>
    </div>
  );
}
