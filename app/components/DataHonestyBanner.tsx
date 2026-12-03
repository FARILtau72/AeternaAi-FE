"use client";

import Link from "next/link";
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
          Prototipe PoC: Angka acuan awal berasal dari data publik DLH DKI Jakarta (Rekap Publik Timbulan Wilayah 2021/2022 · 8.445,6 T/hr, Publikasi Statistik Kepegawaian Des 2025, &amp; paparan publik Pansus DPRD DKI Okt 2026).
        </strong>{" "}
        <span style={{ color: "var(--banner-warn-text)" }}>
          DLH tidak memberikan dataset internal; deret harian 44 kecamatan (2024-2025) adalah dataset simulasi mandiri (perkiraan kota 2025 dapat mencapai ~8.929-10.400 T/hr sehingga kalibrasi timbangan tetap dibutuhkan saat pilot). Kapasitas truk, ritase, dan armada bebas diubah operator.{" "}
          <Link href="/transparency" style={{ color: "var(--banner-warn-title)", fontWeight: 700 }}>
            Baca transparansi &amp; rumus lengkap →
          </Link>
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
          <strong style={{ color: "var(--text-primary)" }}>Aeterna AI (PoC)</strong>: Angka agregat dari data publik DLH DKI Jakarta; deret harian 44 kecamatan berupa simulasi mandiri (bukan dataset internal DLH).
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <span>Evaluasi berlaku pada data simulasi · Belum ada MoU/pilot saat ini.</span>
        <Link href="/transparency" style={{ color: "var(--accent-green)", fontWeight: 600, textDecoration: "none" }}>
          Transparansi &amp; Asumsi
        </Link>
      </div>
    </footer>
  );
}
