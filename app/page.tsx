import Link from "next/link";
import { Calendar, CloudRain, ClipboardList, BarChart3, Users, FileCheck2, Truck, Building2 } from "lucide-react";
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
    model: "Rata-rata Kecamatan x Hari",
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
    scope: "Hujan Lebat (>= 20 mm atau Lag > 20 mm)",
    model: "Rata-rata Kecamatan x Hari",
    samples: "1.408",
    mae: "16,36 T",
    rmse: "22,15 T",
    mape: "7,62%",
    r2: "95,05%",
    highlight: false,
  },
  {
    scope: "Hujan Lebat (>= 20 mm atau Lag > 20 mm)",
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
    model: "Stacking Regressor (vs Kec x Hari MAE 29,32 T)",
    samples: "184",
    mae: "26,27 T",
    rmse: "31,71 T",
    mape: "5,79%",
    r2: "20,52%",
    highlight: false,
  },
];

export default function HomePage() {
  return (
    <div className="page-content">
      {/* Header Beranda */}
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-green)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
            Beranda Operasional · Innovation in AIction · 8 Desember 2026
          </span>
          <h1 style={{ fontSize: "clamp(22px, 3.6vw, 30px)", fontWeight: 700, color: "var(--text-heading)", margin: "4px 0 0", letterSpacing: "-0.02em", lineHeight: 1.25 }}>
            Perencanaan Armada &amp; Prediksi Sampah 44 Kecamatan DKI Jakarta
          </h1>
        </div>

        <Link href="/dashboard" className="btn btn-primary">
          <ClipboardList size={16} />
          Buka Rencana Operasional
        </Link>
      </header>

      <DataHonestyBanner />

      {/* Hero Asimetris: Misi Produk + Ledger Baseline Real */}
      <section
        aria-label="Ringkasan utama Aeterna AI"
        className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-5 items-stretch"
        style={{ marginBottom: 28 }}
      >
        <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 20 }}>
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 10px", lineHeight: 1.35 }}>
              Dari Estimasi Tonase Menjadi Jadwal Truk dan Mitigasi Penumpukan TPS
            </h2>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.65, margin: "0 0 14px" }}>
              Angka volume harian saja belum cukup membantu petugas Suku Dinas LH menentukan pengiriman truk.
              Aeterna AI mengkalibrasi basis referensi DLH DKI Jakarta (±8.445,6 ton/hari, 1.600–1.700 truk campuran, dan 12.881 PJLP)
              lalu mengubah prakiraan P10, P50, dan P90 menjadi kebutuhan unit armada, selisih ketersediaan, estimasi kru angkut,
              urutan prioritas jadwal pagi/siang/malam, serta peringatan angkut lebih awal sebelum hujan lebat atau acara besar.
            </p>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
              Catatan: distribusi wilayah, armada, dan SDM memakai referensi DLH DKI Jakarta, sedangkan profil harian 2024–2025 adalah data simulasi terkalibrasi.
              Setiap parameter kapasitas efektif truk (default 6 ton), ritase (1 rit/hari), dan jumlah armada (1.650 unit) dapat diubah langsung oleh operator.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link href="/dashboard" className="btn btn-primary">
              <ClipboardList size={15} />
              Rencana Operasional (44 Kec.)
            </Link>
            <Link href="/dashboard?skenario=libur_nataru" className="btn">
              <Users size={15} />
              Uji Skenario Nataru 2026
            </Link>
            <Link href="/analysis" className="btn">
              <BarChart3 size={15} />
              Lihat Autopilot Harian
            </Link>
          </div>
        </div>

        <aside className="card" aria-label="Ringkasan metrik simulasi dan status sistem">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
              Basis Referensi DLH DKI &amp; Status Mesin
            </h2>
            <span className="badge badge-info">44 Kec. · 6 Wilayah</span>
          </div>

          <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
              <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Total Timbulan Referensi DLH</dt>
              <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>8.445,6 T/Hari (±3.083.435 T/Thn)</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
              <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Armada &amp; SDM PJLP DLH DKI</dt>
              <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "#fbbf24" }}>1.600–1.700 Truk · 12.881 PJLP (95,85%)</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
              <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Galat Test Set (Data Simulasi)</dt>
              <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--accent-green)" }}>MAE 11,90 T · RMSE 16,34 T (R² 97,07%)</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
              <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Pengurangan Galat Hujan Lebat</dt>
              <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>-24,1% MAE vs Rata2 Kec x Hari</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 8, borderBottom: "1px solid var(--border-primary)" }}>
              <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Cakupan Interval [P10, P90]</dt>
              <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>81,93% (Test Jul-Des 2025)</dd>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <dt style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Parameter Efektif Default (Editable)</dt>
              <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>1.650 Unit · 6 T × 1 Rit/Hari</dd>
            </div>
          </dl>

          <HomeLiveStatus />
        </aside>
      </section>

      {/* 3 Skenario Demo Operasional (Akses Langsung ke /dashboard?skenario=...) */}
      <section aria-labelledby="scenarios-heading" style={{ marginBottom: 28 }}>
        <div style={{ marginBottom: 14 }}>
          <h2 id="scenarios-heading" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
            Tiga Skenario Demo Operasional 5 Menit
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Pilih skenario di bawah untuk langsung membuka tabel rencana truk 44 kecamatan, ekspor CSV, dan ringkasan WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <article className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, color: "var(--accent-green)", fontSize: 13, fontWeight: 700 }}>
                <Calendar size={16} /> Skenario 1: Rutin
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                Hari Kerja Biasa (7 Hari)
              </h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                Menjalankan prakiraan 44 kecamatan dengan cuaca Open-Meteo otomatis (beralih ke fallback jika timeout) untuk melihat distribusi jadwal harian dan titik defisit armada.
              </p>
            </div>
            <Link href="/dashboard?skenario=hari_kerja_biasa" className="btn">
              Buka Skenario Hari Biasa
            </Link>
          </article>

          <article className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, color: "var(--accent-blue)", fontSize: 13, fontWeight: 700 }}>
                <CloudRain size={16} /> Skenario 2: Cuaca Ekstrem
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                Hujan Lebat (45 mm/hari)
              </h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                Menguji lonjakan bobot basah sampah dan memicu rekomendasi angkut lebih awal H-1 serta ritase ekstra pada kecamatan berisiko genangan.
              </p>
            </div>
            <Link href="/dashboard?skenario=hujan_lebat" className="btn">
              Uji Skenario Hujan Lebat
            </Link>
          </article>

          <article className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14, borderColor: "rgba(45, 212, 168, 0.35)" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, color: "#fbbf24", fontSize: 13, fontWeight: 700 }}>
                <Users size={16} /> Skenario 3: Puncak Liburan
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                Libur Natal &amp; Tahun Baru (24 Des - 1 Jan)
              </h3>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                Horizon 9 hari menggabungkan kalender event 2026, efek lag kebersihan H+1, dan tabel sensitivitas kebutuhan truk bila jumlah pengunjung naik atau turun 50%.
              </p>
            </div>
            <Link href="/dashboard?skenario=libur_nataru" className="btn btn-primary">
              Uji Skenario Nataru 9 Hari
            </Link>
          </article>
        </div>
      </section>

      {/* Ilustrasi Siklus Harian */}
      <HomeAccumulationInteractive />

      {/* Basis Referensi Wilayah & Kapasitas Operasional DLH DKI Jakarta */}
      <section aria-labelledby="dlh-reference-heading" style={{ marginBottom: 28 }}>
        <div className="card">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
            <div>
              <h2 id="dlh-reference-heading" style={{ fontSize: 17, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <Building2 size={18} style={{ color: "var(--accent-blue)" }} />
                Basis Referensi Timbulan, Armada, &amp; SDM PJLP DLH DKI Jakarta
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Distribusi timbulan 6 wilayah administrasi (44 kecamatan), total armada operasional, dan tenaga PJLP lapangan yang digunakan sebagai jangkar kalibrasi prediksi serta perencanaan.
              </p>
            </div>
            <span className="badge badge-info">Basis Perencanaan Utama</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ marginBottom: 16 }}>
            <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-sm)", padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "var(--text-heading)", marginBottom: 6 }}>
                <Truck size={15} style={{ color: "var(--accent-green)" }} />
                Armada Operasional: {DLH_OPERATIONAL_REFERENCE.fleetRangeLabel}
              </div>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: 0, lineHeight: 1.55 }}>
                {DLH_OPERATIONAL_REFERENCE.fleetComposition}. Titik tengah default sistem:{" "}
                <strong style={{ color: "var(--text-primary)" }}>{DLH_OPERATIONAL_REFERENCE.fleetDefaultUnits.toLocaleString("id-ID")} unit</strong>{" "}
                dengan kapasitas efektif campuran {DLH_OPERATIONAL_REFERENCE.defaultTruckCapacityTon} ton × {DLH_OPERATIONAL_REFERENCE.defaultRitasePerDay} rit/hari (dapat diubah operator).
              </p>
            </div>

            <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-sm)", padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "var(--text-heading)", marginBottom: 6 }}>
                <Users size={15} style={{ color: "#fbbf24" }} />
                SDM Lapangan PJLP: {DLH_OPERATIONAL_REFERENCE.totalPjlp.toLocaleString("id-ID")} Orang ({DLH_OPERATIONAL_REFERENCE.pjlpPercentOfDlh}% SDM DLH)
              </div>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: 0, lineHeight: 1.55 }}>
                Cakupan tugas: {DLH_OPERATIONAL_REFERENCE.pjlpDuties.join(", ")}. Estimasi total SDM DLH ≈{" "}
                <strong style={{ color: "var(--text-primary)" }}>{DLH_OPERATIONAL_REFERENCE.estimatedTotalDlhSdm.toLocaleString("id-ID")} orang</strong>.
              </p>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Wilayah Administrasi</th>
                  <th>Jumlah Kecamatan</th>
                  <th>Timbulan Tahunan (Referensi)</th>
                  <th>Timbulan Harian (Referensi)</th>
                  <th>Proporsi</th>
                </tr>
              </thead>
              <tbody>
                {REGIONAL_DLH_REFERENCE.map((reg) => (
                  <tr key={reg.city}>
                    <td style={{ fontWeight: 600, color: "var(--text-heading)" }}>{reg.city}</td>
                    <td>{reg.kecamatanCount} Kecamatan</td>
                    <td>± {reg.annualTon.toLocaleString("id-ID")} ton/tahun</td>
                    <td style={{ fontWeight: 700 }}>± {reg.dailyTon.toLocaleString("id-ID", { minimumFractionDigits: reg.dailyTon % 1 ? 1 : 0 })} ton/hari</td>
                    <td>{reg.sharePercent.toFixed(2)}%</td>
                  </tr>
                ))}
                <tr style={{ background: "rgba(45, 212, 168, 0.08)", fontWeight: 700 }}>
                  <td style={{ color: "var(--accent-green)" }}>Total DKI Jakarta</td>
                  <td>{DLH_OPERATIONAL_REFERENCE.totalKecamatan} Kecamatan</td>
                  <td>± {DLH_OPERATIONAL_REFERENCE.totalAnnualTon.toLocaleString("id-ID")} ton/tahun</td>
                  <td style={{ color: "var(--accent-green)" }}>± {DLH_OPERATIONAL_REFERENCE.totalDailyTon.toLocaleString("id-ID", { minimumFractionDigits: 1 })} ton/hari</td>
                  <td>100,00%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Tabel Transparansi Evaluasi & Kebutuhan Pilot */}
      <section aria-labelledby="evaluation-heading">
        <div className="card">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
            <div>
              <h2 id="evaluation-heading" style={{ fontSize: 17, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <FileCheck2 size={18} style={{ color: "var(--accent-green)" }} />
                Ringkasan Evaluasi Terverifikasi (Pada Data Simulasi)
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Split kronologis ketat: latih Jan 2024 - Jun 2025 (24.068 baris), uji out-of-sample Jul - Des 2025 (8.096 baris) pada dataset simulasi terkalibrasi.
              </p>
            </div>
            <span className="badge badge-warning">Bukan Klaim Lapangan DLH</span>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cakupan Uji</th>
                  <th>Model</th>
                  <th>Sampel</th>
                  <th>MAE</th>
                  <th>RMSE</th>
                  <th>MAPE</th>
                  <th>R²</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ROWS.map((row, idx) => (
                  <tr key={idx} style={row.highlight ? { background: "rgba(45, 212, 168, 0.06)" } : undefined}>
                    <td style={{ fontWeight: 600 }}>{row.scope}</td>
                    <td style={{ color: row.highlight ? "var(--accent-green)" : "var(--text-primary)", fontWeight: row.highlight ? 700 : 400 }}>
                      {row.model}
                    </td>
                    <td>{row.samples}</td>
                    <td>{row.mae}</td>
                    <td>{row.rmse}</td>
                    <td>{row.mape}</td>
                    <td>{row.r2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginTop: 16,
              padding: "12px 14px",
              borderRadius: "var(--radius-sm)",
              background: "var(--bg-input)",
              border: "1px solid var(--border-primary)",
              fontSize: 12.5,
              color: "var(--text-secondary)",
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: "var(--text-heading)" }}>Catatan Keterbatasan &amp; Langkah Pilot:</strong>{" "}
            Pada hari volume puncak di atas 400 Ton (N=273), prediksi titik cenderung meremehkan rata-rata -9,79 Ton; karena itu perhitungan kebutuhan truk memakai kuantil atas{" "}
            <strong style={{ color: "var(--text-heading)" }}>P90</strong> untuk wilayah berisiko (cakupan P90 pada puncak &gt;400 T mencapai 86,81%). Rencana berikutnya adalah kalibrasi ulang dengan data ritase harian dan catatan timbang resmi TPST Bantargebang / DLH DKI Jakarta.
          </div>
        </div>
      </section>

      <DataHonestyFooter />
    </div>
  );
}
