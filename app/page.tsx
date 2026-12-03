import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  CloudRain,
  Minus,
  Users,
} from "lucide-react";
import { DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import HomeBeforeAfterVisual from "@/app/components/HomeBeforeAfterVisual";
import HomeHowItWorksVisual from "@/app/components/HomeHowItWorksVisual";
import HomeAccumulationInteractive from "@/app/components/HomeAccumulationInteractive";
import HomeTechnicalDrawer from "@/app/components/HomeTechnicalDrawer";

const FIELD_PROBLEMS = [
  {
    num: "01",
    title: "Antrean truk menumpuk di jam yang sama",
    desc: "Karena jadwal angkut seragam tiap hari, banyak armada berangkat bersamaan di jam padat dan memicu antrean panjang.",
  },
  {
    num: "02",
    title: "Volume sampah antarwilayah tidak merata",
    desc: "Area padat cepat kekurangan truk sementara wilayah lain masih memiliki armada longgar yang belum teralokasi optimal.",
  },
  {
    num: "03",
    title: "Lonjakan mendadak sulit ditebak",
    desc: "Hujan deras, akhir pekan, dan keramaian acara mengubah beban harian secara drastis di luar pola rutin.",
  },
];

const COMPARISON_ROWS = [
  {
    aspect: "Menghadapi hujan deras & acara besar",
    manual: "Baru tahu setelah TPS penuh",
    generic: "Hanya menampilkan grafik perkiraan",
    aeterna: "Peringatan angkut awal sejak H-1",
  },
  {
    aspect: "Menentukan jumlah armada harian",
    manual: "Jumlah truk tetap tiap hari",
    generic: "Berhenti di angka perkiraan tonase",
    aeterna: "Langsung hitung jumlah truk & batas aman puncak",
  },
  {
    aspect: "Saat satu wilayah kekurangan truk",
    manual: "Sewa mendadak atau lembur kru",
    generic: "Tidak ada saran tindakan",
    aeterna: "Simulasi relokasi truk & uji tambah ritase 1-klik",
  },
  {
    aspect: "Mengirim tugas ke koordinator lapangan",
    manual: "Rekap dan ketik ulang manual",
    generic: "Harus membuka dashboard di laptop",
    aeterna: "Ringkasan siap salin WhatsApp & ekspor CSV/Excel",
  },
  {
    aspect: "Menyesuaikan ukuran truk tiap pengelola",
    manual: "Ubah rumus manual di spreadsheet",
    generic: "Angka asumsi dikunci sistem",
    aeterna: "Kapasitas ton, ritase, dan jumlah armada bebas diatur",
  },
];

const TARGET_USERS = [
  {
    segment: "B2B · Properti & Kawasan",
    title: "Pengelola Kawasan Mandiri",
    desc: "Perumahan terpadu, superblok, dan estate management yang ingin menjaga kawasan tetap bersih tanpa biaya lembur truk mendadak.",
  },
  {
    segment: "B2B · Industri & Acara",
    title: "Kawasan Industri & Pengelola Venue",
    desc: "Pabrik, stadion, dan area pameran yang kerap menghadapi lonjakan sampah drastis saat kegiatan besar berlangsung.",
  },
  {
    segment: "B2B · Operator Armada",
    title: "Kontraktor Kebersihan Swasta",
    desc: "Penyedia jasa pengangkutan swasta yang menanggung langsung biaya bahan bakar, jam lembur kru, dan penalti keterlambatan.",
  },
  {
    segment: "B2G · Skala Kota",
    title: "Pemerintah & Dinas Lingkungan Hidup",
    desc: "Koordinator kebersihan lintas kecamatan di Jakarta dan kota besar lain untuk pemerataan truk serta penjadwalan petugas lapangan.",
  },
];

export default function HomePage() {
  return (
    <div className="page-content">
      <div className="page-shell" style={{ gap: 40, paddingTop: 6 }}>
        {/* 1. HERO TERBUKA (Teks Langsung di Kanvas + 1 Panel Visual Interaktif di Kanan) */}
        <section
          aria-label="Pengenalan Aeterna AI"
          className="grid grid-cols-1 xl:grid-cols-[1.05fr_1fr] gap-8 items-center"
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <span className="page-kicker">Prototipe Perencana Armada Kebersihan Berbasis AI</span>
              <h1
                style={{
                  fontSize: "clamp(28px, 3.6vw, 40px)",
                  fontWeight: 700,
                  color: "var(--text-heading)",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.15,
                  margin: "6px 0 14px",
                }}
              >
                Bantu cegah truk sampah mengantre dan TPS meluap sebelum terjadi.
              </h1>
              <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.7, margin: 0, maxWidth: 560 }}>
                Aeterna AI (prototipe simulasi berbasis angka publik DKI Jakarta) membantu pengelola kawasan, kontraktor kebersihan, dan pengelola kota mensimulasikan kebutuhan truk, pembagian shift angkut, serta skenario relokasi armada sebelum hujan deras atau acara ramai datang.
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <Link href="/dashboard" className="btn btn-primary">
                <ClipboardList size={16} />
                Buka Simulasi Dasbor
              </Link>
              <a href="#cara-kerja-heading" className="btn">
                Lihat Cara Kerja
              </a>
            </div>

            {/* Pintasan Skenario Demo Minimalis */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "8px 16px",
                paddingTop: 14,
                borderTop: "1px solid var(--border-primary)",
                fontSize: 12.5,
              }}
            >
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Coba langsung:</span>
              <Link href="/dashboard?skenario=hari_kerja_biasa" style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--accent-green)", textDecoration: "none", fontWeight: 600 }}>
                <Calendar size={13} /> Hari Biasa
              </Link>
              <Link href="/dashboard?skenario=hujan_lebat" style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--accent-blue)", textDecoration: "none", fontWeight: 600 }}>
                <CloudRain size={13} /> Hujan Lebat 45 mm
              </Link>
              <Link href="/dashboard?skenario=libur_nataru" style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--accent-orange)", textDecoration: "none", fontWeight: 600 }}>
                <Users size={13} /> Libur Nataru
              </Link>
            </div>
          </div>

          <HomeBeforeAfterVisual />
        </section>

        {/* 2. LATAR BELAKANG MASALAH: Editorial Split Tanpa Card */}
        <section
          aria-labelledby="masalah-heading"
          className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.35fr] gap-8 items-start"
          style={{ paddingTop: 32, borderTop: "1px solid var(--border-primary)" }}
        >
          <div>
            <span className="page-kicker">Pengamatan Awal</span>
            <h2
              id="masalah-heading"
              style={{
                fontSize: "clamp(20px, 2.4vw, 24px)",
                fontWeight: 700,
                color: "var(--text-heading)",
                margin: "0 0 10px",
                letterSpacing: "-0.015em",
                lineHeight: 1.3,
              }}
            >
              Pengamatan awal di sekitar TPST Bantargebang (±300 truk, akses dibatasi)
            </h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.65, margin: 0 }}>
              Dari pengamatan awal di sekitar kawasan TPST Bantargebang (estimasi visual ±300 truk, akses area operasional dibatasi) serta percakapan singkat di sekitar lokasi, terlihat bahwa jadwal angkut statis belum cukup menghadapi lonjakan harian. Catatan ini menjadi konteks awal lapangan, bukan validasi formal.
            </p>
          </div>

          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
            {FIELD_PROBLEMS.map((item, idx) => (
              <li
                key={item.num}
                style={{
                  display: "grid",
                  gridTemplateColumns: "36px 1fr",
                  gap: 12,
                  padding: idx === 0 ? "0 0 18px" : "18px 0",
                  borderBottom: idx < FIELD_PROBLEMS.length - 1 ? "1px solid var(--border-primary)" : "none",
                }}
              >
                <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-green)", paddingTop: 2 }}>
                  {item.num}
                </span>
                <div>
                  <h3 style={{ fontSize: 15.5, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 4px" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. CARA KERJA AETERNA AI (4 Langkah Interaktif Terbuka) */}
        <HomeHowItWorksVisual />

        {/* 4. KEUNGGULAN DIBANDING CARA LAMA (Tabel Booktabs Terbuka Tanpa Card) */}
        <section aria-labelledby="keunggulan-heading" style={{ paddingTop: 32, borderTop: "1px solid var(--border-primary)" }}>
          <div style={{ maxWidth: 660, marginBottom: 20 }}>
            <span className="page-kicker">Keunggulan Produk</span>
            <h2
              id="keunggulan-heading"
              style={{ fontSize: "clamp(20px, 2.4vw, 24px)", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px", letterSpacing: "-0.015em" }}
            >
              Mengapa berbeda dari cara manual dan dashboard biasa?
            </h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", margin: 0, lineHeight: 1.6 }}>
              Laporan biasa berhenti di angka tonase. Aeterna AI menerjemahkannya langsung menjadi rencana armada yang bisa dikerjakan hari itu juga.
            </p>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Kebutuhan Operasional</th>
                  <th>Cara Manual / Excel</th>
                  <th>Dashboard Grafik Biasa</th>
                  <th style={{ color: "var(--accent-green)" }}>Aeterna AI</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect}>
                    <td style={{ fontWeight: 700, color: "var(--text-heading)" }}>{row.aspect}</td>
                    <td style={{ color: "var(--text-muted)" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Minus size={13} /> {row.manual}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{row.generic}</td>
                    <td style={{ background: "var(--table-highlight-bg)", fontWeight: 600, color: "var(--text-heading)" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                        <CheckCircle2 size={15} style={{ color: "var(--accent-green)", flexShrink: 0 }} />
                        {row.aeterna}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. SIAPA PENGGUNA AETERNA AI? (Direktori Editorial 2x2 Tanpa Card + Garis Alur Bisnis) */}
        <section aria-labelledby="pengguna-heading" style={{ paddingTop: 32, borderTop: "1px solid var(--border-primary)" }}>
          <div style={{ maxWidth: 680, marginBottom: 24 }}>
            <span className="page-kicker">Target Pengguna &amp; Arah Bisnis</span>
            <h2
              id="pengguna-heading"
              style={{ fontSize: "clamp(20px, 2.4vw, 24px)", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px", letterSpacing: "-0.015em" }}
            >
              Siapa yang bisa memanfaatkan Aeterna AI?
            </h2>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", margin: 0, lineHeight: 1.6 }}>
              Arah pengembangan dimulai dari segmen swasta (B2B) agar proses uji coba lebih cepat, lalu membuka peluang penerapan skala kota (B2G).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
            {TARGET_USERS.map((user) => (
              <div
                key={user.title}
                style={{
                  paddingBottom: 18,
                  borderBottom: "1px solid var(--border-primary)",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--accent-green)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                  {user.segment}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  {user.title}
                </h3>
                <p style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
                  {user.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Alur Tahap Rencana Bisnis (Typographic Strip Tanpa Kotak) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ marginTop: 24 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)" }}>01 · Uji Coba Terbatas B2B (Belum Ada MoU)</div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Mengajukan validasi fitur kepada calon mitra pengelola kawasan dan kontraktor swasta yang menanggung biaya BBM dan lembur.
              </p>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)" }}>02 · Kalibrasi Data Aktual</div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Bila disetujui, menghubungkan catatan jembatan timbang harian selama 4-8 minggu untuk mengkalibrasi ulang kuantil P90.
              </p>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)" }}>03 · Penjajakan B2G &amp; Netra Runtime</div>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.55 }}>
                Menjajaki integrasi skala kota (B2G) serta menguji inferensi pada lingkungan Netra Runtime sebagai langkah lanjutan.
              </p>
            </div>
          </div>
        </section>

        {/* 6. VISUALISASI RITME HARIAN TPS (Terbuka & Interaktif) */}
        <HomeAccumulationInteractive />

        {/* 7. DETAIL TEKNIS & TRANSPARANSI DATA (Lipat Minimalis) */}
        <HomeTechnicalDrawer />

        <DataHonestyFooter />
      </div>
    </div>
  );
}
