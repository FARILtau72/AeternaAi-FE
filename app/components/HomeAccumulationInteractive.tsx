"use client";

import { useState } from "react";
import Link from "next/link";

interface StageInfo {
  id: string;
  timeLabel: string;
  kicker: string;
  title: string;
  tonsLabel: string;
  pct: number;
  riskTag: string;
  riskClass: string;
  summary: string;
}

const STAGES: StageInfo[] = [
  {
    id: "pagi",
    timeLabel: "09:00 Pagi",
    kicker: "Tahap 01: Beban Pagi (09:00 WIB)",
    title: "2.111 Ton Sampah Terkumpul (Ilustrasi 25%)",
    tonsLabel: "2.111 Ton",
    pct: 25,
    riskTag: "NORMAL",
    riskClass: "badge-success",
    summary:
      "Pada jam kerja awal, timbulan dari pasar tradisional dan permukiman padat mulai memenuhi TPS. Ketepatan jendela angkut pagi bersama 12.881 tenaga PJLP menjaga antrean tidak meluap ke badan jalan.",
  },
  {
    id: "siang",
    timeLabel: "15:00 Siang",
    kicker: "Tahap 02: Puncak Siang (15:00 WIB)",
    title: "4.645 Ton Sampah Terkumpul (Ilustrasi 55%)",
    tonsLabel: "4.645 Ton",
    pct: 55,
    riskTag: "WASPADA",
    riskClass: "badge-warning",
    summary:
      "Pengiriman 1.600–1.700 unit armada campuran (dump truck, compactor, arm roll) menuju fasilitas pengolahan & TPST Bantargebang bertemu kepadatan lalu lintas siang. Penurunan ritase cepat memicu defisit lokal.",
  },
  {
    id: "malam",
    timeLabel: "23:59 Akhir Hari",
    kicker: "Tahap 03: Akhir Hari (23:59 WIB)",
    title: "8.445,6 Ton Baseline Harian (Referensi DLH DKI)",
    tonsLabel: "8.445,6 Ton",
    pct: 95,
    riskTag: "KRITIS JIKA HUJAN",
    riskClass: "badge-critical",
    summary:
      "Saat hujan lebat atau event besar diprediksi terjadi keesokan hari, sistem memakai batas atas P90 dan menandai saran angkut lebih awal agar TPS dikosongkan sebelum lonjakan.",
  },
];

export default function HomeAccumulationInteractive() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = STAGES[selectedIdx];

  return (
    <section aria-labelledby="accumulation-heading" style={{ marginBottom: 28 }}>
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
          <h2
            id="accumulation-heading"
            style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}
          >
            Ilustrasi Siklus Beban Harian TPS Jakarta
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Gambaran skematis pengaruh jendela waktu angkut dan ritase terhadap akumulasi harian (basis referensi DLH DKI 8.445,6 Ton/hari | ±3.083.435 Ton/tahun).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih tahap waktu harian"
          style={{ display: "flex", flexWrap: "wrap", gap: 8 }}
        >
          {STAGES.map((stage, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`btn ${active ? "btn-primary" : ""}`}
                onClick={() => setSelectedIdx(idx)}
                style={{ padding: "8px 14px", fontSize: 12.5 }}
              >
                {stage.timeLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-4 items-stretch">
        {/* Panel Meter Ilustratif */}
        <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Indikator Akumulasi (Ilustrasi)
              </span>
              <span className={`badge ${current.riskClass}`}>{current.riskTag}</span>
            </div>

            <div style={{ fontSize: 32, fontWeight: 700, color: "var(--text-heading)", lineHeight: 1.15 }}>
              {current.tonsLabel}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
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
                  transition: "width 0.3s ease",
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
              <span>09:00 Awal (25%)</span>
              <span>15:00 Puncak (55%)</span>
              <span>23:59 Penuh (95%)</span>
            </div>
          </div>

          <div
            style={{
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              background: "var(--bg-input)",
              border: "1px solid var(--border-primary)",
              fontSize: 12,
              color: "var(--text-secondary)",
              lineHeight: 1.5,
            }}
          >
            {current.summary}
          </div>
        </div>

        {/* Kartu Penjelasan Operasional */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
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
                  border: active ? "1px solid var(--accent-green)" : "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-md)",
                  padding: "14px 16px",
                  cursor: "pointer",
                  transition: "border-color 0.2s ease, background 0.2s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: active ? "var(--accent-green)" : "var(--text-muted)" }}>
                    {stage.kicker}
                  </span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-heading)" }}>
                    {stage.tonsLabel}
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-heading)", marginTop: 4 }}>
                  {stage.title}
                </div>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "5px 0 0", lineHeight: 1.5 }}>
                  {stage.summary}
                </p>
              </button>
            );
          })}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
            <Link href="/dashboard?skenario=hujan_lebat" className="btn btn-primary">
              Simulasikan Antisipasi Hujan Lebat di Dasbor
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

