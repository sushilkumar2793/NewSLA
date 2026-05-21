import { Routes, Route, Navigate } from "react-router-dom";
import { isAuthed } from "../Utils/Auth";
import ProtectedRoute from "./ProtectedRoute";
import Layout from "./Layout";

import Login from "../Pages/Login";
// import Dashboard from "../Pages/Dashboard";
// import BlpSummary from "../Pages/Reports/BlpSummary";
// import DlpSummary from "../Pages/Reports/DlpSummary";
import BlpSlaSummary from "../Pages/Reports/BlpSlaSummary";
import DLPData from "../Pages/Reports/DLPData";
import BLPData from "../Pages/Reports/BLPData";
// import BillingSummary from "../Pages/Reports/BillingSummary";

export default function AppRouter() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route
        path="/"
        element={<Navigate to={isAuthed() ? "/reports/dlpData" : "/login"} replace />}
      />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Protected Area */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
        <Route path="/reports/dlpData" element={<DLPData />} />
        <Route path="/reports/blpData" element={<BLPData />} />
        <Route path="/reports/blpSlaSummary" element={<BlpSlaSummary />} />
        {/* <Route path="/reports/blp" element={<BlpSummary />} />         */}
        {/* <Route path="/reports/dlp" element={<DlpSummary />} />         */}
        {/* <Route path="/reports/billing" element={<BillingSummary />} /> */}
        
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
