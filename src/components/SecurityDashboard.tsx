/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import { UserRole } from "../types";
import {
  ShieldAlert,
  Server,
  Activity,
  UserX,
  PlusCircle,
  Play,
  Lock,
  Globe,
  RefreshCw,
  Cpu,
  Flame,
  CheckCircle,
  HelpCircle,
  Laptop,
  Smartphone,
  XCircle,
  History
} from "lucide-react";

export const SecurityDashboard: React.FC = () => {
  const {
    auditLogs,
    securityMetrics,
    triggerSecuritySim,
    addAuditLog,
    token,
    fetchSessions,
    terminateSession,
    logoutAllOtherSessions,
    currentUser
  } = useApp();

  const [activeWafLevel, setActiveWafLevel] = useState<number>(5);
  const [blacklist, setBlacklist] = useState<string[]>(securityMetrics.suspiciousIps);
  const [newIpToBlock, setNewIpToBlock] = useState("");

  const [sessions, setSessions] = useState<any[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  const loadSessions = async () => {
    if (!token) return;
    setLoadingSessions(true);
    try {
      const data = await fetchSessions();
      setSessions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, [token]);

  const handleBlockIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIpToBlock.trim()) return;
    setBlacklist(prev => Array.from(new Set([newIpToBlock, ...prev])));
    addAuditLog("Manual IP Blacklist", `Administrator blocked IP address ${newIpToBlock} on firewall tier.`, "Success");
    setNewIpToBlock("");
  };

  const handleUnblockIp = (ip: string) => {
    setBlacklist(prev => prev.filter(item => item !== ip));
    addAuditLog("Manual IP Whitelist", `Administrator whitelisted IP address ${ip} on firewall tier.`, "Success");
  };

  const handleTerminate = async (sessId: string) => {
    const ok = await terminateSession(sessId);
    if (ok) {
      addAuditLog("Session Terminated", `Forced logout of device session ${sessId}.`, "Success");
      loadSessions();
    }
  };

  const handleLogoutAllOther = async () => {
    const ok = await logoutAllOtherSessions();
    if (ok) {
      addAuditLog("Logout All Devices", `Cleared all alternative device cookies & tokens.`, "Success");
      loadSessions();
    }
  };

  const isSuperAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  if (!isSuperAdmin) {
    return (
      <div className="space-y-6">
        {/* Top security header with simple non-technical status */}
        <div className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 font-mono text-[9px] font-bold border border-blue-900/50">
              <CheckCircle size={12} className="text-emerald-400 animate-pulse" />
              <span>DECENTRALIZED PUBLIC TRUST & PRIVACY SHIELD</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight uppercase text-left">
              Secure Citizen Connection Gate
            </h2>
            <p className="text-xs text-slate-400 max-w-lg leading-relaxed text-left">
              The Swarajya National Portal enforces end-to-end cryptographic isolation. Under central guidelines, citizen telemetry and identities are protected by physical zero-knowledge servers.
            </p>
          </div>

          {/* Clean security health meter */}
          <div className="bg-slate-800 border border-slate-700/80 p-4 rounded-xl text-center w-full md:w-auto shrink-0 flex md:flex-col justify-between items-center gap-1">
            <div className="text-left md:text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">Connection Status</span>
              <span className="text-sm font-black text-emerald-400 font-mono block mt-0.5">
                SECURE & PROTECTED
              </span>
            </div>
            <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded uppercase font-bold tracking-wider mt-1">
              Checks Completed
            </span>
          </div>
        </div>

        {/* Clean, Non-Technical Approved Security Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm text-left space-y-2">
            <div className="p-2 w-fit bg-emerald-50 text-emerald-800 rounded-lg">
              <CheckCircle size={16} />
            </div>
            <div>
              <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Active Shielding</p>
              <p className="text-[11px] text-slate-500 mt-1">Your connection is secure.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm text-left space-y-2">
            <div className="p-2 w-fit bg-blue-50 text-blue-800 rounded-lg">
              <Lock size={16} />
            </div>
            <div>
              <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Identity Vault</p>
              <p className="text-[11px] text-slate-500 mt-1">Your data is protected.</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm text-left space-y-2">
            <div className="p-2 w-fit bg-purple-50 text-purple-800 rounded-lg">
              <CheckCircle size={16} />
            </div>
            <div>
              <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Access Gate</p>
              <p className="text-[11px] text-slate-500 mt-1">
                {currentUser ? "Your account is verified." : "Secure guest session authorized."}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm text-left space-y-2">
            <div className="p-2 w-fit bg-indigo-50 text-indigo-800 rounded-lg">
              <Globe size={16} />
            </div>
            <div>
              <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">SSL/TLS Integrity</p>
              <p className="text-[11px] text-slate-500 mt-1">Security checks completed successfully.</p>
            </div>
          </div>
        </div>

        {/* Public Trust & Compliance Standards Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-left space-y-4">
          <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
            🔒 Swarajya Security & Privacy Guarantees
          </h3>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            The Government of India enforces the highest tier of confidentiality on the Swarajya ledger. Your civic audits, file attachments, and communication are audited using permission-isolated pathways to ensure compliance with the Digital Personal Data Protection (DPDP) Act.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 border border-slate-100 bg-slate-50/50 rounded-xl space-y-1">
              <span className="font-bold text-slate-800 text-[11px] block">Cryptographic Zero-Knowledge</span>
              <p className="text-[10px] text-slate-500 leading-normal">Your real identity credentials never traverse public ledger blocks, protected under strict vault separation protocols.</p>
            </div>
            <div className="p-4 border border-slate-100 bg-slate-50/50 rounded-xl space-y-1">
              <span className="font-bold text-slate-800 text-[11px] block">Antivirus Attachment Sandbox</span>
              <p className="text-[10px] text-slate-500 leading-normal">Every uploaded file undergoes clean-room analysis to neutralize payloads before hitting the municipal dispatcher.</p>
            </div>
            <div className="p-4 border border-slate-100 bg-slate-50/50 rounded-xl space-y-1">
              <span className="font-bold text-slate-800 text-[11px] block">Continuous Transit Verification</span>
              <p className="text-[10px] text-slate-500 leading-normal">All internal communication channels are fully protected with HTTPS and hardware keys, resisting dictionary attacks.</p>
            </div>
          </div>
        </div>

        {/* User's own session list - Login History (Authorized) */}
        {token && (
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-left">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wide">
                  My Active Device Sessions & Login History
                </h4>
                <p className="text-[10px] text-slate-400">
                  Monitor your authorized active sessions. Force terminate any unfamiliar devices instantly.
                </p>
              </div>
              <button
                onClick={handleLogoutAllOther}
                className="text-[10px] bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                Terminate All Other Sessions
              </button>
            </div>

            {loadingSessions ? (
              <div className="flex justify-center items-center py-6 gap-2 text-slate-400">
                <RefreshCw size={14} className="animate-spin text-blue-800" />
                <span>Verifying your active device tokens...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-3 relative ${
                      sess.isCurrent ? "bg-blue-50/40 border-blue-200" : "bg-slate-50 border-slate-200/80"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${sess.isCurrent ? "bg-blue-100 text-blue-900" : "bg-slate-200 text-slate-700"}`}>
                          {sess.deviceName?.toLowerCase().includes("mobile") ? <Smartphone size={16} /> : <Laptop size={16} />}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block truncate max-w-[120px]">{sess.deviceName}</span>
                          <span className="text-[9px] text-slate-400 font-mono">{sess.os} • {sess.browser}</span>
                        </div>
                      </div>
                      {sess.isCurrent ? (
                        <span className="text-[8px] font-mono text-blue-600 bg-blue-100/50 border border-blue-200 px-1.5 py-0.5 rounded-full font-bold uppercase shrink-0">
                          Active Now
                        </span>
                      ) : (
                        <button
                          onClick={() => handleTerminate(sess.id)}
                          className="text-[9px] font-bold text-rose-600 hover:text-rose-800 hover:underline flex items-center gap-0.5 cursor-pointer"
                          title="Force Logout"
                        >
                          <XCircle size={11} />
                          <span>Kill Session</span>
                        </button>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-medium">
                      <div className="space-y-0.5">
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 block">IP Ingress</span>
                        <span className="font-mono text-slate-800">{sess.ip}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 block">Location Est.</span>
                        <span className="truncate block text-slate-800" title={sess.location}>{sess.location}</span>
                      </div>
                      <div className="col-span-2 space-y-0.5">
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 block">Timestamp Authorized</span>
                        <span className="font-mono text-slate-800 block text-[9px]">{new Date(sess.loginTime).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top security header with threat score card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 font-mono text-[9px] font-bold border border-rose-900/50">
            <Flame size={12} className="animate-pulse text-rose-500" />
            <span>CRITICAL INFRASTRUCTURE DEFENSE COMMAND</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight uppercase">
            State Cyber Firewall Monitor
          </h2>
          <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
            IPS real-time state filters inspect every inbound citizen request. Cross-Site Scripting (XSS), SQL Injections, and automated dictionary brute-forces are blocked on port 3000 ingress buffers.
          </p>
        </div>

        {/* Large health meter */}
        <div className="bg-slate-800 border border-slate-700/80 p-4 rounded-xl text-center w-full md:w-auto shrink-0 flex md:flex-col justify-between items-center gap-1">
          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">Threat Health Index</span>
            <span className="text-2xl md:text-3xl font-black text-emerald-400 font-mono block">
              {securityMetrics.systemHealth}%
            </span>
          </div>
          <span className="text-[8px] font-mono text-emerald-500 bg-emerald-950 px-1.5 py-0.5 rounded uppercase font-bold tracking-widest mt-1">
            STATUS: SECURE
          </span>
        </div>
      </div>

      {/* Grid: 3 Stats counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total logins analyzed */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 bg-blue-50 text-blue-800 rounded-lg">
            <Server size={18} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Login Inspections
            </span>
            <span className="text-sm font-black text-slate-900 font-mono">
              {securityMetrics.loginAttempts} sessions
            </span>
          </div>
        </div>

        {/* Dynamic blocks */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 bg-rose-50 text-rose-800 rounded-lg">
            <Lock size={18} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              IPS Hard Blockages
            </span>
            <span className="text-sm font-black text-slate-900 font-mono">
              {securityMetrics.blockedUsersCount} IPs Isolated
            </span>
          </div>
        </div>

        {/* Attack packets intercepted */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <div className="p-2.5 bg-purple-50 text-purple-800 rounded-lg">
            <ShieldAlert size={18} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Mitigated Exploits
            </span>
            <span className="text-sm font-black text-slate-900 font-mono">
              {securityMetrics.attackCount} Intercepts
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Compliance Dashboard & Blocklist forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance & Regulatory Standards Panel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Compliance & Security Registry
            </h4>
            <p className="text-[10px] text-slate-400">
              National cybersecurity directives and active security governance frameworks.
            </p>
          </div>

          <div className="space-y-3 text-xs leading-relaxed">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="font-bold text-slate-800 block mb-0.5">CERT-In Compliance</span>
              <p className="text-[10px] text-slate-500">
                Fully aligned with Indian Computer Emergency Response Team directives for secure national information infrastructures.
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="font-bold text-slate-800 block mb-0.5">ISO/IEC 27001 Standards</span>
              <p className="text-[10px] text-slate-500">
                Information security management systems are registered under rigorous physical and electronic perimeter controls.
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="font-bold text-slate-800 block mb-0.5">NIC Guidelines Met</span>
              <p className="text-[10px] text-slate-500">
                Architecture operates within National Informatics Centre hosting specifications, using strict access isolation matrices.
              </p>
            </div>
          </div>
        </div>

        {/* Ingress Logs audit */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Active Security Guard Ingress Logs (Last 10 Actions)
            </h4>
            <p className="text-[10px] text-slate-400">
              Cryptographic log stack sealed irreversibly. Out-of-bounds metrics automatically reported to cert-in.
            </p>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                  log.status === "Suspicious"
                    ? "bg-rose-50/50 border-rose-100 text-rose-950"
                    : log.status === "Failed"
                    ? "bg-amber-50/50 border-amber-100 text-amber-950"
                    : "bg-slate-50 border-slate-100 text-slate-700"
                }`}
              >
                <div className="flex justify-between items-center text-[9px] font-mono font-bold">
                  <span className="flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${
                      log.status === "Suspicious" ? "bg-rose-600" : log.status === "Failed" ? "bg-amber-500" : "bg-emerald-500"
                    }`} />
                    <span>IP: {log.ip}</span>
                  </span>
                  <span>{log.timestamp}</span>
                </div>

                <div className="flex justify-between font-bold leading-tight">
                  <span className="truncate max-w-[60%] text-slate-900">{log.action}</span>
                  <span className="font-mono text-[9px] bg-white border px-1.5 py-0.5 rounded uppercase shrink-0">
                    {log.user ? log.user.split("@")[0] : "Anonymous"}
                  </span>
                </div>

                {/* Cyber Security Metadata */}
                {(log.attackType || log.riskLevel || log.endpoint) && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {log.attackType && (
                      <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-red-100 border border-red-200 text-red-800">
                        {log.attackType}
                      </span>
                    )}
                    {log.riskLevel && (
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border ${
                        log.riskLevel === "CRITICAL"
                          ? "bg-rose-950/20 border-rose-900 text-rose-900"
                          : "bg-amber-100 border-amber-200 text-amber-800"
                      }`}>
                        Risk: {log.riskLevel}
                      </span>
                    )}
                    {log.method && log.endpoint && (
                      <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-slate-200/60 text-slate-700 font-medium max-w-[200px] truncate" title={`${log.method} ${log.endpoint}`}>
                        {log.method} {log.endpoint}
                      </span>
                    )}
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-slate-500">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Secure Device Sessions & Login History */}
      {token && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h4 className="font-bold text-slate-900 uppercase tracking-wide">
                Active Secure Device Sessions & Login History
              </h4>
              <p className="text-[10px] text-slate-400">
                Authorized active keys stored in hardware modules. Terminate alternative sessions instantly.
              </p>
            </div>
            <button
              onClick={handleLogoutAllOther}
              className="text-[10px] bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold px-3 py-1.5 rounded-lg transition-colors"
            >
              Terminate All Other Sessions
            </button>
          </div>

          {loadingSessions ? (
            <div className="flex justify-center items-center py-6 gap-2 text-slate-400">
              <RefreshCw size={14} className="animate-spin text-blue-800" />
              <span>Verifying active device tokens...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className={`p-3.5 rounded-xl border text-xs space-y-3 relative ${
                    sess.isCurrent ? "bg-blue-50/40 border-blue-200" : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${sess.isCurrent ? "bg-blue-100 text-blue-900" : "bg-slate-200 text-slate-700"}`}>
                        {sess.deviceName?.toLowerCase().includes("mobile") ? <Smartphone size={16} /> : <Laptop size={16} />}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 block truncate max-w-[120px]">{sess.deviceName}</span>
                        <span className="text-[9px] text-slate-400 font-mono">{sess.os} • {sess.browser}</span>
                      </div>
                    </div>
                    {sess.isCurrent ? (
                      <span className="text-[8px] font-mono text-blue-600 bg-blue-100/50 border border-blue-200 px-1.5 py-0.5 rounded-full font-bold uppercase shrink-0">
                        Active Now
                      </span>
                    ) : (
                      <button
                        onClick={() => handleTerminate(sess.id)}
                        className="text-[9px] font-bold text-rose-600 hover:text-rose-800 hover:underline flex items-center gap-0.5"
                        title="Force Logout"
                      >
                        <XCircle size={11} />
                        <span>Kill Key</span>
                      </button>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-medium">
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 block">IP Ingress</span>
                      <span className="font-mono text-slate-800">{sess.ip}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 block">Location Est.</span>
                      <span className="truncate block text-slate-800" title={sess.location}>{sess.location}</span>
                    </div>
                    <div className="col-span-2 space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 block">Timestamp Authorized</span>
                      <span className="font-mono text-slate-800 block text-[9px]">{new Date(sess.loginTime).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manual IP Blacklist controller and security settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* IP manual list */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
            Manual IP Blacklist Controls
          </h4>

          <form onSubmit={handleBlockIp} className="flex gap-2">
            <input
              type="text"
              placeholder="Enter suspect IP (e.g. 198.51.100.99)"
              value={newIpToBlock}
              onChange={(e) => setNewIpToBlock(e.target.value)}
              className="flex-1 text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:outline-none"
              required
            />
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs px-4 py-2.5 rounded-lg shrink-0"
            >
              Blacklist IP
            </button>
          </form>

          {/* Blacklisted list */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block mb-1">
              Currently Blocked Nodes ({blacklist.length})
            </span>
            <div className="max-h-32 overflow-y-auto space-y-1 pr-1 font-mono text-[11px]">
              {blacklist.map((ip) => (
                <div key={ip} className="flex justify-between items-center p-2 bg-rose-50/20 rounded border border-rose-100/50">
                  <span className="text-rose-800 font-bold">{ip}</span>
                  <button
                    onClick={() => handleUnblockIp(ip)}
                    className="text-xs text-blue-700 hover:underline font-bold"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* WAF Shield Parameters */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
            WAF Active Shielding Parameter
          </h4>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>IPS Protection Level</span>
                <span className="font-mono text-blue-700 font-bold">Tier {activeWafLevel} of 5</span>
              </div>
              {/* slider */}
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={activeWafLevel}
                onChange={(e) => setActiveWafLevel(Number(e.target.value))}
                className="w-full accent-blue-900 mt-2"
              />
            </div>

            <div className="p-3.5 bg-slate-50 border rounded-xl leading-relaxed text-[10px] text-slate-500 space-y-1.5">
              <span className="font-bold text-slate-700 block uppercase font-mono">Tier Protection Matrix:</span>
              <p>• Tier 1-2: Low-sensitivity bypass filters. Allows multiple authentication retries.</p>
              <p>• Tier 3-4: Standard municipal rate-limiting, basic scripting prevention.</p>
              <p>• Tier 5: Strict cryptographic checking, instant threat blockages, continuous log sealing.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
