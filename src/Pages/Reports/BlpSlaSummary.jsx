import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { FiBarChart2, FiShield, FiTrendingUp, FiRefreshCw } from "react-icons/fi";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

import { percentLabelPlugin } from "../../charts/plugins/percentLabelPlugin";
import { useSummary } from "../../hooks/useSummary";
import { useTheme } from "../../contexts/ThemeContext";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function BlpSlaSummary() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [viewMode, setViewMode] = useState("daily");
  const [meterType, setMeterType] = useState("All");

  const [fromDate, setFromDate] = useState(dayjs().subtract(1, "year"));

  const [toDate, setToDate] = useState(dayjs().subtract(1, "day"));

  const { rows, loading, load } = useSummary();

  const kpiData = useMemo(() => {
    if (!rows || rows.length === 0) return null;

    const calcTier = (pctKey, blpKey) => {
      const values = rows.map((r) => r[pctKey]).filter((v) => Number.isFinite(v));
      if (values.length === 0) {
        return {
          avg: "0.0",
          min: "0.0",
          max: "0.0",
          compliant: 0,
          total: 0,
          compliancePct: "0",
          totalBlp: 0,
        };
      }
      const avg = values.reduce((s, v) => s + v, 0) / values.length;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const compliant = values.filter((v) => v >= 90).length;
      const totalBlp = rows.reduce((s, r) => s + (r[blpKey] || 0), 0);

      return {
        avg: avg.toFixed(1),
        min: min.toFixed(1),
        max: max.toFixed(1),
        compliant,
        total: values.length,
        compliancePct: ((compliant / values.length) * 100).toFixed(0),
        totalBlp,
      };
    };

    return {
      tier8: calcTier("pct8", "blp8"),
      tier12: calcTier("pct12", "blp12"),
      tier24: calcTier("pct24", "blp24"),
    };
  }, [rows]);

  /* ================= LOAD ================= */

  const loadBLPSlaSummary = () => {
    if (viewMode === "daily") {
      load({
        type: "blp",
        mode: "dailySummary",
        params: {
          fromDate: fromDate.format("YYYY-MM-DD"),
          toDate: toDate.format("YYYY-MM-DD"),
          meterType,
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
                meterDate: r[0] || "",
                meterType: r[1] || "",
                groupName: r[2] || "",
                expectedSlot: Number(r[3] || 0),
                blp8: Number(r[4] || 0),
                pct8: parseFloat((r[5] || "0").replace("%", "")),
                blp12: Number(r[6] || 0),
                pct12: parseFloat((r[7] || "0").replace("%", "")),
                blp24: Number(r[8] || 0),
                pct24: parseFloat((r[9] || "0").replace("%", "")),
              };
            });
        },
      });
    } else {
      load({
        type: "blp",
        mode: "monthlySummary",
        params: {
          meterType,
        },
        mapper: (json) => {
          const responseData = json.data || [];
          const data = responseData[0] || {};
          return Object.keys(data)
            .filter((k) => k !== "1")
            .slice(-6)
            .map((k, i) => {
              const r = data[k] || [];
              return {
                id: i + 1,
                month: r[0] || "",
                totalDevices: Number(r[1] || 0),
                pct8: parseFloat((r[2] || "0").replace("%", "")),
                pct12: parseFloat((r[3] || "0").replace("%", "")),
                pct24: parseFloat((r[4] || "0").replace("%", "")),
              };
            });
        },
      });
    }
  };

  useEffect(() => {
    setPage(0);
    loadBLPSlaSummary();
    // eslint-disable-next-line
  }, [viewMode]);

  /* ================= CHART BUILDER ================= */

  const buildChartData = (metricKey, label, colorTop, colorBottom) => {
    const isDaily = viewMode === "daily";
    const sortedRows = [...rows].sort((a, b) => {
      const dateA = isDaily ? new Date(a.meterDate) : new Date(a.month);
      const dateB = isDaily ? new Date(b.meterDate) : new Date(b.month);
      return dateA - dateB;
    });

    return {
      labels: sortedRows.map((r) => (isDaily ? r.meterDate : r.month)),
      datasets: [
        {
          label,
          data: sortedRows.map((r) => r[metricKey]),
          backgroundColor: (ctx) => {
            const chart = ctx.chart;
            const { ctx: canvasCtx, chartArea } = chart;
            if (!chartArea) return colorTop;
            const gradient = canvasCtx.createLinearGradient(
              0,
              chartArea.bottom,
              0,
              chartArea.top
            );
            gradient.addColorStop(0, colorBottom);
            gradient.addColorStop(1, colorTop);
            return gradient;
          },
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    };
  };

  /* ================= CHART OPTIONS ================= */

  const chartOptions = {
    responsive: true,

    maintainAspectRatio: false,

    animation: {
      duration: 1200,
      easing: "easeOutQuart",
    },

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        backgroundColor: "rgba(10, 14, 26, 0.95)",
        borderColor: "rgba(0, 240, 255, 0.2)",
        borderWidth: 1,
        cornerRadius: 12,
        titleColor: "#00f0ff",
        bodyColor: "#e5e7eb",
        padding: { top: 14, bottom: 14, left: 16, right: 16 },
        titleFont: { family: "'Inter', sans-serif", weight: "700", size: 13 },
        bodyFont: { family: "'Inter', sans-serif", size: 12 },
        displayColors: false,

        callbacks: {
          title: (items) => items[0]?.label || "",
          label: (ctx) => {
            const dateOrMonth = ctx.label;
            const isDaily = viewMode === "daily";
            const row = rows.find(
              (r) => (isDaily ? r.meterDate : r.month) === dateOrMonth
            );

            if (!row) return "";

            if (isDaily) {
              const metricMap = {
                "BLP 8Hr %": [row.blp8, row.pct8],
                "BLP 12Hr %": [row.blp12, row.pct12],
                "BLP 24Hr %": [row.blp24, row.pct24],
              };

              const [count, pct] = metricMap[ctx.chart.canvas.id] || [];

              return [
                `Meter Type: ${row.meterType}`,
                `Expected Slot: ${row.expectedSlot?.toLocaleString()}`,
                `Received Count: ${count?.toLocaleString()}`,
                `SLA: ${pct}%`,
              ];
            } else {
              const metricMap = {
                "BLP 8Hr %": row.pct8,
                "BLP 12Hr %": row.pct12,
                "BLP 24Hr %": row.pct24,
              };

              const pct = metricMap[ctx.chart.canvas.id] || 0;

              return [
                `Total Devices: ${row.totalDevices?.toLocaleString()}`,
                `SLA: ${pct}%`,
              ];
            }
          },
        },
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: "rgba(255, 255, 255, 0.03)",
          drawBorder: false,
        },
        border: { display: false },
        ticks: {
          callback: (v) => `${v}%`,
          color: "#475569",
          font: { family: "'Inter', sans-serif", size: 10 },
          padding: 8,
          stepSize: 20,
        },
      },

      x: {
        grid: {
          display: false,
        },
        border: { display: false },

        ticks: {
          autoSkip: false,
          maxRotation: 45,
          minRotation: 45,
          color: "#475569",
          font: {
            size: 10,
            family: "'Inter', sans-serif",
          },
          padding: 8,
        },
      },
    },
  };

  /* ================= CSV ================= */

  const exportCSV = () => {
    if (!rows.length) return;

    const isDaily = viewMode === "daily";
    const headers = isDaily
      ? [
          "Meter Date",
          "Meter Type",
          "Group Name",
          "Expected Slot",
          "BLP 8Hr",
          "BLP 8Hr %",
          "BLP 12Hr",
          "BLP 12Hr %",
          "BLP 24Hr",
          "BLP 24Hr %",
        ]
      : ["Month", "Total Devices", "BLP 8Hr %", "BLP 12Hr %", "BLP 24Hr %"];

    const csv = [
      headers,
      ...rows.map((r) =>
        isDaily
          ? [
              r.meterDate,
              r.meterType,
              r.groupName,
              r.expectedSlot,
              r.blp8,
              r.pct8,
              r.blp12,
              r.pct12,
              r.blp24,
              r.pct24,
            ]
          : [r.month, r.totalDevices, r.pct8, r.pct12, r.pct24]
      ),
    ]
      .map((r) => r.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = isDaily
      ? `BLP_Total_Count_Summary.csv`
      : `BLP_Monthly_SLA_Summary.csv`;

    a.click();

    URL.revokeObjectURL(url);
  };

  /* ================= TABLE HELPERS ================= */

  const getStatusEmoji = (pct) => {
    if (pct >= 95) return "\u{1F7E2}";
    if (pct >= 10) return "\u{1F534}";
    return "\u26A0\uFE0F";
  };

  const getStatusColor = (pct) => {
    if (pct >= 95)
      return {
        bg: isLight ? "rgba(5, 150, 105, 0.1)" : "rgba(0, 255, 136, 0.12)",
        border: isLight ? "rgba(5, 150, 105, 0.25)" : "rgba(0, 255, 136, 0.25)",
        text: isLight ? "#047857" : "#00ff88",
      };
    if (pct >= 90)
      return {
        bg: isLight ? "rgba(8, 145, 178, 0.1)" : "rgba(0, 240, 255, 0.12)",
        border: isLight ? "rgba(8, 145, 178, 0.25)" : "rgba(0, 240, 255, 0.25)",
        text: isLight ? "#0e7490" : "#00f0ff",
      };
    if (pct >= 80)
      return {
        bg: isLight ? "rgba(217, 119, 6, 0.1)" : "rgba(251, 191, 36, 0.12)",
        border: isLight ? "rgba(217, 119, 6, 0.25)" : "rgba(251, 191, 36, 0.25)",
        text: isLight ? "#b45309" : "#fbbf24",
      };
    return {
      bg: isLight ? "rgba(220, 38, 38, 0.1)" : "rgba(239, 68, 68, 0.12)",
      border: isLight ? "rgba(220, 38, 38, 0.25)" : "rgba(239, 68, 68, 0.25)",
      text: isLight ? "#dc2626" : "#ef4444",
    };
  };

  const PctBadge = ({ value }) => {
    const c = getStatusColor(value);
    return (
      <span
        className="pct-badge"
        style={{
          background: c.bg,
          border: `1px solid ${c.border}`,
          color: c.text,
        }}
      >
        {getStatusEmoji(value)} <strong>{value}%</strong>
      </span>
    );
  };

  const cellText = isLight ? "#1e293b" : "#e2e8f0";
  const cellBold = isLight ? "#0f172a" : "#f8fafc";
  const cellAccent = isLight ? "#0369a1" : "#67e8f9";
  const cellPurple = isLight ? "#7c3aed" : "#c084fc";

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const paginatedRows = rows.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(rows.length / pageSize);

  /* ================= UI ================= */

  return (
    <div className="sla-summary-page space-y-5 -mt-2 animate-fade-in-up">
      <div className="page-ambient-1" />
      <div className="page-ambient-2" />
      <div className="page-scan-line" />

      {/* HEADER */}

      <div className="header-gradient rounded-2xl p-5 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4 z-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-purple-500/10 text-purple-200 border border-purple-400/10 animate-float">
            <FiBarChart2 className="text-2xl" />
          </div>
          <div>
            <div className="text-sm uppercase tracking-[0.24em] text-purple-200/80">SLA Analytics</div>
            <h2 className="font-bold text-2xl text-white tracking-tight whitespace-nowrap">
              BLP SLA Summary
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 z-10 flex-wrap justify-end">
          <div className="view-mode-toggle">
            <button
              className={viewMode === "daily" ? "active" : ""}
              onClick={() => setViewMode("daily")}
            >
              Daily
            </button>
            <button
              className={viewMode === "monthly" ? "active" : ""}
              onClick={() => setViewMode("monthly")}
            >
              Monthly
            </button>
          </div>

          {viewMode === "daily" && (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400">From</span>

                <input
                  type="date"
                  value={fromDate.format("YYYY-MM-DD")}
                  onChange={(e) => setFromDate(dayjs(e.target.value))}
                  className="glass-input px-4 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400">To</span>

                <input
                  type="date"
                  value={toDate.format("YYYY-MM-DD")}
                  onChange={(e) => setToDate(dayjs(e.target.value))}
                  className="glass-input px-4 py-2.5 text-sm"
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">
              MeterType
            </span>
            <select
              value={meterType}
              onChange={(e) => setMeterType(e.target.value)}
              className="glass-input px-4 py-2.5 text-sm"
            >
              <option value="All">All</option>
              <option value="CT Meter">CT Meter</option>
              <option value="HT Meter">HT Meter</option>
              <option value="Single Phase">Single Phase</option>
              <option value="Three Phase">Three Phase</option>
            </select>
          </div>

          <button
            onClick={loadBLPSlaSummary}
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

          <button
            onClick={exportCSV}
            className="btn-glass px-5 py-2.5 text-sm font-semibold text-emerald-400 border-emerald-500/20 hover:border-emerald-400/40 hover:text-emerald-300"
          >
            Export CSV
          </button>
        </div>
      </div>

      {kpiData && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="kpi-card animate-fade-in-up">
            <div className="flex items-center justify-between gap-3">
              <div className="kpi-icon bg-cyan-500/10 text-cyan-200"><FiBarChart2 className="text-xl" /></div>
              <span className="kpi-trend kpi-trend-up">{kpiData.tier8.compliancePct}%</span>
            </div>
            <div className="mt-5 kpi-value">{kpiData.tier8.avg}%</div>
            <div className="kpi-label">8Hr SLA average</div>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="flex items-center justify-between gap-3">
              <div className="kpi-icon bg-purple-500/10 text-purple-200"><FiShield className="text-xl" /></div>
              <span className="kpi-trend kpi-trend-up">{kpiData.tier12.compliancePct}%</span>
            </div>
            <div className="mt-5 kpi-value">{kpiData.tier12.avg}%</div>
            <div className="kpi-label">12Hr SLA average</div>
          </div>

          <div className="kpi-card animate-fade-in-up">
            <div className="flex items-center justify-between gap-3">
              <div className="kpi-icon bg-orange-500/10 text-orange-200"><FiTrendingUp className="text-xl" /></div>
              <span className="kpi-trend kpi-trend-up">{kpiData.tier24.compliancePct}%</span>
            </div>
            <div className="mt-5 kpi-value">{kpiData.tier24.avg}%</div>
            <div className="kpi-label">24Hr SLA average</div>
          </div>
        </div>
      )}

      {/* CHARTS */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="table-glass chart-card p-5 chart-container animate-fade-in-up delay-200">
          <div className="chart-card-title">
            <h3 className="text-cyan-400/80">BLP 8Hr %</h3>
            {kpiData && (
              <span className="chart-metric-badge">{kpiData.tier8.avg}% avg</span>
            )}
          </div>
          <div className="w-full h-[340px]">
            <Bar
              id="BLP 8Hr %"
              data={buildChartData(
                "pct8",
                "BLP 8Hr %",
                "rgba(0, 240, 255, 0.85)",
                "rgba(0, 240, 255, 0.15)"
              )}
              options={chartOptions}
              plugins={[percentLabelPlugin]}
            />
          </div>
        </div>

        <div className="table-glass chart-card p-5 chart-container animate-fade-in-up delay-300">
          <div className="chart-card-title">
            <h3 className="text-purple-400/80">BLP 12Hr %</h3>
            {kpiData && (
              <span className="chart-metric-badge">{kpiData.tier12.avg}% avg</span>
            )}
          </div>
          <div className="w-full h-[340px]">
            <Bar
              id="BLP 12Hr %"
              data={buildChartData(
                "pct12",
                "BLP 12Hr %",
                "rgba(168, 85, 247, 0.85)",
                "rgba(168, 85, 247, 0.15)"
              )}
              options={chartOptions}
              plugins={[percentLabelPlugin]}
            />
          </div>
        </div>

        <div className="table-glass chart-card p-5 chart-container animate-fade-in-up delay-400">
          <div className="chart-card-title">
            <h3 className="text-orange-400/80">BLP 24Hr %</h3>
            {kpiData && (
              <span className="chart-metric-badge">{kpiData.tier24.avg}% avg</span>
            )}
          </div>
          <div className="w-full h-[340px]">
            <Bar
              id="BLP 24Hr %"
              data={buildChartData(
                "pct24",
                "BLP 24Hr %",
                "rgba(251, 146, 60, 0.85)",
                "rgba(251, 146, 60, 0.15)"
              )}
              options={chartOptions}
              plugins={[percentLabelPlugin]}
            />
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="table-glass animate-fade-in-up delay-500">
        <div className="table-header-bar">
          <h3>
            <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse-glow" />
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
                <div
                  key={i}
                  className="table-skeleton-row"
                  style={{ animationDelay: `${i * 0.05}s` }}
                />
              ))}
            </div>
          ) : (
            <>
              <div className="premium-table-wrap">
                <table className="premium-table">
                  <thead>
                    {viewMode === "daily" ? (
                      <tr>
                        <th className="text-left">#</th>
                        <th className="text-left">Date</th>
                        <th className="text-left">Type</th>
                        <th className="text-left">Group</th>
                        <th className="text-right">Slots</th>
                        <th className="text-right">8Hr</th>
                        <th className="text-right">8Hr %</th>
                        <th className="text-right">12Hr</th>
                        <th className="text-right">12Hr %</th>
                        <th className="text-right">24Hr</th>
                        <th className="text-right">24Hr %</th>
                      </tr>
                    ) : (
                      <tr>
                        <th className="text-left">#</th>
                        <th className="text-left">Month</th>
                        <th className="text-right">Devices</th>
                        <th className="text-right">8Hr %</th>
                        <th className="text-right">12Hr %</th>
                        <th className="text-right">24Hr %</th>
                      </tr>
                    )}
                  </thead>
                  <tbody>
                    {paginatedRows.map((row, idx) => {
                      const rowNum = page * pageSize + idx + 1;
                      if (viewMode === "daily") {
                        return (
                          <tr key={row.id}>
                            <td className="text-right" style={{ color: isLight ? "#94a3b8" : "#475569", fontSize: "0.75rem" }}>{rowNum}</td>
                            <td className="text-left" style={{ color: cellBold, fontWeight: 600 }}>{row.meterDate}</td>
                            <td className="text-left">
                              <span className="type-pill" style={{ background: isLight ? "rgba(124,58,237,0.08)" : "rgba(168,85,247,0.12)", color: cellPurple, border: `1px solid ${isLight ? "rgba(124,58,237,0.2)" : "rgba(168,85,247,0.25)"}` }}>{row.meterType}</span>
                            </td>
                            <td className="text-left" style={{ color: cellText }}>{row.groupName}</td>
                            <td className="text-right" style={{ color: cellAccent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{row.expectedSlot?.toLocaleString()}</td>
                            <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp8?.toLocaleString()}</td>
                            <td className="text-right"><PctBadge value={row.pct8} /></td>
                            <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp12?.toLocaleString()}</td>
                            <td className="text-right"><PctBadge value={row.pct12} /></td>
                            <td className="text-right" style={{ color: cellText, fontFamily: "'JetBrains Mono', monospace" }}>{row.blp24?.toLocaleString()}</td>
                            <td className="text-right"><PctBadge value={row.pct24} /></td>
                          </tr>
                        );
                      }
                      return (
                        <tr key={row.id}>
                          <td className="text-right" style={{ color: isLight ? "#94a3b8" : "#475569", fontSize: "0.75rem" }}>{rowNum}</td>
                          <td className="text-left" style={{ color: cellBold, fontWeight: 600 }}>{row.month}</td>
                          <td className="text-right" style={{ color: cellAccent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{row.totalDevices?.toLocaleString()}</td>
                          <td className="text-right"><PctBadge value={row.pct8} /></td>
                          <td className="text-right"><PctBadge value={row.pct12} /></td>
                          <td className="text-right"><PctBadge value={row.pct24} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              {rows.length > 0 && (
                <div className="premium-pagination">
                  <div className="pagination-info">
                    Showing <strong>{page * pageSize + 1}</strong>–<strong>{Math.min((page + 1) * pageSize, rows.length)}</strong> of <strong>{rows.length}</strong> records
                  </div>
                  <div className="pagination-controls">
                    <select
                      value={pageSize}
                      onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
                      className="glass-input pagination-select"
                    >
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                      <option value={100}>100 / page</option>
                    </select>
                    <button
                      className="pagination-btn"
                      disabled={page === 0}
                      onClick={() => setPage(0)}
                    >
                      {"<<"}
                    </button>
                    <button
                      className="pagination-btn"
                      disabled={page === 0}
                      onClick={() => setPage(page - 1)}
                    >
                      {"<"}
                    </button>
                    <span className="pagination-page">{page + 1} / {totalPages}</span>
                    <button
                      className="pagination-btn"
                      disabled={page >= totalPages - 1}
                      onClick={() => setPage(page + 1)}
                    >
                      {">"}
                    </button>
                    <button
                      className="pagination-btn"
                      disabled={page >= totalPages - 1}
                      onClick={() => setPage(totalPages - 1)}
                    >
                      {">>"}
                    </button>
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
