import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearToken } from "../Utils/Auth";
import { FaChevronDown } from "react-icons/fa";
import { RiLogoutCircleRLine } from "react-icons/ri";
import { FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "../contexts/ThemeContext";

export default function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const close = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `px-4 py-3 flex items-center gap-3 transition-all duration-300 text-sm ${
      isActive
        ? "bg-cyan-500/10 text-cyan-400 font-semibold border-l-2 border-cyan-400"
        : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border-l-2 border-transparent"
    }`;

  const logoutClass =
    "px-4 py-3 flex items-center gap-3 text-red-400 hover:bg-red-500/10 transition-all duration-300 text-sm font-medium border-l-2 border-transparent hover:border-red-400";

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar with glass effect */}
      <div className="relative glass border-b border-white/5">
        {/* Top neon accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

        {/* Ambient glow */}
        <div className="pointer-events-none absolute -top-10 left-1/4 h-28 w-28 rounded-full bg-cyan-500/8 blur-3xl" />
        <div className="pointer-events-none absolute -top-10 right-1/4 h-28 w-28 rounded-full bg-purple-500/6 blur-3xl" />

        <div className="h-16 px-4 md:px-6 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center">
              <div className="h-3 w-3 rounded-full bg-cyan-400 animate-pulse-glow" />
            </div>
            <div className="leading-4">
              <div className="text-white font-bold text-lg tracking-tight">
                SLA <span className="text-gradient">Report</span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium tracking-wide">Mizoram</div>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="btn-glass px-3 py-2.5 flex items-center justify-center"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? (
                <FiSun className="text-base text-amber-400" />
              ) : (
                <FiMoon className="text-base text-slate-600" />
              )}
            </button>

            {/* Dropdown */}
            <div className="relative" ref={boxRef}>
              <button
                onClick={() => setOpen((v) => !v)}
                className="btn-glass px-4 py-2.5 flex items-center gap-2.5 text-sm font-medium"
              >
                <span className="hidden sm:inline text-slate-300">Meter Report</span>
                <span className="sm:hidden text-slate-300">Reports</span>
                <FaChevronDown
                  className={`text-xs text-cyan-400 transition-transform duration-300 ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>

              {open && (
                <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl glass-card animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
                  {/* Dropdown header */}
                  <div className="px-4 py-3 border-b border-white/5">
                    <div className="text-xs font-semibold text-cyan-400/60 uppercase tracking-wider">Navigation</div>
                  </div>

                  <div className="py-1">
                    <NavLink
                      to="/reports/dlpData"
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400/40" />
                      <span>DLP Data</span>
                    </NavLink>

                    <NavLink
                      to="/reports/blpData"
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400/40" />
                      <span>BLP Data</span>
                    </NavLink>

                    <NavLink
                      to="/reports/blpSlaSummary"
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400/40" />
                      <span>BLP SLA Summary</span>
                    </NavLink>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mx-4" />

                  {/* Logout */}
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        logout();
                      }}
                      className={logoutClass + " w-full"}
                    >
                      <RiLogoutCircleRLine className="text-lg" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
