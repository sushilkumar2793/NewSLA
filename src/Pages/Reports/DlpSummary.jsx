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
// } from "chart.js";
// import { Bar } from "react-chartjs-2";
// import { percentLabelPlugin } from "../../charts/plugins/percentLabelPlugin";
// import { useSummary } from "../../hooks/useSummary";

// ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// /* ================= COMPONENT ================= */
// export default function DlpSummary() {
//   const [viewMode, setViewMode] = useState("daily");
//   const [fromDate, setFromDate] = useState(dayjs().subtract(6, "day"));
//   const [toDate, setToDate] = useState(dayjs());
//   const fetchedRef = useRef(false);

//   const { rows, loading, load } = useSummary();

//   /* ================= LOAD DATA ================= */
//   const loadDLP = () => {
//     load({
//       type: "dlp",
//       mode: viewMode,
//       params:
//         viewMode === "daily"
//           ? {
//               startDate: fromDate.format("YYYY-MM-DD"),
//               endDate: toDate.add(1, "day").format("YYYY-MM-DD"),
//             }
//           : {
//               year: toDate.year(),
//             },
//       mapper: (data) =>
//         data.map((r, i) => ({
//           id: i,
//           label:
//             viewMode === "daily"
//               ? dayjs(r.date).format("YYYY-MM-DD")
//               : dayjs(`${r.year}-${r.month}-01`).format("MMM-YYYY"),
//           totalMeters: r.totalMeters,
//           dailySuccess: r.blP24hr,
//           monthlySuccess: r.blP24hr,
//           pct: r.percent24hr,
//         })),
//     });
//   };

//   // useEffect(() => {
//   //   if (fetchedRef.current) return;
//   //   fetchedRef.current = true;
//   //   loadDLP();
//   //   // eslint-disable-next-line react-hooks/exhaustive-deps
//   // }, []);

//   useEffect(() => {
//     loadDLP();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [viewMode]);

//   /* ================= CHART ================= */
//   const chartData = useMemo(
//     () => ({
//       labels: rows.map((r) => r.label),
//       datasets: [
//         {
//           type: "bar",
//           data: rows.map((r) => r.pct),
//           backgroundColor: "#22c55e",
//           borderRadius: 12,
//           barPercentage: 0.5,
//         },
//       ],
//     }),
//     [rows]
//   );

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: { display: false },
//       tooltip: {
//         displayColors: false,
//         callbacks: {
//           title: (ctx) => ctx[0]?.label,
//           label: (ctx) => {
//             const r = rows[ctx.dataIndex];
//             return viewMode === "daily"
//               ? [
//                   `Total Meters: ${r.totalMeters}`,
//                   `Success: ${r.dailySuccess}`,
//                   `Success %: ${r.pct.toFixed(2)}%`,
//                 ]
//               : [
//                   `Total Meters: ${r.totalMeters}`,
//                   `Monthly Success: ${r.monthlySuccess}`,
//                   `Success %: ${r.pct.toFixed(2)}%`,
//                 ];
//           },
//         },
//       },
//     },
//     scales: {
//       y: {
//         max: 100,
//         beginAtZero: true,
//         ticks: { callback: (v) => `${v}%` },
//       },
//       x: { grid: { display: false } },
//     },
//   };

//   /* ================= CSV ================= */
//   const exportCSV = () => {
//     const headers =
//       viewMode === "daily"
//         ? ["Date", "Total Meters", "Daily Success", "Success %"]
//         : ["Month", "Total Meters", "Monthly Success", "Success %"];

//     const csv = [
//       headers,
//       ...rows.map((r) =>
//         viewMode === "daily"
//           ? [r.label, r.totalMeters, r.dailySuccess, r.pct.toFixed(2)]
//           : [r.label, r.totalMeters, r.monthlySuccess, r.pct.toFixed(2)]
//       ),
//     ]
//       .map((r) => r.join(","))
//       .join("\n");

//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `dlp-${viewMode}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   /* ================= UI ================= */
//   return (
//     <div className="space-y-4">
//       <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-emerald-400 rounded-2xl p-4 text-white">
//         <h2 className="font-semibold text-sm whitespace-nowrap">
//           DLP Summary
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
//             onClick={loadDLP}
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

//       <div className="bg-white rounded-3xl p-4 h-[320px]">
//         <Bar
//           data={chartData}
//           options={chartOptions}
//           plugins={[percentLabelPlugin]}
//         />
//       </div>

//       <div className="bg-white rounded-3xl p-4">
//         <Box sx={{ height: 422 }}>
//           <DataGrid
//             rows={rows}
//             loading={loading}
//             hideFooter
//             columns={
//               viewMode === "daily"
//                 ? [
//                     { field: "label", headerName: "Date", flex: 1 },
//                     {
//                       field: "dailySuccess",
//                       headerName: "Success",
//                       flex: 1,
//                       renderCell: (p) =>
//                         `${p.row.dailySuccess} / ${p.row.totalMeters}`,
//                     },
//                     {
//                       field: "pct",
//                       headerName: "Success %",
//                       flex: 1,
//                       renderCell: (p) => `${p.row.pct.toFixed(2)}%`,
//                     },
//                   ]
//                 : [
//                     { field: "label", headerName: "Month", flex: 1 },
//                     { field: "totalMeters", headerName: "Total Meters", flex: 1 },
//                     {
//                       field: "monthlySuccess",
//                       headerName: "Monthly Success",
//                       flex: 1,
//                     },
//                     {
//                       field: "pct",
//                       headerName: "Success %",
//                       flex: 1,
//                       renderCell: (p) => `${p.row.pct.toFixed(2)}%`,
//                     },
//                   ]
//             }
//           />
//         </Box>
//       </div>
//     </div>
//   );
// }
