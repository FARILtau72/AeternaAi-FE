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
          Angka acuan berasal dari data publik DLH DKI Jakarta (Rekap Publik Timbulan Wilayah 2021/2022, Publikasi Statistik Kepegawaian DLH Des 2025, &amp; paparan publik Pansus DPRD DKI Okt 2026).
        </strong>{" "}
        <span style={{ color: "var(--banner-warn-text)" }}>
          DLH tidak memberikan dataset internal; deret harian 44 kecamatan (2024–2025) adalah dataset simulasi yang kami susun mengikuti angka agregat publik tersebut (bukan log harian jembatan timbang).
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
          <strong style={{ color: "var(--text-primary)" }}>Aeterna AI</strong>: Angka agregat dari data publik DLH DKI Jakarta; deret harian 44 kecamatan berupa simulasi mandiri (bukan dataset internal DLH).
        </span>
      </div>
      <span>
        Evaluasi model berlaku pada data simulasi · Belum ada MoU/kesepakatan pilot saat ini.
      </span>
    </footer>
  );
}
