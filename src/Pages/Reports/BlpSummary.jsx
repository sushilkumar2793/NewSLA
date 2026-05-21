// import { useEffect, useMemo, useRef, useState } from "react";
// import dayjs from "dayjs";
// import { Box } from "@mui/material";
// import { DataGrid } from "@mui/x-data-grid";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Tooltip,
//   Legend,
//   LineElement,
//   PointElement,
// } from "chart.js";
// import { Bar } from "react-chartjs-2";
// import { percentLabelPlugin } from "../../charts/plugins/percentLabelPlugin";
// import { useSummary } from "../../hooks/useSummary";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   LineElement,
//   PointElement,
//   Tooltip,
//   Legend
// );

// /* ================= COMPONENT ================= */
// export default function BlpSummary() {
//   const [viewMode, setViewMode] = useState("daily");
//   const [fromDate, setFromDate] = useState(dayjs().subtract(6, "day"));
//   const [toDate, setToDate] = useState(dayjs());
//   // const fetchedRef = useRef(false);

//   const { rows, loading, load } = useSummary();

//   /* ================= LOAD DATA ================= */
//   const loadBLP = () => {
//     load({
//       type: "blp",
//       mode: viewMode,
//       params:
//         viewMode === "daily"
//           ? {
//               startDate: fromDate.format("YYYY-MM-DD"),
//               endDate: toDate.add(1, "day").format("YYYY-MM-DD"),
//             }
//           : {},
//       mapper: (data) =>
//         data.map((r, i) => ({
//           id: i,
//           label:
//             viewMode === "daily"
//               ? dayjs(r.date).format("YYYY-MM-DD")
//               : dayjs(`${r.year}-${r.month}-01`).format("MMM-YYYY"),
//           devices: r.devices,
//           expSlot: r.expSlot,
//           blp8: r.blp8hr,
//           pct8: r.percent8hr,
//           blp12: r.blp12hr,
//           pct12: r.percent12hr,
//           blp24: r.blp24hr,
//           pct24: r.percent24hr,
//           blp48: r.blp48hr,
//           pct48: r.percent48hr,
//         })),
//     });
//   };

//   // useEffect(() => {
//   //   if (fetchedRef.current) return;
//   //   fetchedRef.current = true;
//   //   loadBLP();
//   //   // eslint-disable-next-line react-hooks/exhaustive-deps
//   // }, []);

//   useEffect(() => {
//     loadBLP();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [viewMode]);

//   /* ================= CHART ================= */
//   const chartData = useMemo(
//     () => ({
//       labels: rows.map((r) => r.label),
//       datasets: [
//         {
//           label: "% 8hr",
//           data: rows.map((r) => r.pct8),
//           backgroundColor: "#10b981",
//           borderRadius: 10,
//         },
//         {
//           label: "% 12hr",
//           data: rows.map((r) => r.pct12),
//           backgroundColor: "#8b5cf6",
//           borderRadius: 10,
//         },
//         {
//           label: "% 24hr",
//           data: rows.map((r) => r.pct24),
//           backgroundColor: "#fb923c",
//           borderRadius: 10,
//         },
//         // {
//         //   label: "% 48hr",
//         //   data: rows.map((r) => r.pct48),
//         //   backgroundColor: "#facc15",
//         //   borderRadius: 10,
//         // },
//       ],
//     }),
//     [rows]
//   );

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: { position: "top" },
//       tooltip: {
//         backgroundColor: "#020617",
//         titleColor: "#ffffff",
//         bodyColor: "#e5e7eb",
//         padding: 12,
//         displayColors: false,
//         callbacks: {
//           title: (ctx) => ctx[0]?.label,
//           label: (ctx) => {
//             const r = rows[ctx.dataIndex];
//             const lbl = ctx.dataset.label;
//             const map = {
//               "% 8hr": [r.blp8, r.pct8],
//               "% 12hr": [r.blp12, r.pct12],
//               "% 24hr": [r.blp24, r.pct24],
//             };
//             const [success, pct] = map[lbl] || [];
//             return [
//               `Total Meters: ${r.devices}`,
//               `Success: ${success}`,
//               `Success %: ${pct.toFixed(2)}%`,
//             ];
//           },
//         },
//       },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         max: 100,
//         ticks: { callback: (v) => `${v}%` },
//       },
//       x: { grid: { display: false } },
//     },
//   };

