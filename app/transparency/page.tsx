import Link from "next/link";
import { AlertTriangle, Calculator, Database, FileCheck2, ShieldAlert } from "lucide-react";
import HomeLiveStatus from "@/app/components/HomeLiveStatus";
import { DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import { DLH_OPERATIONAL_REFERENCE, REGIONAL_DLH_REFERENCE } from "@/app/lib/kecamatan-registry";

const BENCHMARK_ROWS = [
  { scope: "Keseluruhan Test Set (44 Kec., n=8.096)", model: "Seasonal Naive (t-7)", mae: "17,12 T", mape: "8,73%", r2: "93,96%", highlight: false },
  { scope: "Keseluruhan Test Set (44 Kec., n=8.096)", model: "Rata-rata Kecamatan x Hari", mae: "12,61 T", mape: "6,32%", r2: "96,66%", highlight: false },
  { scope: "Keseluruhan Test Set (44 Kec., n=8.096)", model: "Stacking Regressor (Aeterna AI)", mae: "11,90 T", mape: "6,09%", r2: "97,07%", highlight: true },
  { scope: "Hujan Lebat (>= 20 mm, n=1.408)", model: "Rata-rata Kecamatan x Hari", mae: "16,36 T", mape: "7,62%", r2: "95,05%", highlight: false },
  { scope: "Hujan Lebat (>= 20 mm, n=1.408)", model: "Stacking Regressor (Aeterna AI)", mae: "12,41 T", mape: "6,14%", r2: "97,09%", highlight: true },
  { scope: "Puncak Aktual > 400 T (n=273)", model: "Stacking Regressor (Aeterna AI)", mae: "23,64 T", mape: "5,20%", r2: "19,65%", highlight: false },
  { scope: "Dalam 1 Kecamatan: Cengkareng (n=184)", model: "Stacking Regressor (Aeterna AI)", mae: "26,27 T", mape: "5,79%", r2: "20,52%", highlight: false },
];

export default function TransparencyPage() {
  return (
    <div className="page-content">
      <div className="page-shell" style={{ gap: 28 }}>
        <header className="page-header-bar">
          <div>
            <span className="page-kicker">Transparansi Sistem · Prototipe Proof-of-Concept (PoC)</span>
            <h1 className="page-title">Sumber Data, Logika P50/P90, &amp; Keterbatasan Model</h1>
            <p className="page-subtitle">
              Dokumentasi terbuka agar juri, auditor teknis, maupun calon mitra dapat memeriksa asal data, rumus penentuan armada, serta batas klaim prototipe ini.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Buka Simulasi Dasbor
            </Link>
            <Link href="/" className="btn btn-sm">
              Kembali ke Beranda
            </Link>
          </div>
        </header>

        {/* Peringatan Status Sistem (Jelas: PoC pada Data Simulasi) */}
        <div
          role="status"
          style={{
            background: "var(--banner-warn-bg)",
            border: "1px solid var(--banner-warn-border)",
            borderRadius: "var(--radius-md)",
            padding: "14px 16px",
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          <ShieldAlert size={18} style={{ color: "var(--accent-orange)", flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ color: "var(--banner-warn-title)" }}>
              Status Saat Ini: Prototipe Demonstrasi (Proof-of-Concept Interaktif)
            </strong>
            <div style={{ color: "var(--banner-warn-text)", marginTop: 2 }}>
              Website ini adalah prototipe interaktif berbasis data simulasi mandiri 44 kecamatan (2024-2025) yang mengacu angka agregat data publik DLH DKI Jakarta.
              DLH tidak memberikan dataset internal, sistem belum terhubung ke jembatan timbang aktual, belum memiliki MoU atau kesepakatan pilot dengan pihak mana pun, dan belum terintegrasi langsung ke lingkungan produksi Netra Runtime.
            </div>
          </div>
        </div>

        {/* Status API & Endpoint Publik */}
        <section aria-labelledby="api-status-heading" style={{ paddingTop: 4 }}>
          <h2 id="api-status-heading" style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 8px" }}>
            Status Koneksi API &amp; Titik Verifikasi Teknis
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 10px", lineHeight: 1.6 }}>
            Pemeriksaan metrik simulasi, asumsi konfigurasi, serta aturan P10/P50/P90 juga dapat diakses langsung dalam format JSON pada backend API melalui endpoint{" "}
            <code style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>GET /api/v1/metrics</code>,{" "}
            <code style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>GET /api/v1/assumptions</code>, dan{" "}
            <code style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>GET /status</code>.
          </p>
          <HomeLiveStatus />
        </section>

        {/* 1. Sumber Data Publik & Penjelasan Baseline 8.445,6 vs Perkiraan 2025 */}
        <section
          aria-labelledby="sumber-data-heading"
          style={{ paddingTop: 22, borderTop: "1px solid var(--border-primary)", display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div>
            <span className="page-kicker">1. Asal Data &amp; Kalibrasi Awal</span>
            <h2 id="sumber-data-heading" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <Database size={17} style={{ color: "var(--accent-blue)" }} />
              Acuan Data Publik DLH DKI Jakarta &amp; Batas Penggunaan
            </h2>
          </div>

          <div style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.65, display: "flex", flexDirection: "column", gap: 8 }}>
            <div>
              <strong style={{ color: "var(--text-heading)" }}>1) Proporsi 6 Wilayah (3.083.435 T/thn · 8.445,6 T/hr):</strong> diambil dari{" "}
              <em>Rekap Publik Timbulan Sampah per Wilayah DKI Jakarta</em> (rujukan publikasi 2021/2022) karena menyediakan pembagian resmi lintas 6 wilayah administrasi.
              <span style={{ display: "block", marginTop: 3, color: "var(--text-muted)", fontSize: 12.5 }}>
                Catatan selisih tahun: perkiraan timbulan sampah DKI Jakarta pada tahun lebih baru (2025) dapat mencapai kisaran ±8.929 hingga 10.400 ton/hari. Karena itu, angka 8.445,6 T/hari dipakai sebatas patokan proporsi awal prototipe dan wajib dikalibrasi ulang memakai log jembatan timbang harian aktual saat tahap uji coba (pilot).
              </span>
            </div>
            <div>
              <strong style={{ color: "var(--text-heading)" }}>2) Rentang Armada (1.600-1.700 unit, default tampilan 1.650 unit):</strong> mengacu paparan publik pembahasan Pansus Pengelolaan Sampah DPRD DKI Jakarta (Oktober 2026), gabungan armada besar, sedang, dan kecil.
            </div>
            <div>
              <strong style={{ color: "var(--text-heading)" }}>3) SDM Lapangan (12.881 PJLP / 95,85%):</strong> mengacu Publikasi Statistik Kepegawaian DLH DKI Jakarta (posisi eksisting s.d. Desember 2025).
            </div>
            <div>
              <strong style={{ color: "var(--text-heading)" }}>4) Deret Harian 44 Kecamatan (2024-2025):</strong> adalah dataset simulasi yang disusun mandiri (memakai pola musiman zona, efek hujan, dan derau Gaussian sigma = 7,5% dari rata-rata normal), bukan catatan penimbangan resmi per kecamatan.
            </div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Wilayah</th>
                  <th className="num">Kecamatan</th>
                  <th className="num">Timbulan Tahunan (Publik)</th>
                  <th className="num">Timbulan Harian (Publik)</th>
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
        </section>

        {/* 2. White-Box Formula P50/P90 & Ritase */}
        <section
          aria-labelledby="logika-p90-heading"
          style={{ paddingTop: 22, borderTop: "1px solid var(--border-primary)", display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div>
            <span className="page-kicker">2. Transparansi Logika Keputusan (White-Box)</span>
            <h2 id="logika-p90-heading" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <Calculator size={17} style={{ color: "var(--accent-green)" }} />
              Rumus Perhitungan Kebutuhan Truk, P50/P90, &amp; Asumsi Ritase
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65 }}>
            <div style={{ paddingBottom: 12, borderBottom: "1px solid var(--border-primary)" }}>
              <div style={{ fontWeight: 700, color: "var(--text-heading)", marginBottom: 4 }}>Aturan Pemilihan P50 vs P90</div>
              <p style={{ margin: 0 }}>
                Prediksi titik <code style={{ fontFamily: "var(--font-mono)" }}>P50</code> berasal dari model Stacking Regressor ditambah perkiraan timbulan event tipikal.
                Batas atas <code style={{ fontFamily: "var(--font-mono)" }}>P90</code> dihitung dari kuantil residual validasi kronologis per tipe zona (sekitar +8,4% s.d. +13,4% di atas P50) ditambah batas maksimum event.
                Suatu kecamatan-hari otomatis memakai <strong>P90</strong> apabila: <code style={{ fontFamily: "var(--font-mono)" }}>P90 &gt; 1,12 x rata-rata normal</code>, ATAU curah hujan &gt;= 20 mm, ATAU ada event aktif, ATAU alokasi armada 0 unit. Kondisi di luar itu memakai <strong>P50</strong>.
              </p>
            </div>

            <div style={{ paddingBottom: 12, borderBottom: "1px solid var(--border-primary)" }}>
              <div style={{ fontWeight: 700, color: "var(--text-heading)", marginBottom: 4 }}>Rumus Truk &amp; Penjelasan Baseline 6 T x 1 Rit</div>
              <p style={{ margin: 0 }}>
                Rumus tiap baris: <code style={{ fontFamily: "var(--font-mono)" }}>kebutuhan_truk = ceil(volume_basis / (kapasitas_ton x ritase))</code>.
                Nilai awal <strong>6 T x 1 rit/hari</strong> dipakai sebagai <em>baseline konservatif kondisi antrean padat menuju TPST</em> dan <strong>tidak dikunci oleh sistem</strong>. Untuk kendaraan compactor atau rute jarak pendek kawasan B2B (2 rit/hari atau lebih), operator dapat langsung mengubah angka kapasitas maupun ritase di Dasbor atau memakai tombol uji cepat 1,5 rit dan 2,0 rit.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Metrik Evaluasi pada Data Simulasi */}
        <section
          aria-labelledby="metrik-simulasi-heading"
          style={{ paddingTop: 22, borderTop: "1px solid var(--border-primary)", display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div>
            <span className="page-kicker">3. Hasil Uji Model (Data Simulasi, Bukan Lapangan)</span>
            <h2 id="metrik-simulasi-heading" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <FileCheck2 size={17} style={{ color: "var(--accent-green)" }} />
              Evaluasi Uji Kronologis Simulasi (Jul-Des 2025, n=8.096)
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "6px 0 0", lineHeight: 1.6 }}>
              Seluruh metrik berikut diuji pada data simulasi mandiri (dengan batas derau teoretis MAE ±11,49 T dari Gaussian sigma=7,5%). Nilai R² tinggi (97,07%) mencerminkan varian lintas 44 kecamatan dari skala kecil (Kepulauan Seribu) hingga besar (Cengkareng); pada evaluasi dalam 1 kecamatan yang sama atau hari puncak &gt;400 T, R² lebih rendah (19,65%-20,52%) dan cakupan empiris batas atas P90 mencapai 86,81%.
            </p>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cakupan Uji (Data Simulasi)</th>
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
        </section>

        {/* 4. Keterbatasan dan Asumsi */}
        <section
          aria-labelledby="keterbatasan-heading"
          style={{ paddingTop: 22, borderTop: "1px solid var(--border-primary)", display: "flex", flexDirection: "column", gap: 10 }}
        >
          <div>
            <span className="page-kicker">4. Keterbatasan dan Asumsi</span>
            <h2 id="keterbatasan-heading" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={17} style={{ color: "var(--accent-orange)" }} />
              Batasan Teknis, Data, dan Rencana Pengujian Selanjutnya
            </h2>
          </div>

          <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.65 }}>
            <li>
              <strong style={{ color: "var(--text-heading)" }}>Data simulasi vs lapangan aktual:</strong> seluruh prediksi 44 kecamatan dan metrik evaluasi berasal dari data simulasi mandiri yang dijangkarkan ke angka publik 2021/2022 (8.445,6 T/hari), bukan catatan timbangan aktual harian.
            </li>
            <li>
              <strong style={{ color: "var(--text-heading)" }}>Pengamatan awal Bantargebang:</strong> estimasi visual ±300 truk di sekitar TPST Bantargebang (dengan akses area operasional yang dibatasi) adalah konteks awal non-formal, bukan audit statistik operasional TPST.
            </li>
            <li>
              <strong style={{ color: "var(--text-heading)" }}>Asumsi armada, relokasi, &amp; event:</strong> pembagian 1.650 unit armada awal per kecamatan mengikuti proporsi beban harian dan belum membaca posisi GPS truk real-time atau kontrak wilayah terikat; nilai timbulan event (0,5-1,2 kg/pengunjung) merupakan asumsi yang bisa diedit operator.
            </li>
            <li>
              <strong style={{ color: "var(--text-heading)" }}>Pengujian perangkat lunak &amp; Netra Runtime:</strong> 10 pengujian unit/integrasi API lulus di repositori pengembangan lokal (belum memakai runner CI publik), sedangkan pengujian inferensi di lingkungan Netra Runtime masih berstatus rencana tahap lanjutan (belum terintegrasi langsung).
            </li>
            <li>
              <strong style={{ color: "var(--text-heading)" }}>Status kemitraan saat ini:</strong> belum ada MoU, kesepakatan pilot, ataupun klien berbayar; implementasi nyata akan dimulai melalui pengajuan uji coba B2B/B2G dengan kalibrasi ulang jembatan timbang selama 4-8 minggu.
            </li>
          </ol>
        </section>

        <DataHonestyFooter />
      </div>
    </div>
  );
}
