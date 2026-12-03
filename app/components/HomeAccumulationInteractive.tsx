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
    kicker: "09.00 WIB · Aktivitas Awal",
    title: "Beban Mulai Naik dari Pasar & Permukiman",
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
    kicker: "15.00 WIB · Jam Padat Lalu Lintas",
    title: "Armada Bertemu Kemacetan Menuju TPST",
    statusNote: "Beban Menengah (55%)",
    pct: 55,
    riskTag: "RAWAN ANTRE",
    riskClass: "badge-warning",
    summary:
      "Jika semua truk dikirim bersamaan di jam padat, antrean cepat terbentuk dan jumlah perjalanan (ritase) per truk menurun.",
  },
  {
    id: "malam",
    timeLabel: "Malam",
    kicker: "23.59 WIB · Antisipasi Besok",
    title: "Kosongkan Lebih Awal Sebelum Hujan atau Acara",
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
    <section aria-labelledby="accumulation-heading">
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <span className="page-kicker">Visualisasi Ritme Harian</span>
          <h2
            id="accumulation-heading"
            style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}
          >
            Kenapa Pembagian Jam Angkut Pagi, Siang, dan Malam Sangat Berpengaruh?
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Pilih waktu di sebelah kanan untuk melihat ilustrasi perubahan beban TPS sepanjang hari.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih waktu harian"
          className="grid grid-cols-3 gap-2 w-full sm:w-auto"
        >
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

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-4 items-stretch">
        {/* Panel Visual Meter */}
        <div className="card flex flex-col justify-between gap-4 h-full">
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Ilustrasi Kepadatan TPS
              </span>
              <span className={`badge ${current.riskClass}`}>{current.riskTag}</span>
            </div>

            <div style={{ fontSize: 24, fontWeight: 700, color: "var(--text-heading)", lineHeight: 1.2 }}>
              {current.statusNote}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>
              {current.kicker}
            </div>

            <div
              aria-hidden="true"
              style={{
                marginTop: 18,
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

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
              <span>Pagi (Ringan)</span>
              <span>Siang (Padat)</span>
              <span>Malam (Siaga H-1)</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div
              style={{
                padding: "12px 14px",
                borderRadius: "var(--radius-md)",
                background: "var(--bg-input)",
                border: "1px solid var(--border-primary)",
                fontSize: 13,
                color: "var(--text-secondary)",
                lineHeight: 1.55,
              }}
            >
              {current.summary}
            </div>
            <Link href="/dashboard?skenario=hujan_lebat" className="btn btn-primary w-full">
              Lihat Simulasi Antisipasi Hujan di Dasbor
            </Link>
          </div>
        </div>

        {/* 3 Kartu Tahap Waktu */}
        <div className="grid grid-cols-1 gap-3 h-full">
          {STAGES.map((stage, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                style={{
                  textAlign: "left",
                  width: "100%",
                  background: active ? "var(--bg-card-hover)" : "var(--bg-card)",
                  border: active ? "1.5px solid var(--accent-green)" : "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-lg)",
                  padding: "15px 18px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  transition: "border-color 0.18s ease, background-color 0.18s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: active ? "var(--accent-green)" : "var(--text-muted)" }}>
                    {stage.kicker}
                  </span>
                  <span className={`badge ${stage.riskClass}`}>{stage.riskTag}</span>
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--text-heading)", marginTop: 4 }}>
                  {stage.title}
                </div>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "5px 0 0", lineHeight: 1.5 }}>
                  {stage.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
