import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useSummary } from "../../hooks/useSummary";
import { useTheme } from "../../contexts/ThemeContext";

export default function BlpData() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [fromDate, setFromDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [toDate, setToDate] = useState(dayjs().format("YYYY-MM-DD"));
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

  const loadBlpData = async () => {
    await load({
      type: "blp",

      mode: "data",

      params: {
        fromDate,
        toDate,
      },

      mapper: (json) => {
        const responseData = json.data || [];

        const data = responseData[0] || {};

        return Object.keys(data)

          .filter((k) => k !== "1")

          .map((k, i) => {
            const r = data[k] || [];

            return {
              id: i + 1,

              deviceSerialNumber: r[0] || "",

              meterDatetime: r[1] || "",

              hesDateTime: r[2] || "",

              meterType: r[3] || "",

              cumulativeEnergyKwhImport: r[4] || "",

              cumulativeEnergyKvahImport: r[5] || "",
            };
          });
      },
    });
  };

  useEffect(() => {
    loadBlpData();

    // eslint-disable-next-line
  }, []);


  /* ================= UI ================= */

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* HEADER */}

      <div className="header-gradient rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3 z-10">
          <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse-glow" />
          <h2 className="font-bold text-base text-white tracking-tight">BLP Data</h2>
        </div>

        <div className="flex items-center gap-3 z-10 flex-wrap justify-end">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="glass-input px-4 py-2.5 text-sm"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="glass-input px-4 py-2.5 text-sm"
          />

          <button
            onClick={loadBlpData}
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
        </div>
      </div>

      {/* TABLE */}

      <div className="table-glass animate-fade-in-up delay-200">
        <div className="table-header-bar">
          <h3>
            <span className="inline-block w-2 h-2 rounded-full bg-blue-400 animate-pulse-glow" />
            Detailed Data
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
                      <th className="text-left">Meter No</th>
                      <th className="text-left">Meter Date Time</th>
                      <th className="text-left">HES Date Time</th>
                      <th className="text-left">Meter Type</th>
                      <th className="text-right">Kwh Import</th>
                      <th className="text-right">Kvah Import</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.map((row, idx) => {
                      const rowNum = page * pageSize + idx + 1;
                      return (
                        <tr key={row.id}>
                          <td className="text-right" style={{ color: cellMuted, fontSize: "0.75rem" }}>{rowNum}</td>
                          <td className="text-left" style={{ color: cellBold, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{row.deviceSerialNumber}</td>
                          <td className="text-left" style={{ color: cellText }}>{row.meterDatetime ? dayjs(row.meterDatetime).format("YYYY-MM-DD HH:mm:ss") : ""}</td>
                          <td className="text-left" style={{ color: cellText }}>{row.hesDateTime ? dayjs(row.hesDateTime).format("YYYY-MM-DD HH:mm:ss") : ""}</td>
                          <td className="text-left">
                            <span className="type-pill" style={{ background: isLight ? "rgba(124,58,237,0.08)" : "rgba(168,85,247,0.12)", color: cellPurple, border: `1px solid ${isLight ? "rgba(124,58,237,0.2)" : "rgba(168,85,247,0.25)"}` }}>{row.meterType}</span>
                          </td>
                          <td className="text-right" style={{ color: cellAccent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{row.cumulativeEnergyKwhImport}</td>
                          <td className="text-right" style={{ color: cellAccent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{row.cumulativeEnergyKvahImport}</td>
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
