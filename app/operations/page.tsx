import { Newspaper, Calendar, ArrowUpRight, AlertTriangle } from "lucide-react";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";
import type { NewsArticle } from "@/app/lib/types";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const API_URL = (process.env.API_URL || "http://127.0.0.1:8000").trim().replace(/\/+$/, "");
  const API_KEY = (process.env.API_KEY || "").trim();

  let news: NewsArticle[] = [];
  let isFallback = false;

  const fallbackData = [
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
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .news-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
          gap: clamp(12px, 3vw, 24px);
          margin-top: 16px;
        }
        @media (max-width: 480px) { .news-grid { grid-template-columns: 1fr; } }
        .news-card {
          transition: all 0.25s ease;
          border: 1px solid var(--border-primary);
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: clamp(14px, 3vw, 18px);
          display: flex;
          flex-direction: column;
          height: 100%;
          text-decoration: none;
          color: inherit;
        }
        .news-card:hover {
          transform: translateY(-3px);
          border-color: rgba(45, 212, 168, 0.5);
        }
        .news-source {
          display: inline-flex;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 700;
          color: var(--accent-blue);
          background: rgba(56, 189, 248, 0.1);
          padding: 3px 8px;
          border-radius: 100px;
          margin-bottom: 10px;
          align-self: flex-start;
        }
        .news-title {
          font-size: clamp(13px, 3vw, 15px);
          font-weight: 700;
          color: var(--text-heading);
          margin: 0 0 8px 0;
          line-height: 1.4;
        }
        .news-summary {
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.55;
          flex-grow: 1;
        }
        .news-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid var(--border-primary);
          font-size: 11px;
          color: var(--text-muted);
        }
      `,
        }}
      />

      <div
        className="page-header animate-fade-in"
        style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 10 }}
      >
        <div>
          <h1 style={{ color: "var(--accent-green)", fontSize: "clamp(16px, 4vw, 21px)", margin: 0 }}>
            Berita &amp; Update Persampahan Jakarta
          </h1>
          <p style={{ fontSize: "12.5px", color: "var(--text-muted)", margin: "4px 0 0" }}>
            Umpan berita persampahan DKI Jakarta dari backend dengan cadangan lokal saat luring.
          </p>
        </div>
        <span className="badge badge-success">
          <Newspaper size={13} /> {news.length} Berita
        </span>
      </div>

      <DataHonestyBanner />

      {isFallback && (
        <div
          style={{
            background: "rgba(245, 158, 11, 0.1)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
            borderRadius: "var(--radius-md)",
            padding: "12px 16px",
            marginBottom: 18,
            fontSize: 13,
            color: "#f59e0b",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <AlertTriangle size={16} />
          <strong>Mode Fallback Lokal:</strong> API berita backend tidak dapat diakses, menampilkan arsip cadangan.
        </div>
      )}

      <div className="news-grid">
        {news.map((item, i) => {
          const dateStr = item.date_fetched || item.date || item.published_at;
          let displayDate = dateStr;
          if (dateStr) {
            try {
              const d = new Date(dateStr);
              if (!isNaN(d.getTime())) {
                displayDate = d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
              }
            } catch {
              // keep original date string
            }
          }

          return (
            <a
              key={i}
              href={item.url || "#"}
              target={item.url?.startsWith("http") ? "_blank" : undefined}
              rel={item.url?.startsWith("http") ? "noopener noreferrer" : undefined}
              className="news-card"
            >
              <div className="news-source">{item.source || "Berita Update"}</div>
              <h3 className="news-title">{item.title || "Tanpa Judul"}</h3>
              <div className="news-summary">{item.summary || item.description || "Tidak ada ringkasan."}</div>
              <div className="news-footer">
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Calendar size={12} />
                  {displayDate || "Terbaru"}
                </div>
                <ArrowUpRight size={14} style={{ color: "var(--accent-green)" }} />
              </div>
            </a>
          );
        })}
      </div>

      <DataHonestyFooter />
    </div>
  );
}
