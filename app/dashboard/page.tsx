"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { ClipboardList, Download, SlidersHorizontal } from "lucide-react";
import { useDashboard } from "@/app/hooks/useDashboard";
import { ALLOWED_KECAMATAN_NAMES } from "@/app/lib/kecamatan-registry";
import DashboardTopBar from "@/app/components/DashboardTopBar";
import PredictionPanel from "@/app/components/PredictionPanel";
import RencanaOperasionalPanel from "@/app/components/RencanaOperasionalPanel";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";

const MapSkeleton = () => (
  <div
    style={{
      height: 390,
      borderRadius: "var(--radius-lg)",
      background: "var(--bg-card)",
      border: "1px solid var(--border-primary)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "var(--text-muted)",
      fontSize: 13,
    }}
  >
    Memuat Peta 44 Kecamatan DKI Jakarta...
  </div>
);

const ResultsSkeleton = () => (
  <div
    style={{
      height: 200,
      borderRadius: "var(--radius-lg)",
      background: "var(--bg-card)",
      border: "1px solid var(--border-primary)",
    }}
  />
);

const InteractiveMap = dynamic(() => import("@/app/components/InteractiveMap"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});
const PredictionResults = dynamic(() => import("@/app/components/PredictionResults"), {
  ssr: false,
  loading: () => <ResultsSkeleton />,
});
const DecisionSupportPanel = dynamic(() => import("@/app/components/DecisionSupportPanel"), {
  ssr: false,
  loading: () => <ResultsSkeleton />,
});

function smoothScrollTo(targetId: string, duration = 600) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const start = window.scrollY;
  const end = target.getBoundingClientRect().top + window.scrollY - 16;
  const distance = end - start;
  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, start + distance * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

type ScenarioPreset = "hari_kerja_biasa" | "hujan_lebat" | "libur_nataru";

function resolveScenario(raw: string | null): ScenarioPreset {
  if (raw === "hujan_lebat" || raw === "libur_nataru") return raw;
  return "hari_kerja_biasa";
}

function DashboardWorkspace() {
  const searchParams = useSearchParams();
  const initialScenario = resolveScenario(searchParams.get("skenario"));
  const initialTab = searchParams.get("tab") === "predict" ? "predict" : "plan";
  const rawKec = searchParams.get("kecamatan");
  const validKec = rawKec && ALLOWED_KECAMATAN_NAMES.has(rawKec) ? rawKec : null;

  const dashboard = useDashboard(validKec || "Cakung");
  const [activeTab, setActiveTab] = useState<"plan" | "predict">(initialTab);

  return (
    <div className="page-content">
      <div className="page-shell">
        <DashboardTopBar />
        <DataHonestyBanner />

        <InteractiveMap
          selectedLocation={dashboard.location}
          onSelectLocation={(name) => {
            dashboard.setLocation(name);
            smoothScrollTo("dashboard-workspace");
          }}
        />

        <div
          id="dashboard-workspace"
          role="tablist"
          aria-label="Mode ruang kerja dasbor"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          style={{
            paddingBottom: 14,
            borderBottom: "1px solid var(--border-primary)",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "plan"}
            className={`btn w-full ${activeTab === "plan" ? "btn-primary" : ""}`}
            onClick={() => setActiveTab("plan")}
          >
            <ClipboardList size={15} />
            Rencana Operasional (44 Kecamatan)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "predict"}
            className={`btn w-full ${activeTab === "predict" ? "btn-primary" : ""}`}
            onClick={() => setActiveTab("predict")}
          >
            <SlidersHorizontal size={15} />
            Simulasi Detail Kecamatan &amp; Ekspor Excel
          </button>
        </div>

        {activeTab === "plan" ? (
          <RencanaOperasionalPanel
            key={`${initialScenario}-${validKec || "all"}`}
            selectedLocation={dashboard.location}
            initialScenario={initialScenario}
            initialKecamatan={validKec || "all"}
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <PredictionPanel
              areas={dashboard.areas}
              location={dashboard.location}
              setLocation={dashboard.setLocation}
              startDate={dashboard.startDate}
              setStartDate={dashboard.setStartDate}
              modelType={dashboard.modelType}
              setModelType={dashboard.setModelType}
              granularity={dashboard.granularity}
              setGranularity={dashboard.setGranularity}
              forecastDays={dashboard.forecastDays}
              setForecastDays={dashboard.setForecastDays}
              rainfallMm={dashboard.rainfallMm}
              setRainfallMm={dashboard.setRainfallMm}
              eventScale={dashboard.eventScale}
              setEventScale={dashboard.setEventScale}
              isLoading={dashboard.isLoading}
              error={dashboard.error}
              onPredict={dashboard.handlePredict}
            />

            <PredictionResults
              wasteBreakdown={dashboard.wasteBreakdown}
              riskDonutData={dashboard.riskDonutData}
              riskStatusText={dashboard.riskStatusText}
              predictionData={dashboard.predictionData}
              totalVolume={dashboard.totalVolume}
              staffCount={dashboard.staffCount}
              manHours={dashboard.manHours}
              recommendedTrucks={dashboard.recommendedTrucks}
              isLoading={dashboard.isLoading}
            />

            <DecisionSupportPanel dashboard={dashboard} />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="btn"
                onClick={dashboard.generateNewReport}
              >
                <Download size={15} />
                Ekspor Laporan Excel (.xlsx)
              </button>
            </div>
          </div>
        )}

        <DataHonestyFooter />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="page-content"><div className="page-shell">Memuat ruang kerja operasional...</div></div>}>
      <DashboardWorkspace />
    </Suspense>
  );
}
