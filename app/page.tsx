import Link from "next/link";
import {
  Calendar,
  CloudRain,
  ClipboardList,
  BarChart3,
  Users,
  FileCheck2,
  Truck,
  Building2,
  MapPinned,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import HomeAccumulationInteractive from "@/app/components/HomeAccumulationInteractive";
import HomeLiveStatus from "@/app/components/HomeLiveStatus";
import { DLH_OPERATIONAL_REFERENCE, REGIONAL_DLH_REFERENCE } from "@/app/lib/kecamatan-registry";

const BENCHMARK_ROWS = [
  {
    scope: "Keseluruhan Test Set (44 Kecamatan)",
    model: "Seasonal Naive (t-7)",
    samples: "8.096",
    mae: "17,12 T",
    rmse: "23,46 T",
    mape: "8,73%",
    r2: "93,96%",
    highlight: false,
  },
  {
    scope: "Keseluruhan Test Set (44 Kecamatan)",
    model: "Rata-rata Kecamatan × Hari",
    samples: "8.096",
    mae: "12,61 T",
    rmse: "17,45 T",
    mape: "6,32%",
    r2: "96,66%",
    highlight: false,
  },
  {
    scope: "Keseluruhan Test Set (44 Kecamatan)",
    model: "Stacking Regressor (Saat Ini)",
    samples: "8.096",
    mae: "11,90 T",
    rmse: "16,34 T",
    mape: "6,09%",
    r2: "97,07%",
    highlight: true,
  },
  {
    scope: "Hujan Lebat (>= 20 mm / Lag > 20 mm)",
    model: "Rata-rata Kecamatan × Hari",
    samples: "1.408",
    mae: "16,36 T",
    rmse: "22,15 T",
    mape: "7,62%",
    r2: "95,05%",
    highlight: false,
  },
  {
    scope: "Hujan Lebat (>= 20 mm / Lag > 20 mm)",
    model: "Stacking Regressor (Saat Ini)",
    samples: "1.408",
    mae: "12,41 T",
    rmse: "16,99 T",
    mape: "6,14%",
    r2: "97,09%",
    highlight: true,
  },
  {
    scope: "Dalam 1 Kecamatan: Cengkareng",
    model: "Stacking Regressor (vs Kec×Hari 29,32 T)",
    samples: "184",
    mae: "26,27 T",
    rmse: "31,71 T",
    mape: "5,79%",
    r2: "20,52%",
    highlight: false,
  },
];

const BANTARGEBANG_FINDINGS = [
  {
    num: "01",
    finding: "Penumpukan & Antrean Truk",
    detail:
      "Jadwal angkut seragam membuat armada tiba bersamaan di jam puncak sehingga memicu antrean panjang menuju TPST.",
    solution: "Jendela angkut Pagi/Siang/Malam, saran Angkut Awal H-1, dan simulator ritase real-time.",
    href: "/dashboard?skenario=hujan_lebat",
    cta: "Uji Mitigasi Antrean",
    icon: Truck,
  },
  {
    num: "02",
    finding: "Volume Sampah Makin Banyak",
    detail:
      "Beban harian ±8.445,6 ton tersebar tidak merata di 44 kecamatan sehingga kecamatan padat cepat mengalami defisit truk.",
    solution: "Kalibrasi 6 wilayah (1.650 truk & 12.881 PJLP), deteksi titik defisit, dan saran relokasi lintas kecamatan.",
    href: "/dashboard?skenario=hari_kerja_biasa",
    cta: "Lihat Alokasi 6 Wilayah",
    icon: SlidersHorizontal,
  },
  {
    num: "03",
    finding: "Lonjakan Tidak Terprediksi",
    detail:
      "Hujan lebat, akhir pekan, dan acara keramaian mendadak menaikkan bobot basah serta volume melebihi rata-rata harian.",
    solution: "Interval ketidakpastian P10/P50/P90 (P90 tutup 86,81% puncak >400 T) & sensitivitas event ±50%.",
    href: "/dashboard?skenario=libur_nataru",
    cta: "Uji Lonjakan Nataru",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  return (
    <div className="page-content">
      <div className="page-shell">
        {/* Header Beranda Terstandar */}
        <header className="page-header-bar">
          <div>
            <span className="page-kicker">
              Beranda Operasional · Innovation in AIction · 8 Desember 2026
            </span>
            <h1 className="page-title">
              Perencanaan Armada &amp; Prediksi Sampah 44 Kecamatan DKI Jakarta
            </h1>
            <p className="page-subtitle">
              Simulation-Calibrated Digital Twin untuk menerjemahkan prakiraan tonase P10/P50/P90 menjadi rencana jumlah truk, alokasi 12.881 PJLP, dan mitigasi penumpukan TPS.
            </p>
          </div>

          <Link href="/dashboard" className="btn btn-primary">
            <ClipboardList size={16} />
            Buka Rencana Operasional
          </Link>
        </header>

        <DataHonestyBanner />

        {/* Hero 2 Kolom Sejajar (Kiri: Misi + CTA | Kanan: Ledger Basis DLH + Live Health) */}
        <section
          aria-label="Ringkasan utama Aeterna AI"
          className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-5 items-stretch"
        >
          <div className="card flex flex-col justify-between gap-5 h-full">
            <div>
              <h2 style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 10px", lineHeight: 1.35 }}>
                Dari Estimasi Tonase Menjadi Jadwal Truk dan Mitigasi Penumpukan TPS
              </h2>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.65, margin: "0 0 12px" }}>
                Angka volume harian saja belum cukup membantu koordinator lapangan menentukan pengiriman armada.
                Aeterna AI mengkalibrasi basis referensi DLH DKI Jakarta (±8.445,6 ton/hari, 1.600–1.700 truk campuran, dan 12.881 PJLP)
                lalu mengubah prakiraan P10, P50, dan P90 menjadi kebutuhan unit truk, selisih ketersediaan, estimasi kru angkut,
                urutan prioritas jendela pagi/siang/malam, serta peringatan angkut lebih awal sebelum hujan lebat atau acara besar.
              </p>
              <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
                Distribusi wilayah, armada, dan SDM memakai referensi DLH DKI Jakarta, sedangkan deret harian 2024–2025 adalah data simulasi terkalibrasi.
                Kapasitas efektif truk (default 6 ton), ritase (1 rit/hari), dan total armada (1.650 unit) dapat diubah langsung oleh operator.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Link href="/dashboard" className="btn btn-primary btn-sm w-full" style={{ padding: "8px 10px" }}>
                <ClipboardList size={14} className="shrink-0" />
                <span>Rencana 44 Kec.</span>
              </Link>
              <Link href="/dashboard?skenario=libur_nataru" className="btn btn-sm w-full" style={{ padding: "8px 10px" }}>
                <Users size={14} className="shrink-0" />
                <span>Skenario Nataru</span>
              </Link>
              <Link href="/analysis" className="btn btn-sm w-full" style={{ padding: "8px 10px" }}>
                <BarChart3 size={14} className="shrink-0" />
                <span>Autopilot Harian</span>
              </Link>
            </div>
          </div>

          <aside className="card flex flex-col justify-between gap-4 h-full" aria-label="Ringkasan metrik simulasi dan status sistem">
            <div>
              <div className="card-header" style={{ marginBottom: 14 }}>
                <h2 className="card-title">Basis DLH DKI &amp; Status</h2>
                <span className="badge badge-info">44 Kec. · 6 Wilayah</span>
              </div>

              <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px", paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
                  <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Timbulan Referensi DLH</dt>
                  <dd className="tabular-nums" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--text-heading)", textAlign: "right" }}>
                    8.445,6 T/Hr <span style={{ fontWeight: 500, color: "var(--text-muted)" }}>(±3,08 jt/thn)</span>
                  </dd>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px", paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
                  <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Armada &amp; SDM PJLP</dt>
                  <dd className="tabular-nums" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--accent-orange)", textAlign: "right" }}>
                    1.600–1.700 Truk · 12.881 PJLP
                  </dd>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px", paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
                  <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Galat Test Set (Simulasi)</dt>
                  <dd className="tabular-nums" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--accent-green)", textAlign: "right" }}>
                    MAE 11,90 T · R² 97,07%
                  </dd>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px", paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
                  <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Reduksi Galat Hujan Lebat</dt>
                  <dd className="tabular-nums" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--text-heading)", textAlign: "right" }}>
                    -24,1% MAE <span style={{ fontWeight: 500, color: "var(--text-muted)" }}>(12,41 vs 16,36 T)</span>
                  </dd>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px", paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
                  <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Cakupan [P10, P90]</dt>
                  <dd className="tabular-nums" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--text-heading)", textAlign: "right" }}>
                    81,93% <span style={{ fontWeight: 500, color: "var(--text-muted)" }}>(Puncak 86,81%)</span>
                  </dd>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "4px 12px" }}>
                  <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Basis Default Operator</dt>
                  <dd className="tabular-nums" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--text-heading)", textAlign: "right" }}>
                    1.650 Unit · 6 T × 1 Rit/Hr
                  </dd>
                </div>
              </dl>
            </div>

            <HomeLiveStatus />
          </aside>
        </section>

        {/* Validasi Lapangan TPST Bantargebang -> Pemetaan Fitur */}
        <section aria-labelledby="bantargebang-heading" className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 id="bantargebang-heading" className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MapPinned size={18} style={{ color: "var(--accent-green)" }} />
                Validasi Masalah Lapangan (Observasi Langsung TPST Bantargebang)
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.5 }}>
                Tiga kendala operasional yang terkonfirmasi dari observasi dan wawancara singkat di kawasan TPST Bantargebang, dipetakan langsung ke fitur aktif Aeterna AI.
              </p>
            </div>
            <span className="badge badge-success">Problem Discovery Tervalidasi</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {BANTARGEBANG_FINDINGS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.num}
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-primary)",
                    borderRadius: "var(--radius-md)",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span className="badge badge-neutral">Temuan #{item.num}</span>
                      <Icon size={16} style={{ color: "var(--accent-green)" }} />
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                      {item.finding}
                    </h3>
                    <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.55, margin: "0 0 10px" }}>
                      {item.detail}
                    </p>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--text-primary)",
                        background: "var(--bg-card)",
                        border: "1px solid var(--border-primary)",
                        borderRadius: "var(--radius-sm)",
                        padding: "8px 10px",
                        lineHeight: 1.45,
                      }}
                    >
                      <strong style={{ color: "var(--accent-green)" }}>Solusi AI: </strong>
                      {item.solution}
                    </div>
                  </div>

                  <Link href={item.href} className="btn btn-sm w-full">
                    {item.cta}
                  </Link>
                </article>
              );
            })}
          </div>

          <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "12px 0 0", lineHeight: 1.55 }}>
            <strong style={{ color: "var(--text-secondary)" }}>Catatan Perizinan Lapangan:</strong> Karena protokol perizinan operasional di kawasan TPST Bantargebang sangat ketat, kunjungan difokuskan pada validasi masalah (<em>problem discovery</em>). Validasi fitur (<em>solution validation</em>) disiapkan pada tahap pilot 4–8 minggu bersama pengelola kawasan (B2B) dan Suku Dinas LH (B2G).
          </p>
        </section>

        {/* 3 Skenario Demo Operasional 5 Menit (3 Kolom Simetris) */}
        <section aria-labelledby="scenarios-heading">
          <div style={{ marginBottom: 12 }}>
            <h2 id="scenarios-heading" style={{ fontSize: 17.5, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
              Tiga Skenario Demo Operasional 5 Menit
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
              Klik skenario untuk langsung membuka grafik beban, tabel kebutuhan truk 44 kecamatan, ekspor CSV, dan ringkasan WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <article className="card flex flex-col justify-between gap-4 h-full">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent-green)", fontSize: 12.5, fontWeight: 700 }}>
                    <Calendar size={15} /> Skenario 1 · Rutin
                  </span>
                  <span className="badge badge-success">7 Hari</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  Hari Kerja Biasa
                </h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                  Menjalankan prakiraan 44 kecamatan dengan cuaca Open-Meteo otomatis (fallback aktif bila timeout) untuk melihat distribusi jadwal harian dan potensi surplus armada.
                </p>
              </div>
              <Link href="/dashboard?skenario=hari_kerja_biasa" className="btn w-full">
                Buka Skenario Hari Biasa
              </Link>
            </article>

            <article className="card flex flex-col justify-between gap-4 h-full">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent-blue)", fontSize: 12.5, fontWeight: 700 }}>
                    <CloudRain size={15} /> Skenario 2 · Ekstrem
                  </span>
                  <span className="badge badge-info">45 mm/hr</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  Hujan Lebat (45 mm/hari)
                </h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                  Menguji lonjakan bobot basah sampah yang memicu defisit truk, saran angkut awal H-1, dan simulasi cepat tambah ritase di kecamatan rawan genangan.
                </p>
              </div>
              <Link href="/dashboard?skenario=hujan_lebat" className="btn w-full">
                Uji Skenario Hujan Lebat
              </Link>
            </article>

            <article className="card flex flex-col justify-between gap-4 h-full" style={{ borderColor: "var(--accent-green)" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent-orange)", fontSize: 12.5, fontWeight: 700 }}>
                    <Users size={15} /> Skenario 3 · Puncak
                  </span>
                  <span className="badge badge-warning">9 Hari</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  Libur Natal &amp; Tahun Baru
                </h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                  Horizon 24 Des 2026 s.d. 1 Jan 2027 menggabungkan kalender event Jakarta 2026, efek lag kebersihan H+1, dan tabel sensitivitas kehadiran ±50%.
                </p>
              </div>
              <Link href="/dashboard?skenario=libur_nataru" className="btn btn-primary w-full">
                Uji Skenario Nataru 9 Hari
              </Link>
            </article>
          </div>
        </section>

        {/* Ilustrasi Siklus Harian */}
        <HomeAccumulationInteractive />

        {/* Basis Referensi Wilayah & Kapasitas Operasional DLH DKI Jakarta */}
        <section aria-labelledby="dlh-reference-heading" className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 id="dlh-reference-heading" className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Building2 size={18} style={{ color: "var(--accent-blue)" }} />
                Basis Referensi Timbulan, Armada, &amp; SDM PJLP DLH DKI Jakarta
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Distribusi timbulan 6 wilayah administrasi (44 kecamatan), total armada operasional, dan tenaga PJLP lapangan yang menjadi jangkar kalibrasi.
              </p>
            </div>
            <span className="badge badge-info">Basis Perencanaan Utama</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch" style={{ marginBottom: 16 }}>
            <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-md)", padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)", marginBottom: 6 }}>
                <Truck size={15} style={{ color: "var(--accent-green)", flexShrink: 0 }} />
                Armada Operasional: {DLH_OPERATIONAL_REFERENCE.fleetRangeLabel}
              </div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: 0, lineHeight: 1.55 }}>
                {DLH_OPERATIONAL_REFERENCE.fleetComposition}. Titik tengah default sistem:{" "}
                <strong style={{ color: "var(--text-heading)" }}>{DLH_OPERATIONAL_REFERENCE.fleetDefaultUnits.toLocaleString("id-ID")} unit</strong>{" "}
                dengan kapasitas efektif campuran {DLH_OPERATIONAL_REFERENCE.defaultTruckCapacityTon} ton × {DLH_OPERATIONAL_REFERENCE.defaultRitasePerDay} rit/hari (dapat diubah operator).
              </p>
            </div>

            <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-md)", padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)", marginBottom: 6 }}>
                <Users size={15} style={{ color: "var(--accent-orange)", flexShrink: 0 }} />
                SDM Lapangan PJLP: {DLH_OPERATIONAL_REFERENCE.totalPjlp.toLocaleString("id-ID")} Orang ({DLH_OPERATIONAL_REFERENCE.pjlpPercentOfDlh}% SDM DLH)
              </div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: 0, lineHeight: 1.55 }}>
                Cakupan tugas: {DLH_OPERATIONAL_REFERENCE.pjlpDuties.join(", ")}. Estimasi total SDM DLH ≈{" "}
                <strong style={{ color: "var(--text-heading)" }}>{DLH_OPERATIONAL_REFERENCE.estimatedTotalDlhSdm.toLocaleString("id-ID")} orang</strong>.
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Wilayah Administrasi</th>
                  <th className="num">Kecamatan</th>
                  <th className="num">Timbulan Tahunan</th>
                  <th className="num">Timbulan Harian</th>
                  <th className="num">Proporsi Wilayah</th>
                </tr>
              </thead>
              <tbody>
                {REGIONAL_DLH_REFERENCE.map((reg) => (
                  <tr key={reg.city}>
                    <td style={{ fontWeight: 600, color: "var(--text-heading)" }}>{reg.city}</td>
                    <td className="num">{reg.kecamatanCount} Kec.</td>
                    <td className="num">± {reg.annualTon.toLocaleString("id-ID")} T/thn</td>
                    <td className="num" style={{ fontWeight: 700 }}>
                      ± {reg.dailyTon.toLocaleString("id-ID", { minimumFractionDigits: reg.dailyTon % 1 ? 1 : 0 })} T/hr
                    </td>
                    <td className="num">
                      <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "flex-end", gap: 10, minWidth: 130 }}>
                        <div style={{ width: 68, height: 6, borderRadius: 999, background: "var(--bg-input)", overflow: "hidden" }}>
                          <div style={{ width: `${Math.max(4, reg.sharePercent * 3.2)}%`, maxWidth: "100%", height: "100%", background: "var(--accent-green)" }} />
                        </div>
                        <span style={{ minWidth: 50, textAlign: "right" }}>{reg.sharePercent.toFixed(2)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
                <tr style={{ background: "var(--table-highlight-bg)", fontWeight: 700 }}>
                  <td style={{ color: "var(--accent-green)" }}>Total DKI Jakarta</td>
                  <td className="num">{DLH_OPERATIONAL_REFERENCE.totalKecamatan} Kec.</td>
                  <td className="num">± {DLH_OPERATIONAL_REFERENCE.totalAnnualTon.toLocaleString("id-ID")} T/thn</td>
                  <td className="num" style={{ color: "var(--accent-green)" }}>
                    ± {DLH_OPERATIONAL_REFERENCE.totalDailyTon.toLocaleString("id-ID", { minimumFractionDigits: 1 })} T/hr
                  </td>
                  <td className="num">100,00%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Tabel Transparansi Evaluasi & Kebutuhan Pilot */}
        <section aria-labelledby="evaluation-heading" className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 id="evaluation-heading" className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <FileCheck2 size={18} style={{ color: "var(--accent-green)" }} />
                Ringkasan Evaluasi Terverifikasi (Pada Data Simulasi)
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Split kronologis ketat: latih Jan 2024–Jun 2025 (24.068 baris), uji out-of-sample Jul–Des 2025 (8.096 baris) pada dataset simulasi terkalibrasi.
              </p>
            </div>
            <span className="badge badge-warning">Bukan Klaim Lapangan DLH</span>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cakupan Uji</th>
                  <th>Model</th>
                  <th className="num">Sampel</th>
                  <th className="num">MAE</th>
                  <th className="num">RMSE</th>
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
                    <td className="num">{row.samples}</td>
                    <td className="num" style={{ fontWeight: row.highlight ? 700 : 400 }}>{row.mae}</td>
                    <td className="num">{row.rmse}</td>
                    <td className="num">{row.mape}</td>
                    <td className="num" style={{ fontWeight: row.highlight ? 700 : 400 }}>{row.r2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginTop: 14,
              padding: "12px 14px",
              borderRadius: "var(--radius-md)",
              background: "var(--bg-input)",
              border: "1px solid var(--border-primary)",
              fontSize: 12.5,
              color: "var(--text-secondary)",
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: "var(--text-heading)" }}>Catatan Keterbatasan &amp; Langkah Pilot:</strong>{" "}
            Pada hari volume puncak di atas 400 Ton (N=273), prediksi titik cenderung meremehkan rata-rata -9,79 Ton; karena itu perhitungan kebutuhan truk memakai kuantil atas{" "}
            <strong style={{ color: "var(--text-heading)" }}>P90</strong> untuk wilayah berisiko (cakupan P90 pada puncak &gt;400 T mencapai 86,81%). Rencana berikutnya adalah kalibrasi ulang dengan log ritase harian dan catatan timbang nyata TPST Bantargebang / DLH DKI Jakarta.
          </div>
        </section>

        <DataHonestyFooter />
      </div>
    </div>
  );
}
