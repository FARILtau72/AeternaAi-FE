"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, ChevronDown, ChevronUp, FileCheck2, ShieldAlert } from "lucide-react";
import HomeLiveStatus from "@/app/components/HomeLiveStatus";
import { DLH_OPERATIONAL_REFERENCE, REGIONAL_DLH_REFERENCE } from "@/app/lib/kecamatan-registry";

const BENCHMARK_ROWS = [
  { scope: "Keseluruhan Test Set (44 Kec.)", model: "Seasonal Naive (t-7)", mae: "17,12 T", mape: "8,73%", r2: "93,96%", highlight: false },
  { scope: "Keseluruhan Test Set (44 Kec.)", model: "Rata-rata Kecamatan × Hari", mae: "12,61 T", mape: "6,32%", r2: "96,66%", highlight: false },
  { scope: "Keseluruhan Test Set (44 Kec.)", model: "Stacking Regressor (Aeterna AI)", mae: "11,90 T", mape: "6,09%", r2: "97,07%", highlight: true },
  { scope: "Hujan Lebat (>= 20 mm)", model: "Rata-rata Kecamatan × Hari", mae: "16,36 T", mape: "7,62%", r2: "95,05%", highlight: false },
  { scope: "Hujan Lebat (>= 20 mm)", model: "Stacking Regressor (Aeterna AI)", mae: "12,41 T", mape: "6,14%", r2: "97,09%", highlight: true },
];

