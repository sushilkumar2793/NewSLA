import { useCallback, useState } from "react";
import { SummaryService } from "../api/summary.service";

export function useSummary() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async ({ type, mode, params, mapper }) => {
    try {
      setLoading(true);

      let data;

      /* ===== ROUTE TO CORRECT API ===== */
      if (type === "dlp" && mode === "dailySummary") {
        data = await SummaryService.getDailyDlp(params);
      } else if (type === "dlp" && mode === "data") {
        data = await SummaryService.getDailyDlpData(params);
      } else if (type === "blp" && mode === "data") {
        data = await SummaryService.getDailyBlpData(params);
      } else if (type === "blp" && mode === "dailySummary") {
        data = await SummaryService.getBlpSlaSummary(params);
      } else if (type === "dlp" && mode === "monthlySummary") {
        data = await SummaryService.getBlpMonthlySlaSummary(params);
      } else if (type === "blp" && mode === "daily") {
        data = await SummaryService.getDailyBlp(params);
      } else if (type === "blp" && mode === "monthlySummary") {
        data = await SummaryService.getBlpMonthlySlaSummary(params);
      } else if (type === "billing" && mode === "monthly") {
        data = await SummaryService.getMonthlyBilling(params);
      } else {
        throw new Error("Invalid summary type or mode");
      }

      /* ===== MAP RAW API → UI ROWS ===== */
      setRows(mapper(data));
    } catch (e) {
      console.error("Summary load failed", e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    rows,
    loading,
    load,
  };
}
