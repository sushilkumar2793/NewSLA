import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useSummary } from "../../hooks/useSummary";
import { useTheme } from "../../contexts/ThemeContext";

export default function BlpMeterCount() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [date, setDate] = useState(dayjs().subtract(1, "day"));
  const { rows, loading, load } = useSummary();

  const cellText = isLight ? "#1e293b" : "#e2e8f0";
  const cellBold = isLight ? "#0f172a" : "#f8fafc";
  const cellAccent = isLight ? "#0369a1" : "#67e8f9";
  const cellPurple = isLight ? "#7c3aed" : "#c084fc";
  const cellMuted = isLight ? "#94a3b8" : "#475569";

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const paginatedRows = rows.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(rows.length / pageSize);

  /* ================= LOAD DATA ================= */
  const loadBlpCount = () => {
    load({
      type: "blp",
      mode: "count",
      params: { date: date.format("YYYY-MM-DD") },
      mapper: (data) =>
        data.map((r) => ({
          id: `${r.device}-${r.meterDate}`,
          meterDate: dayjs(r.meterDate).format("YYYY-MM-DD"),
          device: r.device,
          blp8hr: r.blp8hr,
          blp12hr: r.blp12hr,
          blp24hr: r.blp24hr,
          blpAfter24hr: r.blpAfter24hr,
          totalSlotReceived: r.totalSlotReceived,
        })),
    });
  };

  useEffect(() => {
    loadBlpCount();
  }, [date]);

  /* ================= CSV EXPORT ================= */
  const exportCSV = () => {
    if (!rows.length) return;

    const headers = [
      "Meter Date",
      "Device",
      "BLP 8hr",
      "BLP 12hr",
      "BLP 24hr",
      "BLP After 24hr",
      "Total Slot Received",
    ];

    const csv = [
      headers,
      ...rows.map((r) => [
        r.meterDate,
        r.device,
        r.blp8hr,
        r.blp12hr,
        r.blp24hr,
        r.blpAfter24hr,
        r.totalSlotReceived,
      ]),
    ]
      .map((r) => r.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BLP_Device_Count_${date.format("YYYY-MM-DD")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };


  /* ================= UI ================= */
  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* HEADER */}
      <div className="header-gradient rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3 z-10">
          <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse-glow" />
          <h2 className="font-bold text-base text-white tracking-tight whitespace-nowrap">
            BLP Daily Device Counts
          </h2>
        </div>

        <div className="flex items-center gap-3 z-10 flex-wrap justify-end">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Date</span>
            <input
              type="date"
              value={date.format("YYYY-MM-DD")}
              onChange={(e) => setDate(dayjs(e.target.value))}
              className="glass-input px-4 py-2.5 text-sm"
            />
          </div>

          <button
            onClick={loadBlpCount}
            disabled={loading}
            className="btn-futuristic px-6 py-2.5 text-sm"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="spinner-futuristic" />
                Loading...
              </span>
            ) : "Submit"}
          </button>

          <button
            onClick={exportCSV}
            disabled={!rows.length}
            className="btn-glass px-5 py-2.5 text-sm font-semibold text-emerald-400 border-emerald-500/20 hover:border-emerald-400/40 hover:text-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-glass animate-fade-in-up delay-200">
        <div className="table-header-bar">
          <h3>
            <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse-glow" />
            Device Counts
          </h3>
          <span className="table-row-count">
            {loading ? "Loading..." : `${rows.length} records`}
          </span>
        </div>

        <div className="section-divider mx-5" />

        <div className="p-4">
          {loading && rows.length === 0 ? (
            <div className="space-y-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="table-skeleton-row" style={{ animationDelay: `${i * 0.05}s` }} />
              ))}
            </div>
          ) : (
            <>
              <div className="premium-table-wrap">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th className="text-left">#</th>
                      <th className="text-left">Meter Date</th>
                      <th className="text-left">Meter S.No.</th>
                      <th className="text-left">Meter Type</th>
                      <th className="text-right">Expected Slot</th>
                      <th className="text-right">BLP 8hr</th>
                      <th className="text-right">BLP 12hr</th>
                      <th className="text-right">BLP 24hr</th>
                      <th className="text-right">BLP 48Hr</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.map((row, idx) => {
                      const rowNum = page * pageSize + idx + 1;
                      return (
                        <tr key={row.id}>
                          <td className="text-right" style={{ color: cellMuted, fontSize: "0.75rem" }}>{rowNum}</td>
                          <td className="text-left" style={{ color: cellBold, fontWeight: 600 }}>{row.meterDate}</td>
                          <td className="text-left" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.device}</td>
                          <td className="text-left">
                            <span className="type-pill" style={{ background: isLight ? "rgba(124,58,237,0.08)" : "rgba(168,85,247,0.12)", color: cellPurple, border: `1px solid ${isLight ? "rgba(124,58,237,0.2)" : "rgba(168,85,247,0.25)"}` }}>{row.meterType || "—"}</span>
                          </td>
                          <td className="text-right" style={{ color: cellAccent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{row.expectedSlot?.toLocaleString() || "—"}</td>
                          <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp8hr?.toLocaleString()}</td>
                          <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp12hr?.toLocaleString()}</td>
                          <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp24hr?.toLocaleString()}</td>
                          <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp48hr?.toLocaleString() || row.blpAfter24hr?.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {rows.length > 0 && (
                <div className="premium-pagination">
                  <div className="pagination-info">
                    Showing <strong>{page * pageSize + 1}</strong>–<strong>{Math.min((page + 1) * pageSize, rows.length)}</strong> of <strong>{rows.length}</strong> records
                  </div>
                  <div className="pagination-controls">
                    <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }} className="glass-input pagination-select">
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                      <option value={100}>100 / page</option>
                    </select>
                    <button className="pagination-btn" disabled={page === 0} onClick={() => setPage(0)}>{"<<"}</button>
                    <button className="pagination-btn" disabled={page === 0} onClick={() => setPage(page - 1)}>{"<"}</button>
                    <span className="pagination-page">{page + 1} / {totalPages}</span>
                    <button className="pagination-btn" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>{">"}</button>
                    <button className="pagination-btn" disabled={page >= totalPages - 1} onClick={() => setPage(totalPages - 1)}>{">>"}</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
