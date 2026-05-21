import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiLockPasswordLine, RiUser3Line, RiPulseLine } from "react-icons/ri";
import logo from "../assets/logo.png";

import { setToken } from "../Utils/Auth";
import { ENDPOINTS } from "../api/endpoints";
import { httpPost } from "../api/http";

export default function Login() {
  const nav = useNavigate();

  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!u.trim() || !p.trim()) {
      setErr("Username & Password required");
      return;
    }

    try {
      setLoading(true);

      const data = await httpPost(ENDPOINTS.AUTH_LOGIN, {
        username: u,
        password: p,
      });

      if (data?.result === true) {
        localStorage.setItem("apiKey", data.apiKey);
        setToken("logged_in");
        localStorage.setItem("username", u);
        localStorage.setItem("logintime", new Date().toISOString());
        nav("/reports/dlpData", { replace: true });
      } else {
        setErr(data?.message || "Please enter valid credentials");
      }
    } catch (error) {
      console.error("Login error:", error);
      setErr("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen grid md:grid-cols-2 animated-bg">
      {/* LEFT : Branding */}
      <div className="hidden md:flex relative overflow-hidden items-center justify-center p-10">
        {/* Animated orbs */}
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-[100px] animate-pulse-glow" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-purple-500/10 blur-[100px] animate-pulse-glow" style={{ animationDelay: '-1.5s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-blue-500/8 blur-[80px] animate-pulse-glow" style={{ animationDelay: '-3s' }} />

        {/* Grid overlay */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0, 240, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        {/* Particles */}
        <div className="particle particle-1" />
        <div className="particle particle-2" />
        <div className="particle particle-3" />
        <div className="particle particle-4" />
        <div className="particle particle-5" />

        <div className="relative max-w-md text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-xs text-cyan-300 animate-fade-in-up">
            <RiPulseLine className="text-cyan-400" />
            <span className="font-medium tracking-wide uppercase">Meter Dashboard</span>
          </div>

          {/* Title */}
          <h1 className="mt-6 text-5xl font-black leading-tight animate-fade-in-up delay-200">
            <span className="text-gradient">HES SLA</span>
            <br />
            <span className="text-white/90">Reports</span>
          </h1>

          {/* Logo */}
          <div className="mt-8 animate-fade-in-up delay-300">
            <div className="relative inline-block">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 blur-xl animate-pulse-glow" />
              <img
                src={logo}
                alt="HES SLA Logo"
                className="relative h-24 md:h-36 w-auto rounded-2xl p-3 glass-card animate-float"
              />
            </div>
          </div>

          {/* Subtitle */}
          <div className="mt-6 text-sm text-slate-400 animate-fade-in-up delay-400">
            <span className="text-cyan-400/60">Mizoram</span> Energy Corporation Ltd
          </div>

          {/* Decorative line */}
          <div className="mt-8 mx-auto w-32 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent animate-shimmer" />
        </div>
      </div>

      {/* RIGHT : Login Form */}
      <div className="flex items-center justify-center p-6 animated-bg relative">
        {/* Scan line effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" style={{
            animation: 'scan-line 6s linear infinite'
          }} />
        </div>

        <div className="w-full max-w-md animate-fade-in-scale">
          {/* Login card */}
          <div className="glass-card p-8 md:p-10 relative overflow-hidden">
            {/* Top glow accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

            {/* Header */}
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/20">
                <RiUser3Line className="text-cyan-400 text-xl" />
              </div>
              <div>
                <div className="text-white font-bold text-xl tracking-tight">Welcome Back</div>
                <div className="text-xs text-slate-500 mt-0.5">Sign in to your account</div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={submit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Username
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <RiUser3Line className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    className="w-full glass-input pl-11 pr-4 py-3.5 text-sm"
                    value={u}
                    onChange={(e) => setU(e.target.value)}
                    placeholder="Enter username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <RiLockPasswordLine className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    type="password"
                    className="w-full glass-input pl-11 pr-4 py-3.5 text-sm"
                    value={p}
                    onChange={(e) => setP(e.target.value)}
                    placeholder="Enter password"
                  />
                </div>
              </div>

              {err && (
                <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3 animate-fade-in-up">
                  {err}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-futuristic w-full py-4 text-sm font-bold tracking-wide uppercase disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <span className="spinner-futuristic" />
                    Signing in...
                  </span>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            {/* Bottom accent */}
            <div className="mt-8 pt-6 border-t border-white/5">
              <div className="text-center text-xs text-slate-600">
                Secured with <span className="text-cyan-500/60">end-to-end encryption</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
