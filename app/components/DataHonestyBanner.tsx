"use client";

import { Info, ShieldAlert } from "lucide-react";

export function DataHonestyBanner() {
  return (
    <div
      role="status"
      style={{
        background: "var(--banner-warn-bg)",
        border: "1px solid var(--banner-warn-border)",
        borderRadius: "var(--radius-md)",
        padding: "12px 16px",
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        fontSize: 12.5,
        lineHeight: 1.55,
      }}
    >
      <ShieldAlert size={17} style={{ color: "var(--accent-orange)", flexShrink: 0, marginTop: 2 }} />
      <div>
        <strong style={{ color: "var(--banner-warn-title)" }}>
          Basis angka bersumber dari data DLH DKI Jakarta (dlhjakarta): ±8.445,6 T/hari · 1.600–1.700 truk · 12.881 PJLP.
        </strong>{" "}
        <span style={{ color: "var(--banner-warn-text)" }}>
          Distribusi 6 wilayah, armada, dan SDM berasal dari data DLH DKI Jakarta, sedangkan profil harian 44 kecamatan (2024–2025) adalah simulasi terkalibrasi dari basis DLH tersebut (bukan log harian jembatan timbang per kecamatan).
          Kapasitas efektif truk, ritase, dan parameter keramaian dapat diubah langsung oleh operator.
        </span>
      </div>
    </div>
  );
}

export function DataHonestyFooter() {
  return (
    <footer
      style={{
        marginTop: 12,
        padding: "16px 4px 4px",
        borderTop: "1px solid var(--border-primary)",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        fontSize: 12,
        color: "var(--text-muted)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Info size={14} style={{ color: "var(--accent-green)", flexShrink: 0 }} />
        <span>
          <strong style={{ color: "var(--text-primary)" }}>Aeterna AI</strong>: Basis angka utama dari data DLH DKI Jakarta (dlhjakarta); deret harian 44 kecamatan berupa simulasi terkalibrasi.
        </span>
      </div>
      <span>
        Evaluasi model pada data simulasi terkalibrasi DLH · Siap pilot kalibrasi log timbangan harian nyata.
      </span>
    </footer>
  );
}
