/**
 * Waste Management Service — Server-side API Client Library
 * Menghubungkan Next.js BFF (/app/api/*) ke FastAPI backend (waste-prediction-api).
 */

import type {
  AutopilotResponse,
  OperationalPlanResponse,
  PredictionDailyResult,
} from "./types";

export interface PredictPayload {
  locationName: string;
  visitor_count?: number;
  forecast_days?: number;
  start_date?: string;
  rainfall_mm?: number;
  event_scale?: number;
  jumlah_jiwa?: number;
  granularity?: "daily" | "hourly";
  model_type?: "chronos" | "gradient_boosting";
}

export interface LogisticsPlan {
  trucks_needed: number;
  manpower: number;
  estimated_duration_hours: number;
  efficiency_rate: string;
}

export interface WastePrediction {
  total_volume_ton: number;
  organic_waste_ton: number;
  plastic_waste_ton: number;
  recommended_trucks: number;
  risk_status?: string;
  event_info?: string;
  paper_waste_ton?: number;
  glass_waste_ton?: number;
  metal_waste_ton?: number;
  textile_waste_ton?: number;
  other_waste_ton?: number;
  food_waste_ton?: number;
  plastic_ton?: number;
  calculated_staff?: number;
  man_hours?: number;
  weight_kg?: number;
  confidence_score?: number;
}

export interface PredictResponse {
  success: boolean;
  prediction: WastePrediction;
  all_results?: PredictionDailyResult[];
  logistics?: LogisticsPlan;
  message?: string;
  source: "api";
}

