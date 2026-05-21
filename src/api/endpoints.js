const API_BASE = import.meta.env.VITE_API_BASE_URL;
// const API_PYTEST = import.meta.env.VITE_API_BASE_URL_PYTEST;
const API_BASE_LOCAL = import.meta.env.VITE_API_BASE_URL_LOCAL;
// const API_LOGIN =  import.meta.env.VITE_API_LOGIN_URL;
export const ENDPOINTS = {
  AUTH_LOGIN: `${API_BASE_LOCAL}/api/v1/auth/login`,
  DLP_DAILY_DATA: `${API_BASE_LOCAL}/api/v1/dlp`,
  BLP_DAILY_DATA: `${API_BASE_LOCAL}/api/v1/blp`,
  BLP_METER_COUNT: `${API_BASE_LOCAL}/api/v1/blp/count`,
  BLP_SLA_SUMMARY: `${API_BASE_LOCAL}/api/v1/blp-sla-summary`,
  BLP_MONTHLY_SLA_SUMMARY:`${API_BASE_LOCAL}/api/v1/blp-monthly-sla-summary`,
  // BILLING_MONTHLY: `${API_BASE}/api/ClickHouse/MonthlyBillingSummary`,
  // DLP_DAILY: `${API_BASE}/api/ClickHouse/DailyDlpSummary`,
  // DLP_MONTHLY: `${API_BASE}/api/ClickHouse/MonthlyDLPSummary`,
  // BLP_DAILY: `${API_BASE}/api/ClickHouse/DailyBLPSummary`,
  // BLP_MONTHLY: `${API_BASE}/api/ClickHouse/MonthlyBLPSummary`,
  // BLP_DAILY_DATA: `${API_BASE_LOCAL}/api/ClickHouse/DailyDeviceBLPSummary`,
};
