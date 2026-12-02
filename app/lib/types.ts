/** Tipe bersama antara frontend Aeterna-AI dan API backend waste-prediction-api. */

export interface AreaItem {
  id: number;
  name: string;
}

export interface PredictionDailyResult {
  date?: string;
  location?: string;
  total_volume_ton: number;
  organic_waste_ton: number;
  plastic_waste_ton: number;
  paper_waste_ton?: number;
  glass_waste_ton?: number;
  metal_waste_ton?: number;
  textile_waste_ton?: number;
  other_waste_ton?: number;
  recommended_trucks?: number;
  risk_status?: string;
  event_info?: string | null;
}

export interface LogisticsPlan {
  trucks_needed: number;
  manpower: number;
  estimated_duration_hours: number;
  efficiency_rate: string;
}

export interface PredictApiResponse {
  status: string;
  message?: string;
  confidence_score?: number;
  generated_at?: string;
  db_synced?: boolean;
  data: {
    location: string;
    is_area_registered?: boolean;
    coordinates?: { lat: number; lng: number };
    prediction_results: PredictionDailyResult[];
    logistics_plan?: LogisticsPlan;
    database_log?: Record<string, unknown> | null;
  };
}

export interface PlanRowItem {
  tanggal: string;
  hari: string;
  kecamatan: string;
  kota: string;
  zona: string;
  curah_hujan_mm: number;
  prediksi_p10_ton: number;
  prediksi_p50_ton: number;
  prediksi_p90_ton: number;
  basis_perhitungan_truk: string;
  kebutuhan_truk: number;
  kebutuhan_truk_p50: number;
  kebutuhan_truk_p90: number;
  armada_tersedia: number;
  selisih_truk: number;
  utilisasi_armada_persen: number | null;
  kru_angkut_truk?: number;
  alokasi_pjlp_estimasi?: number;
  level_risiko: string;
  urutan_prioritas: number;
  jendela_waktu: string;
  perlu_angkut_awal: boolean;
  saran_angkut_awal?: string | null;
  rekomendasi_aksi: string;
  info_event?: string | null;
  efek_lag_event_ton: number;
}

export interface CapacityWarningItem {
  tanggal: string;
  kecamatan: string;
  level_risiko: string;
  kebutuhan_truk: number;
  armada_tersedia: number;
  defisit_truk: number;
  prediksi_p90_ton: number;
  pesan: string;
  saran_relokasi?: string | null;
}

export interface EventSensitivityScenario {
  skenario_kehadiran: string;
  faktor_kehadiran: number;
  estimasi_kehadiran_jiwa: number;
  tambahan_sampah_ton_min: number;
  tambahan_sampah_ton_tipikal: number;
  tambahan_sampah_ton_maks: number;
  total_prediksi_p90_ton: number;
  kebutuhan_truk: number;
  selisih_kebutuhan_truk_vs_dasar: number;
}

export interface EventSensitivityItem {
  tanggal: string;
  kecamatan: string;
  nama_event: string;
  sumber_event: string;
  kelas_event: string;
  skenario_sensitivitas: EventSensitivityScenario[];
}

export interface OperationalPlanResponse {
  status: string;
  peringatan_data: string;
  ringkasan: {
    skenario: string;
    tanggal_mulai: string;
    tanggal_akhir: string;
    horizon_hari: number;
    jumlah_kecamatan: number;
    total_prediksi_p50_ton: number;
    total_prediksi_p90_ton: number;
    total_truk_hari_dibutuhkan: number;
    total_truk_hari_tersedia: number;
    selisih_truk_hari_total: number;
    puncak_kebutuhan_truk_harian: number;
    total_kru_truk_hari?: number;
    total_pjlp_teralokasi?: number;
    jumlah_peringatan_kapasitas: number;
    baris_kritis: number;
    baris_waspada: number;
    baris_saran_angkut_awal: number;
  };
  asumsi_digunakan?: {
    status?: string;
    kapasitas_truk_ton?: number;
    ritase_per_truk_per_hari?: number;
    kapasitas_angkut_harian_per_truk_ton?: number;
    armada_referensi_dlh?: string;
    komposisi_armada?: string;
    total_armada_harian_teralokasi?: number;
    sdm_pjlp?: {
      total_pjlp_dlh?: number;
      persentase_terhadap_sdm_dlh?: number;
      alokasi_wilayah_terpilih?: number;
      rasio_kru_per_truk_angkut?: number;
    };
  };
  status_cuaca: {
    sumber?: string;
    is_fallback?: boolean;
    fallback_aktif?: boolean;
    alasan_fallback?: string | null;
    label?: string;
    keterangan?: string;
  };
  metode_ketidakpastian?: {
    penjelasan_singkat?: string;
    penjelasan?: string;
    sumber_kalibrasi_residual?: string;
    aturan_kebutuhan_truk?: string;
  };
  rencana_harian: PlanRowItem[];
  peringatan_kapasitas: CapacityWarningItem[];
  analisis_sensitivitas_event: EventSensitivityItem[];
  ringkasan_whatsapp: string;
}

export interface AutopilotLocation {
  location: string;
  city: string;
  latitude?: number;
  longitude?: number;
  volume_ton: number;
  trucks: number;
  status?: string;
}

export interface AutopilotResponse {
  status?: string;
  date?: string;
  total_volume_ton?: number;
  total_trucks?: number;
  top_kecamatan?: AutopilotLocation[];
  rainy_regions?: number;
  event_today?: string;
  data?: AutopilotResponse;
}

export interface HealthResponse {
  status: string;
  db_connected: boolean;
  db_error?: string | null;
  master_areas_count: number;
  backend_reachable: boolean;
  backend_error?: string | null;
  api_url_source?: string;
  api_target_host?: string;
  catatan_data?: string;
}

export interface NewsArticle {
  title?: string;
  source?: string;
  url?: string;
  date_fetched?: string;
  date?: string;
  published_at?: string;
  summary?: string;
  description?: string;
}

