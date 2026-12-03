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
    num: "01",
    title: "Baca cuaca, wilayah, dan acara",
    shortDesc: "Sistem membaca karakter wilayah, prakiraan hujan otomatis, serta jadwal keramaian kota.",
    plainBenefit: "Tidak perlu lagi menebak dari insting saat hujan deras atau akhir pekan datang.",
  },
  {
    id: 1,
    num: "02",
    title: "Hitung kebutuhan truk dengan batas aman",
    shortDesc: "Prakiraan timbulan diubah langsung menjadi jumlah truk termasuk cadangan untuk hari puncak.",
    plainBenefit: "Pengelola langsung tahu berapa armada yang dibutuhkan, bukan sekadar grafik tonase.",
  },
  {
    id: 2,
    num: "03",
    title: "Bagi shift dan relokasi armada",
    shortDesc: "Jadwal dipecah ke shift Pagi, Siang, Malam dan menandai area yang perlu dikosongkan sejak H-1.",
    plainBenefit: "Mengurangi truk datang serentak di satu jam padat dan mencegah TPS meluap lebih dulu.",
  },
  {
    id: 3,
    num: "04",
    title: "Kirim instruksi ke grup lapangan",
    shortDesc: "Jadwal harian siap disalin ke grup WhatsApp koordinator atau diunduh ke format CSV dan Excel.",
    plainBenefit: "Tim lapangan bisa langsung bergerak tanpa harus belajar perangkat lunak rumit.",
  },
];

export default function HomeHowItWorksVisual() {
  const [activeStep, setActiveStep] = useState(0);
  const current = WORKFLOW_STEPS[activeStep];

  return (
    <section aria-labelledby="cara-kerja-heading" style={{ paddingTop: 32, borderTop: "1px solid var(--border-primary)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 12, marginBottom: 24 }}>
        <div style={{ maxWidth: 660 }}>
          <span className="page-kicker">Cara Kerja</span>
          <h2 id="cara-kerja-heading" style={{ fontSize: "clamp(20px, 2.4vw, 24px)", fontWeight: 700, color: "var(--text-heading)", margin: 0, letterSpacing: "-0.015em" }}>
            Empat langkah dari prakiraan cuaca sampai jadwal truk lapangan
          </h2>
        </div>
        <Link href="/dashboard" className="btn btn-sm">
          Buka Simulasi Dasbor
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 items-start">
        {/* Kiri: Daftar Langkah Editorial Tanpa Kotak Card */}
        <div style={{ display: "flex", flexDirection: "column" }}>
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
                  padding: "16px 0 16px 18px",
                  background: "transparent",
                  border: "none",
                  borderLeft: active ? "2.5px solid var(--accent-green)" : "2px solid var(--border-primary)",
                  borderBottom: "1px solid var(--border-primary)",
                  cursor: "pointer",
                  transition: "border-color 0.16s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: active ? "var(--accent-green)" : "var(--text-muted)",
                    }}
                  >
                    {step.num}
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: active ? "var(--text-heading)" : "var(--text-secondary)" }}>
                    {step.title}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "6px 0 0 26px", lineHeight: 1.55 }}>
                  {step.shortDesc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Kanan: Satu Kanvas Visual Interaktif untuk Langkah Terpilih */}
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-lg)",
            padding: "22px 24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 20,
            minHeight: 300,
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--accent-green)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 14 }}>
              Ilustrasi Langkah {current.num} · {current.title}
            </div>

            {activeStep === 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { icon: MapPin, title: "Profil Wilayah", sub: "Membedakan zona pasar, permukiman padat, industri, dan perkantoran.", tone: "var(--accent-green)" },
                  { icon: CloudRain, title: "Prakiraan Cuaca Harian", sub: "Membaca curah hujan otomatis dari Open-Meteo (dengan fallback bila luring).", tone: "var(--accent-blue)" },
                  { icon: Calendar, title: "Kalender Acara & Akhir Pekan", sub: "Mengantisipasi lonjakan keramaian pada hari libur dan acara besar.", tone: "var(--accent-orange)" },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        paddingBottom: idx < 2 ? 12 : 0,
                        borderBottom: idx < 2 ? "1px solid var(--border-primary)" : "none",
                      }}
                    >
                      <Icon size={18} style={{ color: item.tone, flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>{item.title}</div>
                        <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 2 }}>{item.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeStep === 1 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>
                  <ShieldCheck size={18} style={{ color: "var(--accent-green)" }} />
                  Kebutuhan armada dihitung memakai batas aman puncak
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}>
                      <span style={{ color: "var(--text-secondary)" }}>Hari normal</span>
                      <strong style={{ color: "var(--accent-green)" }}>Armada mencukupi (Surplus)</strong>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: "var(--bg-input)", overflow: "hidden" }}>
                      <div style={{ width: "76%", height: "100%", background: "var(--accent-green)" }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}>
                      <span style={{ color: "var(--text-secondary)" }}>Saat hujan lebat (sebelum tambah ritase)</span>
                      <strong style={{ color: "var(--accent-coral)" }}>Butuh ritase ekstra / relokasi</strong>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: "var(--bg-input)", overflow: "hidden" }}>
                      <div style={{ width: "100%", height: "100%", background: "var(--accent-coral)" }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {[
                  { time: "Shift Pagi (05.00 - 11.00)", area: "Area pasar & permukiman padat", tag: "Prioritas 1", cls: "badge-critical" },
                  { time: "Shift Siang (11.00 - 17.00)", area: "Area perkantoran & komersial", tag: "Prioritas 2", cls: "badge-warning" },
                  { time: "Angkut Awal H-1 (Malam)", area: "Kosongkan TPS sebelum hujan deras esok hari", tag: "Cegah Meluap", cls: "badge-info" },
                ].map((item, idx) => (
                  <div
                    key={item.time}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                      padding: "11px 0",
                      borderBottom: idx < 2 ? "1px solid var(--border-primary)" : "none",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>
                        <Clock size={14} style={{ color: "var(--accent-blue)" }} />
                        {item.time}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 2 }}>{item.area}</div>
                    </div>
                    <span className={`badge ${item.cls}`}>{item.tag}</span>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 3 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13.5, fontWeight: 700, color: "var(--text-heading)" }}>
                  <MessageSquare size={16} style={{ color: "var(--accent-green)" }} />
                  Contoh Pesan Grup WhatsApp Koordinator
                </div>
                <div
                  style={{
                    background: "var(--bg-input)",
                    borderRadius: "var(--radius-md)",
                    padding: "12px 14px",
                    fontSize: 12.5,
                    lineHeight: 1.65,
                    color: "var(--text-primary)",
                  }}
                >
                  <div><strong>Rencana Angkut Besok (Siaga Hujan)</strong></div>
                  <div>1. Kosongkan TPS zona padat lebih awal malam ini (H-1).</div>
                  <div>2. Tambah ritase sore untuk area dengan lonjakan tinggi.</div>
                  <div>3. Geser truk cadangan dari zona longgar ke titik prioritas.</div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12, color: "var(--text-secondary)" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Send size={12} /> Salin ke WhatsApp</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Download size={12} /> Unduh CSV &amp; Excel</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Truck size={12} /> Sesuai Armada Sendiri</span>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              paddingTop: 14,
              borderTop: "1px solid var(--border-primary)",
              fontSize: 13,
              color: "var(--text-secondary)",
              lineHeight: 1.55,
            }}
          >
            <strong style={{ color: "var(--text-heading)" }}>Dampak langsung: </strong>
            {current.plainBenefit}
          </div>
        </div>
      </div>
    </section>
  );
}
