"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import type * as LeafletTypes from "leaflet";
import {
  MapPin,
  AlertTriangle,
  Activity,
  Layers,
  RefreshCw,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudSnow,
  X,
} from "lucide-react";

type LeafletModule = typeof import("leaflet");

interface MapMarker {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  riskStatus?: string;
  volumeTon?: number;
  city?: string;
  zone?: string;
}

interface MapSummary {
  totalAreas: number;
  highRisk?: number;
  mediumRisk?: number;
}

interface MapData {
  markers: MapMarker[];
  summary: MapSummary;
}

interface WeatherDailyData {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weathercode: number[];
  precipitation_sum: number[];
}

function useLeaflet(): LeafletModule | null {
  const [leafletLib, setLeafletLib] = useState<LeafletModule | null>(null);

  useEffect(() => {
    let active = true;
    import("leaflet").then((mod) => {
      if (active) setLeafletLib((mod.default || mod) as LeafletModule);
    });
    return () => {
      active = false;
    };
  }, []);

  return leafletLib;
}

function getMarkerColor(riskStatus?: string): string {
  const r = (riskStatus || "").toUpperCase();
  if (r === "HIGH" || r === "CRITICAL" || r === "KRITIS") return "#fb7185";
  if (r === "MEDIUM" || r === "WARNING" || r === "WASPADA") return "#f59e0b";
  return "#2dd4a8";
}

function createIcon(L: LeafletModule, name: string, riskStatus?: string) {
  const color = getMarkerColor(riskStatus);
  const dotSize = 14;
  const containerWidth = 88;

  return L.divIcon({
    className: "custom-map-marker",
    iconSize: [containerWidth, 40],
    iconAnchor: [containerWidth / 2, dotSize / 2],
    popupAnchor: [0, -dotSize],
    html: `
      <div style="
        width:${containerWidth}px;
        display:flex;
        flex-direction:column;
        align-items:center;
        gap:5px;
      ">
        <span style="
          display:block;
          width:${dotSize}px;
          height:${dotSize}px;
          border-radius:50%;
          background:${color};
          box-shadow:0 0 0 4px ${color}40, 0 0 16px 4px ${color}80, 0 0 32px 8px ${color}30;
          flex-shrink:0;
        "></span>
        <span style="
          color:#ffffff;
          font-size:10px;
          font-weight:600;
          font-family:sans-serif;
          white-space:nowrap;
          text-shadow:0 1px 4px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.7);
          letter-spacing:0.02em;
          line-height:1;
        ">${name}</span>
      </div>
    `,
  });
}

interface InteractiveMapProps {
  onSelectLocation?: (locationName: string) => void;
  selectedLocation?: string;
}