export default function HomeTechnicalDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <section
      aria-label="Detail teknis dan transparansi data"
      style={{
        paddingTop: 24,
        paddingBottom: 8,
        borderTop: "1px solid var(--border-primary)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, flex: "1 1 420px" }}>
          <ShieldAlert size={18} style={{ color: "var(--accent-orange)", flexShrink: 0, marginTop: 2 }} />
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
              Transparansi Data &amp; Detail Teknis (Untuk Juri &amp; Tim Operasional)
            </h2>
            <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
              Angka agregat wilayah, armada, dan SDM diambil dari data publik DLH DKI Jakarta (bukan pemberian dataset internal DLH), sedangkan deret harian per 44 kecamatan adalah simulasi mandiri.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/transparency" className="btn btn-sm">
            Halaman Transparansi
          </Link>
          <button
            type="button"
            className="btn btn-sm"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {open ? "Tutup Detail Teknis" : "Lihat Detail Teknis"}
          </button>
        </div>
      </div>

      {open && (
        <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--border-primary)", display: "flex", flexDirection: "column", gap: 22 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
              Status Koneksi Mesin AI &amp; Basis Data
            </div>
            <HomeLiveStatus />
          </div>

          <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.65 }}>
            <strong style={{ color: "var(--text-heading)", display: "block", marginBottom: 4 }}>
              Daftar Sumber Data Publik (DLH Tidak Memberikan Dataset Internal):
            </strong>
            <div>1. Armada (1.600–1.700 unit): Data publik DLH DKI &amp; paparan pembahasan Pansus Pengelolaan Sampah DPRD DKI Jakarta (Oktober 2026).</div>
            <div>2. SDM Lapangan (12.881 PJLP / 95,85%): Publikasi Statistik Kepegawaian DLH DKI Jakarta (posisi eksisting s.d. Desember 2025).</div>
            <div>3. Timbulan 6 Wilayah (3.083.435 T/thn · 8.445,6 T/hr): Rekap Publik Timbulan Sampah per Wilayah DKI Jakarta (rujukan publikasi 2021/2022, 44 kecamatan). Deret harian 44 kecamatan (2024–2025) adalah dataset simulasi mandiri.</div>
          </div>

          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 10px", display: "flex", alignItems: "center", gap: 7 }}>
              <Building2 size={15} style={{ color: "var(--accent-blue)" }} />
              Acuan Wilayah Publik, Armada ({DLH_OPERATIONAL_REFERENCE.fleetRangeLabel}), &amp; SDM ({DLH_OPERATIONAL_REFERENCE.totalPjlp.toLocaleString("id-ID")} PJLP)
            </h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Wilayah</th>
                    <th className="num">Kecamatan</th>
                    <th className="num">Timbulan Tahunan</th>
                    <th className="num">Timbulan Harian</th>
                    <th className="num">Proporsi</th>
                  </tr>
                </thead>
                <tbody>
                  {REGIONAL_DLH_REFERENCE.map((reg) => (
                    <tr key={reg.city}>
                      <td style={{ fontWeight: 600 }}>{reg.city}</td>
                      <td className="num">{reg.kecamatanCount}</td>
                      <td className="num">± {reg.annualTon.toLocaleString("id-ID")} T/thn</td>
                      <td className="num">± {reg.dailyTon.toLocaleString("id-ID", { minimumFractionDigits: reg.dailyTon % 1 ? 1 : 0 })} T/hr</td>
                      <td className="num">{reg.sharePercent.toFixed(2)}%</td>
                    </tr>
                  ))}
                  <tr style={{ background: "var(--table-highlight-bg)", fontWeight: 700 }}>
                    <td style={{ color: "var(--accent-green)" }}>Total DKI Jakarta</td>
                    <td className="num">{DLH_OPERATIONAL_REFERENCE.totalKecamatan}</td>
                    <td className="num">± {DLH_OPERATIONAL_REFERENCE.totalAnnualTon.toLocaleString("id-ID")} T/thn</td>
                    <td className="num" style={{ color: "var(--accent-green)" }}>± {DLH_OPERATIONAL_REFERENCE.totalDailyTon.toLocaleString("id-ID", { minimumFractionDigits: 1 })} T/hr</td>
                    <td className="num">100,00%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 10px", display: "flex", alignItems: "center", gap: 7 }}>
              <FileCheck2 size={15} style={{ color: "var(--accent-green)" }} />
              Ringkasan Hasil Uji Model pada Data Simulasi, Bukan Data Lapangan (Jul-Des 2025, n=8.096)
            </h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Cakupan Uji</th>
                    <th>Model</th>
                    <th className="num">MAE</th>
                    <th className="num">MAPE</th>
                    <th className="num">R²</th>
                  </tr>
                </thead>
                <tbody>
                  {BENCHMARK_ROWS.map((row, idx) => (
                    <tr key={idx} style={row.highlight ? { background: "var(--table-highlight-bg)" } : undefined}>
                      <td style={{ fontWeight: 600 }}>{row.scope}</td>
                      <td style={{ color: row.highlight ? "var(--accent-green)" : "var(--text-primary)", fontWeight: row.highlight ? 700 : 400 }}>
                        {row.model}
                      </td>
                      <td className="num">{row.mae}</td>
                      <td className="num">{row.mape}</td>
                      <td className="num">{row.r2}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "8px 0 0", lineHeight: 1.55 }}>
              Kebutuhan truk wilayah berisiko memakai batas atas P90 (cakupan empiris 86,81% pada hari puncak &gt;400 T di data simulasi).
              Seluruh metrik dievaluasi pada data simulasi mandiri (bukan data lapangan aktual) dan siap dikalibrasi ulang memakai catatan jembatan timbang aktual saat uji coba B2B/B2G.
            </p>
          </div>

          <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.65 }}>
            <strong style={{ color: "var(--text-heading)", display: "block", marginBottom: 4 }}>
              Keterbatasan dan Asumsi Utama:
            </strong>
            <div>1. Status prototipe (PoC interaktif): angka 8.445,6 T/hr berasal dari Rekap Publik 2021/2022 (perkiraan kota 2025 dapat lebih tinggi ~8.929-10.400 T/hr), sedangkan deret harian 44 kecamatan disimulasikan mandiri.</div>
            <div>2. Default 6 T x 1 rit/hari merupakan baseline konservatif kondisi antrean padat (tidak dikunci; dapat diubah ke 1,5-2,0+ rit/hr di Dasbor).</div>
            <div>3. Pengujian Netra Runtime dan integrasi GPS/jembatan timbang nyata berstatus rencana lanjutan; belum ada MoU/pilot dengan mitra mana pun saat ini.</div>
          </div>
        </div>
      )}
    </section>
  );
}
