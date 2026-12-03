import Link from "next/link";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CloudRain,
  Factory,
  Landmark,
  MapPinned,
  Minus,
  ShieldCheck,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import { DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import HomeBeforeAfterVisual from "@/app/components/HomeBeforeAfterVisual";
import HomeHowItWorksVisual from "@/app/components/HomeHowItWorksVisual";
import HomeAccumulationInteractive from "@/app/components/HomeAccumulationInteractive";
import HomeTechnicalDrawer from "@/app/components/HomeTechnicalDrawer";

const FIELD_PROBLEMS = [
  {
    icon: Truck,
    tone: "var(--accent-coral)",
    bg: "var(--accent-red-dim)",
    title: "Antrean Truk Menumpuk",
    desc: "Karena jadwal angkut seragam tiap hari, banyak armada datang di jam yang sama dan memicu antrean panjang.",
  },
  {
    icon: TrendingUp,
    tone: "var(--accent-orange)",
    bg: "var(--accent-orange-dim)",
    title: "Volume Sampah Terus Naik",
    desc: "Beban antarwilayah tidak merata sehingga area padat cepat kekurangan truk sementara area lain masih longgar.",
  },
  {
    icon: CloudRain,
    tone: "var(--accent-blue)",
    bg: "var(--accent-blue-dim)",
    title: "Lonjakan Sulit Ditebak",
    desc: "Hujan deras, akhir pekan, dan keramaian acara mengubah beban harian secara mendadak di luar kebiasaan rutin.",
  },
];

const COMPARISON_ROWS = [
  {
    aspect: "Saat besok hujan deras atau ada acara besar",
    manual: "Baru tahu setelah TPS penuh",
    generic: "Hanya menampilkan grafik perkiraan",
    aeterna: "Memberi peringatan angkut awal sejak H-1",
  },
  {
    aspect: "Menentukan jumlah armada harian",
    manual: "Memakai jumlah truk tetap tiap hari",
    generic: "Berhenti di angka perkiraan volume",
    aeterna: "Langsung menghitung jumlah truk & batas aman puncak",
  },
  {
    aspect: "Saat satu wilayah kekurangan truk",
    manual: "Sewa mendadak atau lembur kru",
    generic: "Tidak ada saran tindakan operasional",
    aeterna: "Menyarankan relokasi truk & simulasi tambah ritase 1-klik",
  },
  {
    aspect: "Mengirim tugas ke koordinator lapangan",
    manual: "Mengetik ulang jadwal secara manual",
    generic: "Harus membuka dashboard di laptop",
    aeterna: "Ringkasan siap tempel ke WhatsApp & ekspor CSV/Excel",
  },
  {
    aspect: "Menyesuaikan ukuran truk tiap pengelola",
    manual: "Ubah rumus hitungan secara manual",
    generic: "Angka asumsi dikunci sistem",
    aeterna: "Kapasitas truk, ritase, dan jumlah armada bebas diatur sendiri",
  },
];

const TARGET_USERS = [
  {
    segment: "B2B · Properti & Kawasan",
    title: "Pengelola Kawasan Mandiri",
    icon: Building2,
    tone: "var(--accent-green)",
    desc: "Perumahan terpadu, superblok, dan estate management yang ingin menjaga kawasan tetap bersih tanpa biaya lembur mendadak.",
    benefit: "Jadwal angkut tertata dan keluhan penghuni berkurang.",
  },
  {
    segment: "B2B · Industri & Acara",
    title: "Kawasan Industri & Venue",
    icon: Factory,
    tone: "var(--accent-blue)",
    desc: "Pengelola pabrik, stadion, dan area pameran yang sering menghadapi lonjakan sampah drastis saat kegiatan berlangsung.",
    benefit: "Siap armada ekstra sebelum acara selesai.",
  },
  {
    segment: "B2B · Operator Armada",
    title: "Kontraktor Kebersihan Swasta",
    icon: Truck,
    tone: "var(--accent-orange)",
    desc: "Penyedia jasa angkut sampah swasta yang menanggung langsung biaya bahan bakar, jam kerja kru, dan denda keterlambatan.",
    benefit: "Ritase lebih efisien dan armada tidak terbuang percuma.",
  },
  {
    segment: "B2G · Skala Kota",
    title: "Pemerintah & Dinas LH",
    icon: Landmark,
    tone: "var(--accent-green)",
    desc: "Koordinator kebersihan lintas kecamatan di Jakarta dan kota besar lain untuk pemerataan truk dan petugas lapangan.",
    benefit: "Satu layar pantauan untuk seluruh kecamatan.",
  },
];

export default function HomePage() {
  return (
    <div className="page-content">
      <div className="page-shell" style={{ gap: 24 }}>
        {/* 1. HERO BISNIS VISUAL: Apa Itu Aeterna AI? */}
        <section
          aria-label="Pengenalan Aeterna AI"
          className="grid grid-cols-1 xl:grid-cols-[1.08fr_1fr] gap-5 items-stretch"
        >
          <div className="card flex flex-col justify-between gap-6 h-full">
            <div>
              <span className="page-kicker">
                Perencana Armada Kebersihan Berbasis AI
              </span>
              <h1
                style={{
                  fontSize: "clamp(24px, 3vw, 32px)",
                  fontWeight: 700,
                  color: "var(--text-heading)",
                  letterSpacing: "-0.025em",
                  lineHeight: 1.2,
                  margin: "4px 0 14px",
                }}
              >
                Cegah Truk Sampah Mengantre dan TPS Meluap Sebelum Terjadi
              </h1>
              <p style={{ fontSize: 14.5, color: "var(--text-secondary)", lineHeight: 1.65, margin: "0 0 16px" }}>
                Aeterna AI membantu pengelola kawasan, kontraktor kebersihan, dan pemerintah kota menentukan jumlah truk, pembagian jam angkut, serta relokasi armada sebelum hujan deras atau keramaian datang.
              </p>

              {/* 3 Poin Visual Inti (Tanpa Angka Rumit) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-md)", padding: "10px 12px" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--accent-green)" }}>Antisipasi H-1</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 2 }}>Kosongkan TPS sebelum lonjakan tiba</div>
                </div>
                <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-md)", padding: "10px 12px" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--accent-blue)" }}>Jadwal 3 Shift</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 2 }}>Urai antrean truk di jam puncak</div>
                </div>
                <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-primary)", borderRadius: "var(--radius-md)", padding: "10px 12px" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--accent-orange)" }}>Siap WhatsApp</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 2 }}>Instruksi langsung ke tim lapangan</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link href="/dashboard" className="btn btn-primary w-full">
                  <ClipboardList size={16} />
                  Coba Simulasi Dasbor
                </Link>
                <a href="#cara-kerja-heading" className="btn w-full">
                  Lihat Cara Kerja
                </a>
              </div>

              {/* Akses Cepat 3 Skenario Presentasi */}
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, paddingTop: 10, borderTop: "1px solid var(--border-primary)" }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--text-muted)" }}>Uji Cepat Demo:</span>
                <Link href="/dashboard?skenario=hari_kerja_biasa" className="badge badge-success" style={{ textDecoration: "none" }}>
                  <Calendar size={11} /> Hari Biasa
                </Link>
                <Link href="/dashboard?skenario=hujan_lebat" className="badge badge-info" style={{ textDecoration: "none" }}>
                  <CloudRain size={11} /> Hujan Deras
                </Link>
                <Link href="/dashboard?skenario=libur_nataru" className="badge badge-warning" style={{ textDecoration: "none" }}>
                  <Users size={11} /> Libur Nataru
                </Link>
              </div>
            </div>
          </div>

          <HomeBeforeAfterVisual />
        </section>

        {/* 2. KENAPA MASALAH INI NYATA? (Pengamatan Awal di Sekitar TPST Bantargebang) */}
        <section aria-labelledby="masalah-heading" className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <span className="page-kicker">Latar Belakang Masalah Nyata</span>
              <h2 id="masalah-heading" style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <MapPinned size={18} style={{ color: "var(--accent-green)" }} />
                Pengamatan Awal di Sekitar TPST Bantargebang (±300 Truk, Akses Dibatasi)
              </h2>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
                Pengamatan awal dilakukan di sekitar kawasan TPST Bantargebang (terpantau sekitar 300 truk; akses ke dalam area operasional dibatasi). Tiga kendala utama yang muncul saat itu menjadi fokus solusi Aeterna AI.
              </p>
            </div>
            <span className="badge badge-neutral">Pengamatan Awal</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {FIELD_PROBLEMS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-primary)",
                    borderRadius: "var(--radius-md)",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "var(--radius-md)",
                      background: item.bg,
                      color: item.tone,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 style={{ fontSize: 15.5, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                    {item.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. CARA KERJA AETERNA AI (4 Langkah Visual Interaktif) */}
        <HomeHowItWorksVisual />

        {/* 4. KEUNGGULAN DIBANDING CARA LAMA & DASHBOARD BIASA */}
        <section aria-labelledby="keunggulan-heading" className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <span className="page-kicker">Keunggulan Produk</span>
              <h2 id="keunggulan-heading" style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldCheck size={18} style={{ color: "var(--accent-green)" }} />
                Kenapa Memilih Aeterna AI Dibanding Cara Lama?
              </h2>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
                Sistem lain berhenti di grafik laporan. Aeterna AI langsung memberi rencana truk dan langkah mitigasi yang bisa dikerjakan hari itu juga.
              </p>
            </div>
          </div>

          <div className="table-scroll">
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

        {/* 5. SIAPA PENGGUNA AETERNA AI? (Model Bisnis B2B -> B2G) */}
        <section aria-labelledby="pengguna-heading" className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <span className="page-kicker">Target Pengguna &amp; Arah Bisnis</span>
              <h2 id="pengguna-heading" style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
                Siapa Saja yang Bisa Memakai Aeterna AI?
              </h2>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
                Dirancang agar bisa langsung dipakai oleh pengelola swasta (B2B) dengan proses izin cepat, lalu berkembang ke skala pemerintah kota (B2G).
              </p>
            </div>
            <span className="badge badge-info">Skema B2B ke B2G</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            {TARGET_USERS.map((user) => {
              const Icon = user.icon;
              return (
                <article
                  key={user.title}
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
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: user.tone, textTransform: "uppercase" }}>
                        {user.segment}
                      </span>
                      <Icon size={18} style={{ color: user.tone, flexShrink: 0 }} />
                    </div>
                    <h3 style={{ fontSize: 15.5, fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                      {user.title}
                    </h3>
                    <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
                      {user.desc}
                    </p>
                  </div>

                  <div
                    style={{
                      padding: "8px 10px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-card)",
                      border: "1px solid var(--border-primary)",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--text-heading)",
                    }}
                  >
                    {user.benefit}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Alur Adopsi Bisnis (Visual Strip) */}
          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-3"
            style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border-primary)" }}
          >
            <div style={{ padding: "10px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)", border: "1px solid var(--border-primary)" }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--accent-green)" }}>Tahap 1 · Pilot Kawasan B2B</div>
              <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }}>
                Uji langsung di pengelola kawasan dan kontraktor swasta dengan izin cepat.
              </div>
            </div>
            <div style={{ padding: "10px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)", border: "1px solid var(--border-primary)" }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--accent-blue)" }}>Tahap 2 · Kalibrasi Data Nyata</div>
              <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }}>
                Hubungkan log timbangan harian selama 4–8 minggu agar prediksi makin presisi.
              </div>
            </div>
            <div style={{ padding: "10px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)", border: "1px solid var(--border-primary)" }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--accent-orange)" }}>Tahap 3 · Ekspansi Skala Kota</div>
              <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 3 }}>
                Integrasi lintas kecamatan untuk Dinas Lingkungan Hidup dan ekosistem Smart City.
              </div>
            </div>
          </div>
        </section>

        {/* 6. VISUALISASI RITME HARIAN TPS (Sederhana & Interaktif) */}
        <HomeAccumulationInteractive />

        {/* 7. PANEL LIPAT DETAIL TEKNIS & TRANSPARANSI DATA */}
        <HomeTechnicalDrawer />

        <DataHonestyFooter />
      </div>
    </div>
  );
}