//   /* ================= CSV ================= */
//   const exportCSV = () => {
//     const headers = [
//       viewMode === "daily" ? "Date" : "Month",
//       "Devices",
//       "Exp Slot",
//       "BLP 8hr",
//       "% 8hr",
//       "BLP 12hr",
//       "% 12hr",
//       "BLP 24hr",
//       "% 24hr",
//     ];

//     const csv = [
//       headers,
//       ...rows.map((r) => [
//         r.label,
//         r.devices,
//         r.expSlot,
//         r.blp8,
//         r.pct8,
//         r.blp12,
//         r.pct12,
//         r.blp24,
//         r.pct24,
//       ]),
//     ]
//       .map((r) => r.join(","))
//       .join("\n");

//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `blp-${viewMode}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   /* ================= UI ================= */
//   return (
//     <div className="space-y-4 -mt-2">
//       {/* HEADER */}
//       <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-emerald-400 rounded-2xl p-4 text-white">
//         <h2 className="font-semibold text-sm whitespace-nowrap">
//           BLP Summary
//         </h2>

//         <div className="flex items-center space-x-3">
//           <select
//             value={viewMode}
//             onChange={(e) => setViewMode(e.target.value)}
//             className="bg-white/90 text-black rounded-xl px-3 py-2 text-sm"
//           >
//             <option value="daily">Daily</option>
//             <option value="monthly">Monthly</option>
//           </select>

//           {viewMode === "daily" && (
//             <>
//               <div className="flex items-center space-x-2 bg-white/20 backdrop-blur px-4 py-2 rounded-xl">
//                 <span className="text-xs font-medium">From</span>
//                 <input
//                   type="date"
//                   value={fromDate.format("YYYY-MM-DD")}
//                   onChange={(e) => setFromDate(dayjs(e.target.value))}
//                   className="bg-transparent text-white text-sm outline-none"
//                 />
//               </div>

//               <div className="flex items-center space-x-2 bg-white/20 backdrop-blur px-4 py-2 rounded-xl">
//                 <span className="text-xs font-medium">To</span>
//                 <input
//                   type="date"
//                   value={toDate.format("YYYY-MM-DD")}
//                   onChange={(e) => setToDate(dayjs(e.target.value))}
//                   className="bg-transparent text-white text-sm outline-none"
//                 />
//               </div>
//             </>
//           )}

//           <button
//             onClick={loadBLP}
//             disabled={loading}
//             className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-white/90 text-black text-sm font-semibold"
//           >
//             {loading && (
//               <span className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
//             )}
//             <span>{loading ? "Loading..." : "Submit"}</span>
//           </button>

//           <button
//             onClick={exportCSV}
//             className="px-5 py-2 rounded-xl bg-emerald-500 text-white text-sm font-semibold"
//           >
//             Export CSV
//           </button>
//         </div>
//       </div>

//       {/* CHART */}
//       <div className="bg-white rounded-3xl p-4 h-[380px]">
//         <Bar
//           data={chartData}
//           options={chartOptions}
//           plugins={[percentLabelPlugin]}
//         />
//       </div>

//       {/* TABLE */}
//       <div className="bg-white rounded-3xl p-4">
//         <Box sx={{ height: 370 }}>
//           <DataGrid
//             rows={rows}
//             loading={loading}
//             hideFooter
//             columns={[
//               {
//                 field: "label",
//                 headerName: viewMode === "daily" ? "Date" : "Month",
//                 flex: 1,
//               },
//               { field: "devices", headerName: "Devices", flex: 1 },
//               { field: "expSlot", headerName: "Exp Slot", flex: 1 },
//               { field: "blp8", headerName: "BLP 8hr", flex: 1 },
//               { field: "pct8", headerName: "% 8hr", flex: 1 },
//               { field: "blp12", headerName: "BLP 12hr", flex: 1 },
//               { field: "pct12", headerName: "% 12hr", flex: 1 },
//               { field: "blp24", headerName: "BLP 24hr", flex: 1 },
//               { field: "pct24", headerName: "% 24hr", flex: 1 },
//             ]}
//           />
//         </Box>
//       </div>
//     </div>
//   );
// }
