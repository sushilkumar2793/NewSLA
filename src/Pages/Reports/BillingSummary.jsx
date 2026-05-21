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
// export default function BillingSummary() {
//   const [year, setYear] = useState(dayjs().year());
//   // const fetchedRef = useRef(false);

//   const { rows, loading, load } = useSummary();

//   /* ================= LOAD DATA ================= */
//   const loadBilling = () => {
//     load({
//       type: "billing",
//       mode: "monthly",
//       params: { year },
//       mapper: (data) =>
//         data.map((r, i) => ({
//           id: i,
//           label: dayjs(`${r.year}-${r.month}-01`).format("MMM-YYYY"),
//           group: r.groups,
//           totalMeters: r.totalMeters,
//           billing72: r.billing72hr,
//           pct72: r.percent72hr,
//           billing168: r.billing168hr,
//           pct168: r.percent168hr,
//         })),
//     });
//   };

//   // useEffect(() => {
//   //   if (fetchedRef.current) return;
//   //   fetchedRef.current = true;
//   //   loadBilling();
//   //   // eslint-disable-next-line react-hooks/exhaustive-deps
//   // }, []);

//   useEffect(() => {
//     loadBilling();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [year]);

//   /* ================= CHART ================= */
//   const chartData = useMemo(
//     () => ({
//       labels: rows.map((r) => r.label),
//       datasets: [
//         {
//           label: "% 72hr",
//           data: rows.map((r) => r.pct72),
//           backgroundColor: "#22c55e",
//           borderRadius: 12,
//           barPercentage: 0.5,
//         },
//         {
//           label: "% 168hr",
//           data: rows.map((r) => r.pct168),
//           backgroundColor: "#3b82f6",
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
//       legend: { position: "top" },
//       tooltip: {
//         displayColors: false,
//         callbacks: {
//           title: (ctx) => ctx[0]?.label,
//           label: (ctx) => {
//             const r = rows[ctx.dataIndex];
//             return ctx.dataset.label === "% 72hr"
//               ? [
//                   `Total Meters: ${r.totalMeters}`,
//                   `Billing 72hr: ${r.billing72}`,
//                   `Success %: ${r.pct72.toFixed(2)}%`,
//                 ]
//               : [
//                   `Total Meters: ${r.totalMeters}`,
//                   `Billing 168hr: ${r.billing168}`,
//                   `Success %: ${r.pct168.toFixed(2)}%`,
//                 ];
//           },
//         },
//       },
//     },
//     scales: {
//       x: { grid: { display: false } },
//       y: {
//         max: 100,
//         beginAtZero: true,
//         ticks: { callback: (v) => `${v}%` },
//       },
//     },
//   };

//   /* ================= CSV ================= */
//   const exportCSV = () => {
//     const headers = [
//       "Month",
//       "Group",
//       "Total Meters",
//       "Billing 72hr",
//       "% 72hr",
//       "Billing 168hr",
//       "% 168hr",
//     ];

//     const csv = [
//       headers,
//       ...rows.map((r) => [
//         r.label,
//         r.group,
//         r.totalMeters,
//         r.billing72,
//         r.pct72.toFixed(2),
//         r.billing168,
//         r.pct168.toFixed(2),
//       ]),
//     ]
//       .map((r) => r.join(","))
//       .join("\n");

//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `billing-${year}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   /* ================= UI ================= */
//   return (
//     <div className="space-y-4">
//       {/* HEADER */}
//       <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-emerald-400 rounded-2xl p-4 text-white">
//         <h2 className="font-semibold text-sm whitespace-nowrap">
//           Billing Summary
//         </h2>

//         <div className="flex items-center space-x-3">
//           <input
//             type="number"
//             value={year}
//             onChange={(e) => setYear(Number(e.target.value))}
//             className="bg-white/90 text-black rounded-xl px-4 py-2 text-sm w-28"
//           />

//           <button
//             onClick={loadBilling}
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
//       <div className="bg-white rounded-3xl p-4 h-[320px]">
//         <Bar
//           data={chartData}
//           options={chartOptions}
//           plugins={[percentLabelPlugin]}
//         />
//       </div>

//       {/* TABLE */}
//       <div className="bg-white rounded-3xl p-4">
//         <Box sx={{ height: 360 }}>
//           <DataGrid
//             rows={rows}
//             loading={loading}
//             hideFooter
//             columns={[
//               { field: "label", headerName: "Month", flex: 1 },
//               { field: "totalMeters", headerName: "Total Meters", flex: 1 },
//               { field: "billing72", headerName: "Billing 72hr", flex: 1 },
//               { field: "pct72", headerName: "% 72hr", flex: 1 },
//               { field: "billing168", headerName: "Billing 168hr", flex: 1 },
//               { field: "pct168", headerName: "% 168hr", flex: 1 },
//             ]}
//           />
//         </Box>
//       </div>
//     </div>
//   );
// }
