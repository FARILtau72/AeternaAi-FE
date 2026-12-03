import { Newspaper, Calendar, ArrowUpRight, AlertTriangle } from "lucide-react";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import { resolveBackendConfig } from "@/app/lib/env";
import type { NewsArticle } from "@/app/lib/types";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const { baseUrl: API_URL, apiKey: API_KEY } = resolveBackendConfig();

  let news: NewsArticle[] = [];
  let isFallback = false;

  const fallbackData: NewsArticle[] = [
    {
      title: "DKI Uji Coba Penarikan Retribusi Sampah Pelayanan Kebersihan Harian",
      source: "Antara News (Cadangan Lokal)",
      url: "https://www.antaranews.com/tag/sampah-jakarta",
      date_fetched: new Date().toISOString().slice(0, 10),
      summary:
        "Pemprov DKI Jakarta menyiapkan uji coba layanan retribusi kebersihan rumah tangga untuk menekan volume sampah harian.",
    },
    {
      title: "Fasilitas RDF Plant Rorotan Ditargetkan Menekan Beban TPST Bantargebang",
      source: "Antara News (Cadangan Lokal)",
      url: "https://www.antaranews.com/berita/4575750/wika-rdf-plant-rorotan-akan-jadi-fasilitas-pengolahan-sampah-terbesar",
      date_fetched: new Date().toISOString().slice(0, 10),
      summary:
        "Pengolahan sampah RDF Rorotan diarahkan mengurangi ketergantungan pengangkutan langsung ke TPST Bantargebang.",
    },
    {
      title: "Catatan Demo Day: Data Operasional DLH & Pilot Kalibrasi Lapangan",
      source: "Aeterna AI",
      url: "/dashboard",
      date_fetched: new Date().toISOString().slice(0, 10),
      summary:
        "Model prediksi di dashboard memakai data simulasi terkalibrasi; akurasi lapangan menunggu integrasi data timbangan resmi DLH.",
    },
  ];

  try {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (API_KEY) headers["x-api-key"] = API_KEY;

    const res = await fetch(`${API_URL}/api/v1/news`, {
      headers,
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });

    if (!res.ok) throw new Error(`API error: ${res.status}`);

    let fetchedData = (await res.json()) as NewsArticle[] | { data?: NewsArticle[] };
    if (!Array.isArray(fetchedData) && Array.isArray(fetchedData.data)) {
      fetchedData = fetchedData.data;
    }
    if (!Array.isArray(fetchedData) || fetchedData.length === 0) {
      throw new Error("Format data berita kosong");
    }

    news = fetchedData;
  } catch (err: unknown) {
    console.warn(
      "Gagal mengambil berita dari API backend, memakai fallback lokal:",
      err instanceof Error ? err.message : String(err)
    );
    news = fallbackData;
    isFallback = true;
  }

  return (
    <div className="page-content">
      <div className="page-shell">
        <header className="page-header-bar">
          <div>
            <span className="page-kicker">Pantauan Publik &amp; Kebijakan</span>
            <h1 className="page-title">Berita &amp; Update Persampahan Jakarta</h1>
            <p className="page-subtitle">
              Umpan berita persampahan DKI Jakarta dari backend FastAPI dengan arsip cadangan lokal saat luring.
            </p>
          </div>
          <span className="badge badge-success">
            <Newspaper size={13} /> {news.length} Berita Tersedia
          </span>
        </header>

        <DataHonestyBanner />

        {isFallback && (
          <div
            role="status"
            style={{
              background: "var(--banner-warn-bg)",
              border: "1px solid var(--banner-warn-border)",
              borderRadius: "var(--radius-md)",
              padding: "12px 16px",
              fontSize: 13,
              color: "var(--banner-warn-title)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>Mode Fallback Lokal:</strong> API berita backend tidak dapat diakses, menampilkan arsip cadangan.
            </span>
          </div>
        )}

        <section aria-label="Daftar berita persampahan" className="news-grid">
          {news.map((item, i) => {
            const dateStr = item.date_fetched || item.date || item.published_at;
            let displayDate = dateStr;
            if (dateStr) {
              try {
                const d = new Date(dateStr);
                if (!isNaN(d.getTime())) {
                  displayDate = d.toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  });
                }
              } catch {
                // keep original string
              }
            }

            const isExternal = Boolean(item.url?.startsWith("http"));

            return (
              <a
                key={i}
                href={item.url || "/dashboard"}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="news-card"
              >
                <div className="news-source">{item.source || "Berita Update"}</div>
                <h2 className="news-title">{item.title || "Tanpa Judul"}</h2>
                <p className="news-summary" style={{ margin: 0 }}>
                  {item.summary || item.description || "Tidak ada ringkasan."}
                </p>
                <div className="news-footer">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <Calendar size={12} />
                    {displayDate || "Terbaru"}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--accent-green)", fontWeight: 600 }}>
                    {isExternal ? "Buka Sumber" : "Buka Dasbor"}
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </a>
            );
          })}
        </section>

        <DataHonestyFooter />
      </div>
    </div>
  );
}
