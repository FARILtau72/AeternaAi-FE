"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, CloudRain, Clock, MessageSquare, Truck } from "lucide-react";

type CompareMode = "tanpa" | "dengan";

export default function HomeBeforeAfterVisual() {
  const [mode, setMode] = useState<CompareMode>("dengan");

  const isWithAi = mode === "dengan";

  return (
    <div className="card flex flex-col justify-between gap-4 h-full">
      {/* Switcher Visual Tanpa vs Dengan Aeterna AI */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Simulasi Visual Dampak di Lapangan
          </span>
          <h2 className="card-title" style={{ marginTop: 2 }}>
            {isWithAi ? "Dengan Aeterna AI: Jadwal Antisipatif" : "Cara Lama: Jadwal Statis & Reaktif"}
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Bandingkan operasional sebelum dan sesudah Aeterna AI"
          style={{
            display: "inline-grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            padding: 4,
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
              padding: "6px 12px",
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
              padding: "6px 12px",
              borderRadius: "var(--radius-sm)",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
              background: isWithAi ? "var(--accent-green)" : "transparent",
              color: isWithAi ? "var(--btn-primary-fg)" : "var(--text-secondary)",
            }}
          >
            Pakai Aeterna AI
          </button>
        </div>
      </div>

      {/* Ilustrasi Alur Visual (SVG + Blok Operasional) */}
      <div
        style={{
          background: "var(--surface-subtle)",
          border: `1px solid ${isWithAi ? "var(--accent-green)" : "var(--banner-danger-border)"}`,
          borderRadius: "var(--radius-md)",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {/* Baris Kondisi Pemicu */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "10px 12px",
            borderRadius: "var(--radius-sm)",
            background: "var(--bg-card)",
            border: "1px solid var(--border-primary)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "var(--radius-sm)",
                background: "var(--accent-blue-dim)",
                color: "var(--accent-blue)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CloudRain size={18} />
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-heading)" }}>
                Situasi: Besok Hujan Deras &amp; Acara Ramai
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                Sampah basah lebih berat dan volume melonjak mendadak.
              </div>
            </div>
          </div>
          <span className={`badge ${isWithAi ? "badge-success" : "badge-critical"}`}>
            {isWithAi ? "Terdeteksi H-1" : "Baru Sadar Hari-H"}
          </span>
        </div>

        {/* Visualisasi Beban TPS & Antrean Truk */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--radius-sm)",
              padding: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--text-secondary)" }}>
                Kondisi TPS Wilayah
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: isWithAi ? "var(--accent-green)" : "var(--accent-coral)" }}>
                {isWithAi ? "Terkendali" : "Meluap"}
              </span>
            </div>
            {/* Bar Visual Beban TPS */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 54, paddingTop: 6 }}>
              {(isWithAi ? [38, 52, 60, 48, 55, 42] : [55, 72, 98, 95, 88, 92]).map((h, i) => (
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
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--text-muted)", marginTop: 6 }}>
              <span>Pagi</span>
              <span>Siang</span>
              <span>Malam</span>
            </div>
          </div>

          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--radius-sm)",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--text-secondary)" }}>
                Pola Kedatangan Truk
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: isWithAi ? "var(--accent-green)" : "var(--accent-coral)" }}>
                {isWithAi ? "Terbagi 3 Shift" : "Menumpuk"}
              </span>
            </div>

            {isWithAi ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {[
                  { shift: "Pagi", note: "Area pasar & padat", color: "var(--accent-green)" },
                  { shift: "Siang", note: "Area reguler", color: "var(--accent-blue)" },
                  { shift: "Malam", note: "Kosongkan H-1", color: "var(--accent-orange)" },
                ].map((row) => (
                  <div key={row.shift} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11.5 }}>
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
                  <span style={{ fontSize: 11, fontWeight: 700 }}>Antre serentak</span>
                </div>
                <p style={{ fontSize: 11.5, color: "var(--text-secondary)", margin: 0, lineHeight: 1.45 }}>
                  Truk menumpuk di jam yang sama, area lain kekurangan armada, dan kru harus lembur mendadak.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Ringkasan Hasil Nyata */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: "var(--radius-sm)",
            background: isWithAi ? "var(--accent-green-dim)" : "var(--banner-danger-bg)",
            border: `1px solid ${isWithAi ? "var(--accent-green)" : "var(--banner-danger-border)"}`,
            fontSize: 12.5,
            color: isWithAi ? "var(--text-heading)" : "var(--banner-danger-text)",
          }}
        >
          {isWithAi ? (
            <CheckCircle2 size={17} style={{ color: "var(--accent-green)", flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={17} style={{ color: "var(--accent-coral)", flexShrink: 0 }} />
          )}
          <span>
            {isWithAi
              ? "Koordinator menerima jadwal truk, saran relokasi, dan pesan WhatsApp siap kirim sebelum lonjakan terjadi."
              : "Pengelola baru bereaksi setelah sampah menumpuk, antrean truk panjang, dan biaya operasional membengkak."}
          </span>
        </div>
      </div>

      {/* Indikator Kesiapan Cepat (Non-teknis) */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-secondary)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <MessageSquare size={14} style={{ color: "var(--accent-green)" }} />
          Siap kirim ke WhatsApp &amp; ekspor Excel/CSV
        </span>
        <span style={{ color: "var(--text-muted)" }}>Berbasis data profil 44 kecamatan DKI</span>
      </div>
    </div>
  );
}
