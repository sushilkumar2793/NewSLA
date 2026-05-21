import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { FiCalendar, FiRefreshCw, FiTrendingUp } from "react-icons/fi";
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

      <div className="header-gradient rounded-2xl p-5 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4 z-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-blue-500/10 text-blue-300 border border-blue-400/10 animate-float">
            <FiTrendingUp className="text-2xl" />
          </div>
          <div>
            <div className="text-sm uppercase tracking-[0.24em] text-blue-200/80">Report</div>
            <h2 className="font-bold text-2xl text-white tracking-tight">BLP Data</h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 z-10 w-full xl:w-auto">
          <div className="kpi-card animate-fade-in-up">
            <div className="flex items-center justify-between gap-3">
              <div className="kpi-icon bg-cyan-500/10 text-cyan-200"><FiCalendar className="text-xl" /></div>
              <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Period</span>
            </div>
            <div className="mt-4 kpi-value">{fromDate} → {toDate}</div>
            <div className="kpi-label">Selected range</div>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="flex items-center justify-between gap-3">
              <div className="kpi-icon bg-slate-800/40 text-blue-200"><FiRefreshCw className="text-xl" /></div>
              <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Rows</span>
            </div>
            <div className="mt-4 kpi-value">{rows.length.toLocaleString()}</div>
            <div className="kpi-label">Total records loaded</div>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="flex items-center justify-between gap-3">
              <div className="kpi-icon bg-purple-500/10 text-purple-200"><FiTrendingUp className="text-xl" /></div>
              <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Page</span>
            </div>
            <div className="mt-4 kpi-value">{page + 1}/{Math.max(1, Math.ceil(rows.length / pageSize))}</div>
            <div className="kpi-label">Current page size</div>
          </div>
        </div>
      </div>

      <div className="header-gradient rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 z-10 flex-wrap">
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
        </div>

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
          ) : (
            <span className="flex items-center gap-2">
              <FiRefreshCw className="text-base" />
              Submit
            </span>
          )}
        </button>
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
