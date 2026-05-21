import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <div className="h-screen w-full animated-bg grid-bg overflow-hidden">
      <Navbar />

      {/* Body */}
      <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden">
        {/* Content */}
        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
