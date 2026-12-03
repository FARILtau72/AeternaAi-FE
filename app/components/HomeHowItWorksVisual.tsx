"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CloudRain,
  Clock,
  Download,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Truck,
} from "lucide-react";

const WORKFLOW_STEPS = [
  {
    id: 0,
    stepLabel: "Langkah 1",
    title: "Baca Cuaca, Wilayah, & Acara",
    shortDesc: "Sistem membaca karakter wilayah, prakiraan hujan otomatis, dan jadwal keramaian kota.",
    plainBenefit: "Tidak perlu lagi mengira-ngira kapan sampah bakal melonjak saat musim hujan atau akhir pekan.",
    badge: "Input Otomatis",
  },
  {
    id: 1,
    stepLabel: "Langkah 2",
    title: "Hitung Kebutuhan Truk Aman",
    shortDesc: "Prakiraan timbulan langsung diubah menjadi jumlah truk, lengkap dengan cadangan untuk hari puncak.",
    plainBenefit: "Pengelola langsung tahu berapa armada yang dibutuhkan, bukan sekadar grafik angka tonase.",
    badge: "Anti Tekor Armada",
  },
  {
    id: 2,
    stepLabel: "Langkah 3",
    title: "Atur Shift & Relokasi Area",
    shortDesc: "Sistem membagi jam angkut Pagi, Siang, Malam dan menandai titik yang perlu dikosongkan sejak H-1.",
    plainBenefit: "Mengurangi truk datang bersamaan di satu jam puncak dan mencegah TPS meluap lebih dulu.",
    badge: "Urai Antrean Truk",
  },
  {
    id: 3,
    stepLabel: "Langkah 4",
    title: "Kirim ke Grup Lapangan",
    shortDesc: "Jadwal harian siap disalin ke WhatsApp koordinator atau diunduh sebagai laporan CSV dan Excel.",
    plainBenefit: "Tim lapangan bisa langsung bekerja tanpa harus belajar software rumit terlebih dahulu.",
    badge: "Siap Pakai 1 Klik",
  },
];

