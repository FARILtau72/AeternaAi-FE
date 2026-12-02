"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { ClipboardList, SlidersHorizontal } from "lucide-react";
import { useDashboard } from "@/app/hooks/useDashboard";
import { ALLOWED_KECAMATAN_NAMES } from "@/app/lib/kecamatan-registry";
import DashboardTopBar from "@/app/components/DashboardTopBar";
import PredictionPanel from "@/app/components/PredictionPanel";
import RencanaOperasionalPanel from "@/app/components/RencanaOperasionalPanel";
import { DataHonestyBanner, DataHonestyFooter } from "@/app/components/DataHonestyBanner";

const MapSkeleton = () => (
  <div
    style={{
      height: 340,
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
    Memuat Peta DKI Jakarta...
  </div>
);

const ResultsSkeleton = () => (
  <div
    style={{
      height: 200,
      borderRadius: "var(--radius-lg)",
      background: "var(--bg-card)",
      border: "1px solid var(--border-primary)",
      marginBottom: 24,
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

function smoothScrollTo(targetId: string, duration = 700) {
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
      <DashboardTopBar />
      <DataHonestyBanner />

      <div style={{ marginBottom: 20, minHeight: 340 }}>
        <InteractiveMap
          selectedLocation={dashboard.location}
          onSelectLocation={(name) => {
            dashboard.setLocation(name);
            smoothScrollTo("dashboard-workspace");
          }}
        />
      </div>

      <div
        id="dashboard-workspace"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 18,
          borderBottom: "1px solid var(--border-primary)",
          paddingBottom: 12,
        }}
      >
        <button
          type="button"
          className={`btn ${activeTab === "plan" ? "btn-primary" : ""}`}
          onClick={() => setActiveTab("plan")}
        >
          <ClipboardList size={15} />
          Rencana Operasional (44 Kecamatan)
        </button>
        <button
          type="button"
          className={`btn ${activeTab === "predict" ? "btn-primary" : ""}`}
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
        <>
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

          <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-start" }}>
            <button
              className="btn"
              style={{ padding: "10px 24px" }}
              onClick={dashboard.generateNewReport}
            >
              Ekspor Laporan Excel (.xlsx)
            </button>
          </div>
        </>
      )}

      <DataHonestyFooter />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="page-content">Memuat ruang kerja operasional...</div>}>
      <DashboardWorkspace />
    </Suspense>
  );
}

