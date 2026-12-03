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
          Basis referensi DLH DKI Jakarta (±8.445,6 T/hari · 1.600–1.700 truk · 12.881 PJLP) + data harian simulasi terkalibrasi.
        </strong>{" "}
        <span style={{ color: "var(--banner-warn-text)" }}>
          Distribusi timbulan wilayah, armada, dan SDM memakai referensi DLH DKI Jakarta, sedangkan deret harian 44 kecamatan (2024–2025) adalah data simulasi terkalibrasi (bukan log timbangan aktual harian).
          Kapasitas efektif per truk, ritase, dan parameter keramaian dapat diubah langsung oleh operator.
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
          <strong style={{ color: "var(--text-primary)" }}>Aeterna AI</strong>: Data simulasi terkalibrasi DLH, bukan log operasional harian resmi DLH.
        </span>
      </div>
      <span>
        Akurasi model dievaluasi pada data simulasi · Siap pilot kalibrasi data timbangan operasional TPST/DLH.
      </span>
    </footer>
  );
}
