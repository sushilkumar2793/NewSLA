import { ENDPOINTS } from "./endpoints";
import { httpGet } from "./http";

export const SummaryService = {
  /* ================= DLP ================= */
  getDailyDlpData(params) {
    return httpGet(ENDPOINTS.DLP_DAILY_DATA, params);
  },
  // getDailyDlp(params) {
  //   return httpGet(ENDPOINTS.DLP_DAILY, params);
  // }, 

  // getMonthlyDlp(params) {
  //   return httpGet(ENDPOINTS.DLP_MONTHLY, params);
  // },

  /* ================= BLP ================= */
  getBlpSlaSummary(params) {
    return httpGet(ENDPOINTS.BLP_SLA_SUMMARY, params);
  },
  getBlpMonthlySlaSummary(params) {
    return httpGet(ENDPOINTS.BLP_MONTHLY_SLA_SUMMARY, params);
  },
  
  // getDailyBlp(params) {
  //   return httpGet(ENDPOINTS.BLP_DAILY, params);
  // },

  // getMonthlyBlp(params) {
  //   return httpGet(ENDPOINTS.BLP_MONTHLY, params);
  // },

  // getDailyBlpData(params) {
  //   return httpGet(ENDPOINTS.BLP_DAILY_DATA, params);
  // },

  /* ================= BILLING ================= */
  getMonthlyBilling(params) {
    return httpGet(ENDPOINTS.BILLING_MONTHLY, params);
  },
};