export default function InteractiveMap({ onSelectLocation, selectedLocation }: InteractiveMapProps) {
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherDailyData | null>(null);
  const [weatherFallback, setWeatherFallback] = useState(false);
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);
  const [showWeather, setShowWeather] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletTypes.Map | null>(null);
  const markersLayerRef = useRef<LeafletTypes.LayerGroup | null>(null);

  const L = useLeaflet();

  const loadMapFromApi = useCallback(async () => {
    const res = await fetch("/api/map");
    if (!res.ok) throw new Error("Gagal memuat data peta");
    const result = (await res.json()) as { status: string; data?: MapData; message?: string };
    if (result.status === "success" && result.data) {
      return result.data;
    }
    throw new Error(result.message || "Error tidak diketahui");
  }, []);

  const handleRefreshMap = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await loadMapFromApi();
      setMapData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data peta");
    } finally {
      setIsLoading(false);
    }
  }, [loadMapFromApi]);

  useEffect(() => {
    let active = true;
    loadMapFromApi()
      .then((data) => {
        if (active) {
          setMapData(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat data peta");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadMapFromApi]);

  const loadWeatherForMarker = useCallback(async (marker: MapMarker) => {
    setIsWeatherLoading(true);
    setWeatherFallback(false);
    setShowWeather(true);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${marker.latitude}&longitude=${marker.longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum&timezone=auto`,
        { signal: AbortSignal.timeout(4500) }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { daily?: WeatherDailyData };
      if (data?.daily) {
        setWeatherData(data.daily);
      } else {
        throw new Error("Format Open-Meteo kosong");
      }
    } catch (err) {
      console.warn("Open-Meteo fallback di peta:", err);
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() + i * 86400000);
        return d.toISOString().slice(0, 10);
      });
      setWeatherData({
        time: days,
        temperature_2m_max: Array(7).fill(32),
        temperature_2m_min: Array(7).fill(25),
        weathercode: Array(7).fill(3),
        precipitation_sum: Array(7).fill(8.0),
      });
      setWeatherFallback(true);
    } finally {
      setIsWeatherLoading(false);
    }
  }, []);

  function getWeatherIcon(code: number) {
    if (code === 0 || code === 1) return <Sun size={16} color="#fbbf24" />;
    if (code === 2 || code === 3) return <Cloud size={16} color="#94a3b8" />;
    if (code >= 51 && code <= 67) return <CloudRain size={16} color="#38bdf8" />;
    if (code >= 80 && code <= 82) return <CloudRain size={16} color="#38bdf8" />;
    if (code >= 71 && code <= 77) return <CloudSnow size={16} color="#e2e8f0" />;
    if (code >= 95) return <CloudLightning size={16} color="#c084fc" />;
    return <Cloud size={16} color="#94a3b8" />;
  }

  function getWeatherDesc(code: number) {
    if (code === 0) return "Cerah";
    if (code === 1 || code === 2 || code === 3) return "Berawan";
    if (code === 45 || code === 48) return "Berkabut";
    if (code >= 51 && code <= 55) return "Gerimis";
    if (code >= 61 && code <= 65) return "Hujan";
    if (code >= 71 && code <= 75) return "Salju";
    if (code >= 80 && code <= 82) return "Hujan Deras";
    if (code >= 95) return "Badai Petir";
    return "Tidak Diketahui";
  }

  useEffect(() => {
    if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const map = L.map(mapContainerRef.current, {
      center: [-6.2, 106.85],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      subdomains: ["a", "b", "c"],
      className: "map-tiles-dark",
    }).addTo(map);

    L.control
      .attribution({ position: "bottomleft", prefix: false })
      .addAttribution(
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style="color:#5a6f85">OpenStreetMap</a>'
      )
      .addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      try {
        map.remove();
      } catch (err) {
        console.error("Leaflet cleanup error:", err);
      }
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, [L]);

  useEffect(() => {
    if (!L || !mapInstanceRef.current || !markersLayerRef.current || !mapData) return;

    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    if (mapData.markers.length === 0) return;

    const bounds: [number, number][] = [];

    mapData.markers.forEach((marker) => {
      const icon = createIcon(L, marker.name, marker.riskStatus);
      const leafletMarker = L.marker([marker.latitude, marker.longitude], { icon });

      leafletMarker.on("click", () => {
        if (onSelectLocation) onSelectLocation(marker.name);
        void loadWeatherForMarker(marker);
      });

      leafletMarker.addTo(markersLayer);
      bounds.push([marker.latitude, marker.longitude]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 12 });
    }
  }, [L, mapData, onSelectLocation, loadWeatherForMarker]);

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleRecenter = () => {
    if (!mapInstanceRef.current || !mapData?.markers.length) return;
    const bounds: [number, number][] = mapData.markers.map((m) => [m.latitude, m.longitude]);
    mapInstanceRef.current.fitBounds(bounds, { padding: [45, 45], maxZoom: 12 });
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
      handleRecenter();
    }, 300);
  };

  return (
    <div
      className={`interactive-map-wrapper animate-fade-in ${isFullscreen ? "interactive-map-fullscreen" : ""}`}
      style={{
        marginBottom: 16,
        position: isFullscreen ? "fixed" : "relative",
        inset: isFullscreen ? 0 : undefined,
        zIndex: isFullscreen ? 1000 : undefined,
        height: isFullscreen ? "100vh" : 340,
        borderRadius: isFullscreen ? 0 : "var(--radius-lg)",
        overflow: "hidden",
        border: isFullscreen ? "none" : "1px solid var(--border-primary)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <div
        ref={mapContainerRef}
        id="interactive-map"
        style={{ width: "100%", height: "100%", background: "var(--bg-card)" }}
      />

      {isLoading && (
        <div className="map-loading-overlay">
          <div className="map-loading-spinner" />
          <span style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 12 }}>
            Memuat data 44 kecamatan...
          </span>
        </div>
      )}

      {error && !isLoading && (
        <div className="map-loading-overlay">
          <AlertTriangle size={28} style={{ color: "var(--accent-coral)" }} />
          <span style={{ color: "var(--accent-coral)", fontSize: 13, marginTop: 8 }}>{error}</span>
          <button className="btn" onClick={handleRefreshMap} style={{ marginTop: 12, fontSize: 12 }}>
            <RefreshCw size={14} /> Coba Lagi
          </button>
        </div>
      )}

      <div className="interactive-map-header">
        <div>
          <h2
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "var(--accent-green)",
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Activity size={17} />
            Peta 44 Kecamatan DKI Jakarta
          </h2>
          <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "4px 0 0" }}>
            Klik titik kecamatan untuk menyaring rencana &amp; cek prakiraan cuaca Open-Meteo
          </p>
        </div>

        {mapData && (
          <div style={{ display: "flex", gap: 8 }}>
            <div className="map-stat-pill">
              <Layers size={13} />
              <span>{mapData.summary.totalAreas} Kecamatan</span>
            </div>
          </div>
        )}
      </div>

      <div className="map-zoom-controls">
        <button className="map-zoom-btn" onClick={handleZoomIn} title="Perbesar">
          <ZoomIn size={16} />
        </button>
        <button className="map-zoom-btn" onClick={handleZoomOut} title="Perkecil">
          <ZoomOut size={16} />
        </button>
        <div style={{ height: 1, background: "var(--border-primary)", margin: "2px 4px" }} />
        <button className="map-zoom-btn" onClick={handleRecenter} title="Pusatkan Peta">
          <MapPin size={16} />
        </button>
        <button
          className="map-zoom-btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
        >
          <Maximize2 size={16} />
        </button>
      </div>

      <button
        className="map-refresh-btn"
        onClick={handleRefreshMap}
        disabled={isLoading}
        title="Muat ulang data peta"
      >
        <RefreshCw size={14} className={isLoading ? "map-spin" : ""} />
      </button>

      {selectedLocation &&
        weatherData &&
        showWeather &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{
              position: "fixed",
              bottom: 20,
              right: 20,
              zIndex: 9999,
              background: "rgba(15, 23, 42, 0.94)",
              border: "1px solid rgba(51, 65, 85, 0.85)",
              borderRadius: "var(--radius-lg)",
              padding: 15,
              boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
              width: 315,
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h3 style={{ fontSize: 13.5, fontWeight: 700, color: "#f8fafc", margin: 0 }}>
                Prakiraan Cuaca 7 Hari
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    fontSize: 11,
                    color: "var(--accent-green)",
                    fontWeight: 600,
                    background: "var(--accent-green-dim)",
                    padding: "2px 6px",
                    borderRadius: 4,
                  }}
                >
                  {selectedLocation}
                </span>
                <button
                  onClick={() => setShowWeather(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    padding: 2,
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {weatherFallback && (
              <div
                style={{
                  background: "var(--accent-orange-dim)",
                  border: "1px solid rgba(245, 158, 11, 0.35)",
                  color: "#fcd34d",
                  fontSize: 11,
                  padding: "6px 8px",
                  borderRadius: 6,
                  marginBottom: 8,
                }}
              >
                Mode Fallback Cuaca: Open-Meteo tidak merespons, memakai nilai asumsi musiman (8 mm).
              </div>
            )}

            {isWeatherLoading ? (
              <div style={{ padding: "18px 0", textAlign: "center", color: "var(--text-muted)", fontSize: 12 }}>
                Memuat cuaca...
              </div>
            ) : (
              (() => {
                const rains = weatherData.precipitation_sum?.slice(0, 7) || [];
                const totalRain = rains.reduce((a: number, b: number) => a + b, 0);
                const avgRain = totalRain / 7;
                const isWet = totalRain > 20;

                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div
                      style={{
                        background: isWet ? "rgba(56, 189, 248, 0.1)" : "rgba(250, 204, 21, 0.1)",
                        border: `1px solid ${isWet ? "rgba(56, 189, 248, 0.3)" : "rgba(250, 204, 21, 0.3)"}`,
                        borderRadius: 6,
                        padding: "8px 10px",
                        marginBottom: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                          Ringkasan 7 Hari ({weatherFallback ? "Fallback" : "Open-Meteo"})
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", marginTop: 2 }}>
                          Total: {totalRain.toFixed(1)} mm · Rata2: {avgRain.toFixed(1)} mm/hari
                        </div>
                      </div>
                      <span className={`badge ${isWet ? "badge-info" : "badge-warning"}`}>
                        {isWet ? "BASAH" : "KERING"}
                      </span>
                    </div>

                    {weatherData.time?.slice(0, 7).map((time: string, idx: number) => {
                      const date = new Date(time);
                      const dayName = date.toLocaleDateString("id-ID", { weekday: "short" });
                      const maxTemp = weatherData.temperature_2m_max[idx];
                      const minTemp = weatherData.temperature_2m_min[idx];
                      const code = weatherData.weathercode[idx];
                      const rain = weatherData.precipitation_sum[idx];

                      return (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "5px 9px",
                            background: "rgba(255,255,255,0.03)",
                            borderRadius: 6,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 10, width: 82 }}>
                            <span style={{ color: "var(--text-secondary)", fontSize: 11.5, fontWeight: 600, width: 32 }}>
                              {dayName}
                            </span>
                            {getWeatherIcon(code)}
                          </div>
                          <div style={{ flex: 1, color: "var(--text-primary)", fontSize: 11 }}>
                            {getWeatherDesc(code)}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, width: 88, justifyContent: "flex-end" }}>
                            {rain > 0 && <span style={{ color: "#38bdf8", fontSize: 10 }}>{rain}mm</span>}
                            <div style={{ display: "flex", gap: 4, fontSize: 11, fontWeight: 600 }}>
                              <span style={{ color: "#f8fafc" }}>{Math.round(maxTemp)}°</span>
                              <span style={{ color: "var(--text-muted)" }}>{Math.round(minTemp)}°</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