export interface OperationalPlanRequestPayload {
  kecamatan: string | string[];
  tanggal_mulai?: string | null;
  horizon_hari: number;
  curah_hujan_mm?: number | null;
  skenario?: string | null;
  event: {
    kelas_event: "tidak_ada" | "kecil" | "sedang" | "besar";
    kehadiran_kustom?: number | null;
    lokasi_event?: string | null;
    tanggal_event?: string | null;
    nama_event?: string | null;
    sertakan_kalender_2026: boolean;
  };
  parameter_armada: {
    kapasitas_truk_ton: number;
    ritase_per_truk_per_hari: number;
    armada_tersedia_global?: number | null;
    armada_tersedia_per_kecamatan?: Record<string, number> | null;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

class WasteService {
  private getApiUrl(): string {
    const raw = (process.env.API_URL || "http://127.0.0.1:8000").trim();
    if (!raw) return "";
    try {
      return new URL(raw).origin;
    } catch {
      return raw.replace(/\/+$/, "");
    }
  }

  private getHeaders(contentType?: string): Record<string, string> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (contentType) headers["Content-Type"] = contentType;
    const apiKey = process.env.API_KEY?.trim();
    if (apiKey) headers["x-api-key"] = apiKey;
    return headers;
  }

  async predict(payload: PredictPayload): Promise<PredictResponse> {
    const baseUrl = this.getApiUrl();
    if (!baseUrl) throw new Error("API_URL tidak dikonfigurasi.");

    const response = await fetch(`${baseUrl}/api/v1/predict`, {
      method: "POST",
      headers: this.getHeaders("application/json"),
      body: JSON.stringify({
        location: payload.locationName,
        forecast_days: payload.forecast_days ?? 1,
        start_date: payload.start_date ?? new Date().toISOString().split("T")[0],
        rainfall_mm: payload.rainfall_mm ?? 0,
        event_scale: payload.event_scale ?? 0,
        jumlah_jiwa: payload.jumlah_jiwa,
        granularity: payload.granularity ?? "daily",
        model_type: payload.model_type ?? "gradient_boosting",
      }),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => response.statusText);
      throw new Error(`Server AI mengembalikan status ${response.status}: ${errText}`);
    }

    const responseData = await response.json();
    const data = responseData.data;
    const result = data?.prediction_results?.[0];
    const logistics = data?.logistics_plan;

    if (!result) {
      throw new Error("Format respons dari backend /api/v1/predict tidak valid.");
    }

    return {
      success: true,
      message: responseData.message,
      all_results: data.prediction_results ?? [],
      prediction: {
        total_volume_ton: result.total_volume_ton ?? 0,
        organic_waste_ton: result.organic_waste_ton ?? 0,
        plastic_waste_ton: result.plastic_waste_ton ?? 0,
        paper_waste_ton: result.paper_waste_ton ?? 0,
        glass_waste_ton: result.glass_waste_ton ?? 0,
        metal_waste_ton: result.metal_waste_ton ?? 0,
        textile_waste_ton: result.textile_waste_ton ?? 0,
        other_waste_ton: result.other_waste_ton ?? 0,
        recommended_trucks: result.recommended_trucks ?? 1,
        risk_status: result.risk_status,
        event_info: result.event_info,
        food_waste_ton: result.organic_waste_ton ?? 0,
        plastic_ton: result.plastic_waste_ton ?? 0,
        calculated_staff: logistics?.manpower ?? 3,
        man_hours: logistics?.estimated_duration_hours ?? 8,
        weight_kg: (result.total_volume_ton ?? 0) * 1000,
        confidence_score: responseData.confidence_score ?? 0.9,
      },
      logistics,
      source: "api",
    };
  }

  async planOperations(payload: OperationalPlanRequestPayload): Promise<OperationalPlanResponse> {
    const baseUrl = this.getApiUrl();
    if (!baseUrl) throw new Error("API_URL tidak dikonfigurasi.");

    const response = await fetch(`${baseUrl}/api/v1/plan`, {
      method: "POST",
      headers: this.getHeaders("application/json"),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => response.statusText);
      throw new Error(`Layanan perencanaan (/api/v1/plan) gagal (${response.status}): ${errBody}`);
    }

    return response.json();
  }

  async exportPlanCsv(payload: OperationalPlanRequestPayload): Promise<{ csv: string; filename: string }> {
    const baseUrl = this.getApiUrl();
    if (!baseUrl) throw new Error("API_URL tidak dikonfigurasi.");

    const response = await fetch(`${baseUrl}/api/v1/plan/csv`, {
      method: "POST",
      headers: this.getHeaders("application/json"),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => response.statusText);
      throw new Error(`Ekspor CSV gagal (${response.status}): ${errBody}`);
    }

    const csv = await response.text();
    const disposition = response.headers.get("content-disposition") || "";
    const match = disposition.match(/filename=([^\s;]+)/i);
    const filename = match?.[1]?.replace(/"/g, "") || "rencana_armada_aeterna.csv";
    return { csv, filename };
  }

  async getAssumptions(): Promise<ApiResponse> {
    const baseUrl = this.getApiUrl();
    if (!baseUrl) return { success: false, error: "API_URL tidak dikonfigurasi" };

    try {
      const response = await fetch(`${baseUrl}/api/v1/assumptions`, {
        method: "GET",
        headers: this.getHeaders(),
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { success: true, data: await response.json() };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async getHealth(): Promise<ApiResponse> {
    const baseUrl = this.getApiUrl();
    if (!baseUrl) return { success: false, error: "API_URL tidak dikonfigurasi" };

    try {
      const response = await fetch(`${baseUrl}/health`, {
        method: "GET",
        headers: this.getHeaders(),
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { success: true, data: await response.json() };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async getAutopilot(): Promise<AutopilotResponse> {
    const baseUrl = this.getApiUrl();
    if (!baseUrl) throw new Error("API_URL tidak dikonfigurasi.");

    const response = await fetch(`${baseUrl}/api/v1/autopilot`, {
      method: "GET",
      headers: this.getHeaders(),
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Autopilot API error (${response.status}): ${errorText}`);
    }

    return response.json();
  }
}

export const wasteService = new WasteService();
