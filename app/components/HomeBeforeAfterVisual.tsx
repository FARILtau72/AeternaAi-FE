"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, CloudRain, Clock, Truck } from "lucide-react";

type CompareMode = "tanpa" | "dengan";

export default function HomeBeforeAfterVisual() {
  const [mode, setMode] = useState<CompareMode>("dengan");
  const isWithAi = mode === "dengan";

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-lg)",
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      {/* Header + Segmented Switcher */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Pratinjau Dampak Lapangan
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-heading)", marginTop: 2 }}>
            {isWithAi ? "Dengan Aeterna AI" : "Cara Lama (Jadwal Statis)"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Bandingkan operasional sebelum dan sesudah Aeterna AI"
          style={{
            display: "inline-grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            padding: 3,
            borderRadius: "var(--radius-md)",
            background: "var(--bg-input)",
            border: "1px solid var(--border-primary)",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isWithAi}
            onClick={() => setMode("tanpa")}
            style={{
              minHeight: 36,
              padding: "5px 12px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
              background: !isWithAi ? "var(--accent-red-dim)" : "transparent",
              color: !isWithAi ? "var(--accent-coral)" : "var(--text-secondary)",
            }}
          >
            Tanpa AI
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isWithAi}
            onClick={() => setMode("dengan")}
            style={{
              minHeight: 36,
              padding: "5px 12px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
              background: isWithAi ? "var(--accent-green)" : "transparent",
              color: isWithAi ? "var(--btn-primary-fg)" : "var(--text-secondary)",
            }}
          >
            Aeterna AI
          </button>
        </div>
      </div>

      {/* Kondisi Pemicu */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingBottom: 12,
          borderBottom: "1px solid var(--border-primary)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CloudRain size={18} style={{ color: "var(--accent-blue)", flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>
              Situasi: Besok Hujan Deras &amp; Acara Ramai
            </div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Sampah basah lebih berat dan volume melonjak mendadak.
            </div>
          </div>
        </div>
        <span className={`badge ${isWithAi ? "badge-success" : "badge-critical"}`}>
          {isWithAi ? "Terdeteksi H-1" : "Baru Sadar Hari-H"}
        </span>
      </div>

      {/* Visualisasi Batang TPS + Pola Kedatangan Truk (Tanpa Sub-Card Berat) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>Beban TPS Sepanjang Hari</span>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: isWithAi ? "var(--accent-green)" : "var(--accent-coral)" }}>
              {isWithAi ? "Terkendali" : "Meluap"}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 64, paddingTop: 6 }}>
            {(isWithAi ? [36, 50, 58, 46, 54, 40] : [54, 72, 98, 95, 88, 92]).map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  borderRadius: "4px 4px 2px 2px",
                  background: isWithAi
                    ? i === 2
                      ? "var(--accent-blue)"
                      : "var(--accent-green)"
                    : h >= 85
                    ? "var(--accent-coral)"
                    : "var(--accent-orange)",
                  transition: "height 0.25s ease, background-color 0.25s ease",
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>
            <span>Pagi</span>
            <span>Siang</span>
            <span>Malam</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>Pola Kedatangan Truk</span>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: isWithAi ? "var(--accent-green)" : "var(--accent-coral)" }}>
              {isWithAi ? "Terbagi 3 Shift" : "Menumpuk"}
            </span>
          </div>

          {isWithAi ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {[
                { shift: "Pagi", note: "Pasar & area padat", color: "var(--accent-green)" },
                { shift: "Siang", note: "Rute reguler", color: "var(--accent-blue)" },
                { shift: "Malam", note: "Angkut awal H-1", color: "var(--accent-orange)" },
              ].map((row) => (
                <div key={row.shift} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 700, color: row.color }}>
                    <Clock size={12} /> {row.shift}
                  </span>
                  <span style={{ color: "var(--text-secondary)" }}>{row.note}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", color: "var(--accent-coral)" }}>
                <Truck size={16} />
                <Truck size={16} />
                <Truck size={16} />
                <Truck size={16} />
                <span style={{ fontSize: 11.5, fontWeight: 700 }}>Antre serentak</span>
              </div>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
                Truk tiba bersamaan di jam padat, area lain kekurangan armada, dan kru harus lembur mendadak.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Kesimpulan Bawah */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
          paddingTop: 12,
          borderTop: "1px solid var(--border-primary)",
          fontSize: 12.5,
          lineHeight: 1.5,
          color: isWithAi ? "var(--text-primary)" : "var(--accent-coral)",
        }}
      >
        {isWithAi ? (
          <CheckCircle2 size={16} style={{ color: "var(--accent-green)", flexShrink: 0, marginTop: 2 }} />
        ) : (
          <AlertTriangle size={16} style={{ color: "var(--accent-coral)", flexShrink: 0, marginTop: 2 }} />
        )}
        <span>
          {isWithAi
            ? "Koordinator menerima rencana jumlah truk, saran relokasi, dan pesan WhatsApp siap kirim sebelum lonjakan terjadi."
            : "Pengelola baru bereaksi setelah sampah menumpuk, antrean panjang, dan biaya operasional membengkak."}
        </span>
      </div>
    </div>
  );
}
