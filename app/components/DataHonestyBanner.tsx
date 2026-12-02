"use client";

import { Info, ShieldAlert } from "lucide-react";

export function DataHonestyBanner() {
  return (
    <div
      role="status"
      style={{
        background: "rgba(245, 158, 11, 0.1)",
        border: "1px solid rgba(245, 158, 11, 0.35)",
        borderRadius: "var(--radius-md)",
        padding: "10px 14px",
        marginBottom: 18,
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        fontSize: 12.5,
        lineHeight: 1.5,
        color: "#fde68a",
      }}
    >
      <ShieldAlert size={17} style={{ color: "#f59e0b", flexShrink: 0, marginTop: 2 }} />
      <div>
        <strong style={{ color: "#fbbf24" }}>
          Basis referensi DLH DKI Jakarta (±8.445,6 T/hari · 1.600–1.700 truk · 12.881 PJLP) + data harian simulasi terkalibrasi.
        </strong>{" "}
        <span style={{ color: "var(--text-secondary)" }}>
          Distribusi timbulan wilayah, armada, dan SDM memakai data referensi DLH DKI Jakarta, sedangkan deret harian 44 kecamatan (2024–2025) adalah data simulasi terkalibrasi (bukan log timbangan aktual harian).
          Parameter kapasitas efektif per unit truk, ritase, dan dampak keramaian dapat diubah langsung oleh operator.
        </span>
      </div>
    </div>
  );
}

export function DataHonestyFooter() {
  return (
    <footer
      style={{
        marginTop: 32,
        padding: "14px 18px",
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
          <strong>Aeterna AI</strong>: Data simulasi terkalibrasi, bukan data operasional DLH.
        </span>
      </div>
      <span>
        Akurasi model dievaluasi pada data simulasi · Siap pilot kalibrasi data timbangan operasional TPST/DLH.
      </span>
    </footer>
  );
}