export default function HomeHowItWorksVisual() {
  const [activeStep, setActiveStep] = useState(0);
  const current = WORKFLOW_STEPS[activeStep];

  return (
    <section aria-labelledby="cara-kerja-heading" className="card">
      <div className="card-header" style={{ marginBottom: 16 }}>
        <div>
          <span className="page-kicker">Cara Kerja Aeterna AI</span>
          <h2 id="cara-kerja-heading" style={{ fontSize: 19, fontWeight: 700, color: "var(--text-heading)", margin: 0 }}>
            Empat Langkah Sederhana dari Kondisi Cuaca Sampai Jadwal Truk
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Klik tiap langkah di kiri untuk melihat tampilan cara kerja sistem di sebelah kanan.
          </p>
        </div>
        <Link href="/dashboard" className="btn btn-primary btn-sm">
          Coba Langsung di Dasbor
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.15fr] gap-5 items-stretch">
        {/* Daftar 4 Langkah Interaktif */}
        <div className="grid grid-cols-1 gap-2.5">
          {WORKFLOW_STEPS.map((step) => {
            const active = step.id === activeStep;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                aria-pressed={active}
                style={{
                  textAlign: "left",
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: "var(--radius-md)",
                  background: active ? "var(--accent-green-dim)" : "var(--bg-input)",
                  border: active ? "1.5px solid var(--accent-green)" : "1px solid var(--border-primary)",
                  cursor: "pointer",
                  transition: "border-color 0.16s ease, background-color 0.16s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: active ? "var(--accent-green)" : "var(--text-muted)", textTransform: "uppercase" }}>
                    {step.stepLabel}
                  </span>
                  <span className={`badge ${active ? "badge-success" : "badge-neutral"}`}>
                    {step.badge}
                  </span>
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: "var(--text-heading)" }}>
                  {step.title}
                </div>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "4px 0 0", lineHeight: 1.5 }}>
                  {step.shortDesc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Panel Visualisasi Pratinjau Langkah Aktif */}
        <div
          style={{
            background: "var(--surface-subtle)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-md)",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-green)", textTransform: "uppercase" }}>
                Ilustrasi {current.stepLabel}
              </span>
              <span className="badge badge-info">{current.badge}</span>
            </div>

            {activeStep === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { icon: MapPin, title: "Profil Wilayah", sub: "Pasar, permukiman, industri, & komersial", tone: "var(--accent-green)" },
                  { icon: CloudRain, title: "Prakiraan Cuaca", sub: "Pantau hujan otomatis harian dari Open-Meteo", tone: "var(--accent-blue)" },
                  { icon: Calendar, title: "Kalender Acara", sub: "Hari libur, akhir pekan, & keramaian kota", tone: "var(--accent-orange)" },
                ].map((box) => {
                  const Icon = box.icon;
                  return (
                    <div
                      key={box.title}
                      style={{
                        background: "var(--bg-card)",
                        border: "1px solid var(--border-primary)",
                        borderRadius: "var(--radius-md)",
                        padding: "14px 12px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <Icon size={20} style={{ color: box.tone }} />
                      <strong style={{ fontSize: 13.5, color: "var(--text-heading)" }}>{box.title}</strong>
                      <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>{box.sub}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {activeStep === 1 && (
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <ShieldCheck size={20} style={{ color: "var(--accent-green)" }} />
                  <strong style={{ fontSize: 14, color: "var(--text-heading)" }}>
                    Perhitungan Armada Memakai Batas Aman Saat Puncak
                  </strong>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: "var(--text-secondary)" }}>Hari Normal (Kebutuhan vs Armada)</span>
                      <strong style={{ color: "var(--accent-green)" }}>Armada Cukup (Surplus)</strong>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: "var(--bg-input)", overflow: "hidden" }}>
                      <div style={{ width: "78%", height: "100%", background: "var(--accent-green)" }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: "var(--text-secondary)" }}>Hujan Lebat (Tanpa Tambah Ritase)</span>
                      <strong style={{ color: "var(--accent-coral)" }}>Butuh Tambahan Ritase / Relokasi</strong>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: "var(--bg-input)", overflow: "hidden" }}>
                      <div style={{ width: "100%", height: "100%", background: "var(--accent-coral)" }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  { time: "Shift Pagi (05.00 - 11.00)", area: "Area pasar & permukiman padat", tag: "Prioritas 1", cls: "badge-critical" },
                  { time: "Shift Siang (11.00 - 17.00)", area: "Area perkantoran & komersial", tag: "Prioritas 2", cls: "badge-warning" },
                  { time: "Angkut Awal H-1 (Malam)", area: "Kosongkan TPS sebelum hujan deras besok", tag: "Cegah Meluap", cls: "badge-info" },
                ].map((item) => (
                  <div
                    key={item.time}
                    style={{
                      background: "var(--bg-card)",
                      border: "1px solid var(--border-primary)",
                      borderRadius: "var(--radius-sm)",
                      padding: "11px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>
                        <Clock size={14} style={{ color: "var(--accent-blue)" }} />
                        {item.time}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>{item.area}</div>
                    </div>
                    <span className={`badge ${item.cls}`}>{item.tag}</span>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 3 && (
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>
                    <MessageSquare size={16} style={{ color: "var(--accent-green)" }} />
                    Contoh Pesan Grup WhatsApp Koordinator
                  </span>
                  <span className="badge badge-success">Otomatis</span>
                </div>
                <div
                  style={{
                    background: "var(--bg-input)",
                    borderRadius: "var(--radius-sm)",
                    padding: "12px",
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    color: "var(--text-primary)",
                  }}
                >
                  <div><strong>Rencana Angkut Besok (Siaga Hujan)</strong></div>
                  <div>1. Kosongkan TPS zona padat lebih awal malam ini (H-1).</div>
                  <div>2. Tambah ritase sore untuk area dengan lonjakan tinggi.</div>
                  <div>3. Alihkan armada cadangan dari zona longgar ke titik prioritas.</div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12, color: "var(--text-secondary)" }}>
                  <span className="badge badge-neutral"><Send size={11} /> Salin ke WhatsApp</span>
                  <span className="badge badge-neutral"><Download size={11} /> Unduh CSV &amp; Excel</span>
                  <span className="badge badge-neutral"><Truck size={11} /> Sesuai Armada Sendiri</span>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: "var(--radius-sm)",
              background: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
              fontSize: 13,
              color: "var(--text-primary)",
              lineHeight: 1.55,
            }}
          >
            <strong style={{ color: "var(--accent-green)" }}>Manfaat Utama: </strong>
            {current.plainBenefit}
          </div>
        </div>
      </div>
    </section>
  );
}
