"use client";

import { useState } from "react";
import Link from "next/link";

interface StageInfo {
  id: string;
  timeLabel: string;
  kicker: string;
  title: string;
  statusNote: string;
  pct: number;
  riskTag: string;
  riskClass: string;
  summary: string;
}

const STAGES: StageInfo[] = [
  {
    id: "pagi",
    timeLabel: "Pagi",
    kicker: "09.00 WIB",
    title: "Beban mulai naik dari pasar dan permukiman",
    statusNote: "Tahap Awal (25%)",
    pct: 25,
    riskTag: "TERKENDALI",
    riskClass: "badge-success",
    summary:
      "Sampah pasar dan rumah tangga mulai masuk ke TPS. Pengangkutan pagi yang terjadwal mencegah tumpukan meluber ke pinggir jalan.",
  },
  {
    id: "siang",
    timeLabel: "Siang",
    kicker: "15.00 WIB",
    title: "Armada bertemu kepadatan lalu lintas menuju TPST",
    statusNote: "Beban Menengah (55%)",
    pct: 55,
    riskTag: "RAWAN ANTRE",
    riskClass: "badge-warning",
    summary:
      "Jika semua truk dikirim bersamaan di jam padat, antrean cepat terbentuk dan jumlah perjalanan (ritase) harian per truk menurun.",
  },
  {
    id: "malam",
    timeLabel: "Malam",
    kicker: "23.59 WIB",
    title: "Kosongkan lebih awal sebelum hujan atau acara besok",
    statusNote: "Puncak Harian (95%)",
    pct: 95,
    riskTag: "SIAGA H-1",
    riskClass: "badge-critical",
    summary:
      "Saat besok diprediksi hujan deras atau ada acara besar, Aeterna AI menyarankan pengosongan TPS sejak malam hari agar besok tidak kewalahan.",
  },
];

export default function HomeAccumulationInteractive() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = STAGES[selectedIdx];

  return (
    <section aria-labelledby="accumulation-heading" style={{ paddingTop: 32, borderTop: "1px solid var(--border-primary)" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div style={{ maxWidth: 640 }}>
          <span className="page-kicker">Visualisasi Ritme Harian</span>
          <h2
            id="accumulation-heading"
            style={{ fontSize: "clamp(20px, 2.4vw, 24px)", fontWeight: 700, color: "var(--text-heading)", margin: 0, letterSpacing: "-0.015em" }}
          >
            Mengapa pembagian jam angkut Pagi, Siang, dan Malam sangat berpengaruh?
          </h2>
        </div>

        <div role="tablist" aria-label="Pilih waktu harian" style={{ display: "flex", gap: 8 }}>
          {STAGES.map((stage, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`btn btn-sm ${active ? "btn-primary" : ""}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {stage.timeLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-8 items-start">
        {/* Kiri: Meter Visual Beban Terbuka Tanpa Card Berat */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Ilustrasi Kepadatan TPS ({current.kicker})
            </span>
            <span className={`badge ${current.riskClass}`}>{current.riskTag}</span>
          </div>

          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--text-heading)", lineHeight: 1.15 }}>
            {current.statusNote}
          </div>

          <div>
            <div
              aria-hidden="true"
              style={{
                height: 14,
                background: "var(--bg-input)",
                borderRadius: "var(--radius-full)",
                border: "1px solid var(--border-primary)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${current.pct}%`,
                  height: "100%",
                  background:
                    current.pct >= 90
                      ? "var(--accent-coral)"
                      : current.pct >= 50
                      ? "var(--accent-orange)"
                      : "var(--accent-green)",
                  transition: "width 0.25s ease",
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--text-muted)", marginTop: 6 }}>
              <span>Pagi (Ringan)</span>
              <span>Siang (Padat)</span>
              <span>Malam (Siaga H-1)</span>
            </div>
          </div>

          <p style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
            {current.summary}
          </p>

          <div>
            <Link href="/dashboard?skenario=hujan_lebat" className="btn btn-primary btn-sm">
              Uji Skenario Hujan Lebat di Dasbor
            </Link>
          </div>
        </div>

        {/* Kanan: 3 Baris Editorial Interaktif (Tanpa Kotak Kartu) */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {STAGES.map((stage, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedIdx(idx)}
                style={{
                  textAlign: "left",
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  borderLeft: active ? "2.5px solid var(--accent-green)" : "2px solid var(--border-primary)",
                  borderBottom: "1px solid var(--border-primary)",
                  padding: "16px 0 16px 18px",
                  cursor: "pointer",
                  transition: "border-color 0.16s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: active ? "var(--accent-green)" : "var(--text-muted)" }}>
                    {stage.timeLabel} · {stage.kicker}
                  </span>
                  <span className={`badge ${stage.riskClass}`}>{stage.riskTag}</span>
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: active ? "var(--text-heading)" : "var(--text-secondary)",
                    marginTop: 5,
                    lineHeight: 1.4,
                  }}
                >
                  {stage.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
