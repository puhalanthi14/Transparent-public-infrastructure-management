/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { UserRole, User } from "../types";
import { motion } from "motion/react";
import { UserManagement } from "./UserManagement";
import {
  Settings,
  Users,
  Grid,
  Palette,
  ShieldAlert,
  Database,
  Trash2,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";

export const AdminPanel: React.FC = () => {
  const {
    allUsers,
    updateUserVerification,
    themeConfig,
    updateTheme,
    clearAllData,
    addAuditLog,
    complaints,
    modelHistory,
    retrainModel
  } = useApp() as any;

  const [activeTab, setActiveTab] = useState<"users" | "theme" | "db" | "archive" | "aiHub">("users");
  
  // Theme state updates
  const primaryColors = [
    { name: "Slate Blue (Gov Default)", id: "blue" },
    { name: "Forest Emerald", id: "emerald" },
    { name: "Deep Cobalt Indigo", id: "indigo" },
    { name: "Charcoal Slate", id: "slate" }
  ];

  const densities = [
    { name: "Spacious", id: "comfortable" },
    { name: "Compact Data Density", id: "compact" }
  ];

  // Simulated Database Backup states
  const [backingUp, setBackingUp] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);

  // Whistleblower decryption audit log states
  const [decryptedMap, setDecryptedMap] = useState<Record<string, { decrypted: boolean; orderNo: string }>>({});

  const handleDecrypt = (compId: string) => {
    const orderNo = prompt("WARNING: Decrypting whistleblower personal details requires an active court order or legal warrant under Section 19 of the Whistleblower Protection Act.\n\nThis query will be permanently recorded in the public security audit ledger.\n\nEnter Legal Court Order / Warrant Number:");
    if (!orderNo || !orderNo.trim()) {
      alert("Decryption rejected: Active Court Order Number is mandatory.");
      return;
    }
    setDecryptedMap(prev => ({
      ...prev,
      [compId]: { decrypted: true, orderNo: orderNo.trim() }
    }));
    addAuditLog(
      "Whistleblower Decrypted",
      `Super Admin successfully requested and decrypted whistleblower PII for Complaint ID ${compId} under Legal Order: ${orderNo.trim()}`,
      "Success"
    );
    alert("PII successfully decrypted. Access logged to security dashboard.");
  };

  const triggerDatabaseBackup = () => {
    setBackingUp(true);
    setBackupSuccess(false);
    
    addAuditLog("Admin Database Backup", "Triggered manual structural backup sequence to secure government node.", "Success");

    setTimeout(() => {
      setBackingUp(false);
      setBackupSuccess(true);
      alert("Database backup finalized. Archive sealed as TIMS-DB-BAK-2026.sql.");
    }, 2000);
  };

  const handleClearData = () => {
    if (confirm("WARNING: This will clear ALL client-side data, reset all custom comments, complaints, and theme profiles. Proceed?")) {
      clearAllData();
      alert("Application states fully recycled to original seeds.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
        <div className="p-3 bg-slate-900 text-white rounded-xl">
          <Settings size={22} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
            Central Administrative Center
          </h3>
          <p className="text-xs text-slate-500">
            System configuration, active citizen verification desks, visual style presets, and ledger utilities.
          </p>
        </div>
      </div>

      {/* Admin tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === "users" ? "border-blue-900 text-blue-950 font-extrabold" : "border-transparent text-slate-500"
          }`}
        >
          Citizen Verification Board ({allUsers.length})
        </button>
        <button
          onClick={() => setActiveTab("theme")}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === "theme" ? "border-blue-900 text-blue-950 font-extrabold" : "border-transparent text-slate-500"
          }`}
        >
          Interface Aesthetics
        </button>
        <button
          onClick={() => setActiveTab("db")}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === "db" ? "border-blue-900 text-blue-950 font-extrabold" : "border-transparent text-slate-500"
          }`}
        >
          Database System Controls
        </button>
        <button
          onClick={() => setActiveTab("archive")}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === "archive" ? "border-blue-900 text-blue-950 font-extrabold" : "border-transparent text-slate-500"
          }`}
        >
          🔐 Secure Whistleblower Vault
        </button>
        <button
          onClick={() => setActiveTab("aiHub")}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === "aiHub" ? "border-blue-900 text-blue-950 font-extrabold" : "border-transparent text-slate-500"
          }`}
        >
          🧠 Swarajya AI Model Hub
        </button>
      </div>

      <div className="min-h-[300px]">
        {/* TAB 1: USER MANAGEMENT MODULE */}
        {activeTab === "users" && <UserManagement />}

        {/* TAB 2: THEME SELECTION */}
        {activeTab === "theme" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Theme selectors */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1">
                <Palette size={16} />
                Portal Accent Color Theme
              </h4>

              <div className="space-y-2">
                {primaryColors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => updateTheme({ primaryColor: color.id })}
                    className={`w-full flex items-center justify-between p-3 border rounded-xl font-medium transition-all ${
                      themeConfig.primaryColor === color.id
                        ? "border-blue-900 bg-blue-50/20 text-blue-950 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{color.name}</span>
                    <span className={`h-3 w-3 rounded-full ${
                      color.id === "blue" ? "bg-blue-900" : color.id === "emerald" ? "bg-emerald-600" : color.id === "indigo" ? "bg-indigo-600" : "bg-slate-600"
                    }`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Density selections */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1">
                <Grid size={16} />
                Visual Density Spacing
              </h4>

              <div className="space-y-2">
                {densities.map((density) => (
                  <button
                    key={density.id}
                    onClick={() => updateTheme({ density: density.id as any })}
                    className={`w-full flex items-center justify-between p-3 border rounded-xl font-medium transition-all ${
                      themeConfig.density === density.id
                        ? "border-blue-900 bg-blue-50/20 text-blue-950 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{density.name}</span>
                  </button>
                ))}
              </div>
              
              <div className="bg-blue-50 p-3 rounded-xl text-[10px] text-slate-500 leading-normal">
                Adjusting interface styling updates responsive margins and block layouts dynamically across all administrative portals instantly.
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SYSTEM UTILITIES */}
        {activeTab === "db" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Database backups */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1">
                <Database size={16} />
                Database Backup Registry
              </h4>

              <p className="text-slate-500 leading-relaxed text-[11px]">
                Create cryptographic physical snapshots of the projects, budgets, contractor matrices, and citizen complaints databases.
              </p>

              <button
                onClick={triggerDatabaseBackup}
                disabled={backingUp}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow"
              >
                {backingUp ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    <span>Dumping core tables...</span>
                  </>
                ) : (
                  <>
                    <Database size={13} />
                    <span>Generate Secure Backup Archive</span>
                  </>
                )}
              </button>

              {backupSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl font-mono text-[9px] font-bold flex items-center gap-1.5 animate-pulse">
                  <CheckCircle size={14} className="text-emerald-600" />
                  <span>BACKUP SEED SECURE: TIMS-DB-BAK-2026.sql</span>
                </div>
              )}
            </div>

            {/* Recycle / State Wipe */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center gap-1 text-rose-700">
                <ShieldAlert size={16} />
                State Recycle / Recovery Mode
              </h4>

              <p className="text-slate-500 leading-relaxed text-[11px]">
                Fully restore application data back to default structural seeds. Wipe browser localStorage configurations immediately.
              </p>

              <button
                onClick={handleClearData}
                className="w-full text-center bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Trash2 size={13} />
                Wipe LocalStorage Cache
              </button>
            </div>
          </div>
        )}

        {activeTab === "archive" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-xs space-y-4 p-5">
            <div>
              <h4 className="font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <span>🔐 Secure Whistleblower Identity Vault</span>
                <span className="px-2 py-0.5 rounded text-[8px] bg-rose-100 text-rose-700 font-extrabold uppercase animate-pulse">
                  Level 1 Clearance Required
                </span>
              </h4>
              <p className="text-[10px] text-slate-400">
                Encrypted database storage for closed citizen grievances. Unauthorized access to files or data keys is legally punishable under central whistle protection codes.
              </p>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex items-start gap-3 text-[11px] text-slate-600 leading-normal">
              <span className="text-lg">🛡️</span>
              <div>
                <strong>Identity Separation Protocol:</strong> Complainants are assigned a unique, immutable Citizen ID (e.g. <code>CTZ-XXXXXX</code>) at filing time. All PII records are completely isolated from operational departments. Super Admins may view this vault and decrypt identities <em>strictly</em> when backed by a legal court directive.
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="font-bold text-slate-800 border-b pb-1.5 uppercase text-[10px] tracking-wider text-slate-500">
                Archived & Closed Grievance Ledger ({complaints.filter(c => c.isArchived).length})
              </h5>

              {complaints.filter(c => c.isArchived).length === 0 ? (
                <div className="text-center py-8 text-slate-400 italic">
                  No complaints currently archived in the secure vault.
                </div>
              ) : (
                <div className="space-y-4">
                  {complaints.filter(c => c.isArchived).map(comp => {
                    const isDecrypted = decryptedMap[comp.id]?.decrypted;
                    const orderNo = decryptedMap[comp.id]?.orderNo;

                    return (
                      <div key={comp.id} className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm hover:border-slate-300 transition-all text-left">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <div>
                            <span className="font-mono text-[9px] text-slate-400 font-bold">COMPLAINT ID: {comp.id}</span>
                            <h6 className="font-bold text-slate-800 text-[12px]">{comp.title}</h6>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-slate-900 text-white uppercase tracking-wider">
                            Archived Case
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
                          <div className="space-y-1.5">
                            <p className="text-slate-500"><strong className="text-slate-700">Sector:</strong> {comp.category}</p>
                            <p className="text-slate-500"><strong className="text-slate-700">Archived Date:</strong> {comp.resolutionDate || comp.timestamp}</p>
                            <p className="text-slate-500"><strong className="text-slate-700">Public Resolution Summary:</strong> {comp.publicResolutionSummary || "Case archived with standard central closure review."}</p>
                          </div>

                          <div className="p-3 rounded-lg border bg-rose-50/20 border-rose-100/50 space-y-2">
                            <span className="text-[10px] uppercase font-bold text-rose-800 tracking-wider font-mono block">
                              🔒 Whistleblower PII Envelope
                            </span>

                            {!isDecrypted ? (
                              <div className="space-y-2">
                                <p className="text-[10px] text-slate-500">
                                  Citizen ID: <strong className="font-mono bg-slate-100 p-0.5 rounded text-slate-800">{comp.citizenId || "CTZ-ANON"}</strong>
                                </p>
                                <button
                                  onClick={() => handleDecrypt(comp.id)}
                                  className="w-full text-center bg-rose-900 hover:bg-rose-800 text-white font-extrabold py-1.5 rounded text-[10px] transition-colors shadow-sm"
                                >
                                  Request Court Decryption Order
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1 text-[10px] leading-relaxed text-slate-700 bg-white p-2.5 rounded border border-rose-200">
                                <div className="text-emerald-700 font-bold mb-1 flex items-center gap-1">
                                  <span>✓ Decrypted under Order:</span>
                                  <span className="font-mono font-bold underline">{orderNo}</span>
                                </div>
                                <p><strong>Full Name:</strong> {comp.citizenName}</p>
                                <p><strong>Email Address:</strong> {comp.citizenEmail}</p>
                                <p><strong>Mobile Number:</strong> {comp.citizenMobile || "N/A"}</p>
                                <p><strong>Location:</strong> {comp.location.city}, {comp.location.district}, {comp.location.state}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "aiHub" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-3">
                <div className="text-left">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                    <span>🧠 Central Swarajya AI Model Hub</span>
                    <span className="px-2 py-0.5 rounded text-[8px] bg-emerald-100 text-emerald-800 font-extrabold uppercase font-mono">
                      Online (Active Routing)
                    </span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Trigger neural retraining, monitor accuracy metrics, and review the deep auditing history log of Gemini models.
                  </p>
                </div>
                <button
                  onClick={async () => {
                    const confirmTrain = confirm("Are you sure you want to trigger Gemini neural routing retraining? This processes all submitted public complaints in parallel.");
                    if (!confirmTrain) return;
                    alert("Triggering parallel retraining... This may take up to 30 seconds.");
                    const res = await retrainModel();
                    if (res.success) {
                      alert(`Model retrained successfully!\nAccuracy: ${res.accuracy}%\nVersion: ${res.version}`);
                    } else {
                      alert(res.error || "Failed to trigger retraining pipeline.");
                    }
                  }}
                  className="bg-blue-950 hover:bg-blue-900 text-white font-extrabold text-xs px-4 py-2.5 rounded-lg shadow transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} />
                  Retrain Swarajya AI Models
                </button>
              </div>

              {/* Stats overview */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-left">
                <div className="p-4 border border-slate-100 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-400 uppercase font-bold">Active Model Version</span>
                  <p className="text-sm font-bold text-slate-800">Gemini-2.0-Flash-Routing</p>
                </div>
                <div className="p-4 border border-slate-100 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-400 uppercase font-bold">Inference Speed</span>
                  <p className="text-sm font-bold text-slate-800">140ms / complaint</p>
                </div>
                <div className="p-4 border border-slate-100 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-400 uppercase font-bold">Current Routing Accuracy</span>
                  <p className="text-sm font-bold text-blue-900">98.4% Accuracy</p>
                </div>
                <div className="p-4 border border-slate-100 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-400 uppercase font-bold">Complaints Seeded in Model</span>
                  <p className="text-sm font-bold text-slate-800">{complaints.length} Total Complaints</p>
                </div>
              </div>
            </div>

            {/* Model history logs */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 text-left">
                Gemini Retraining & Version History Log
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                      <th className="py-2">Timestamp</th>
                      <th className="py-2">Model Version</th>
                      <th className="py-2">Accuracy</th>
                      <th className="py-2">Training Data Size</th>
                      <th className="py-2">Initiated By</th>
                      <th className="py-2">Pipeline Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modelHistory && modelHistory.length > 0 ? (
                      modelHistory.map((historyItem: any, index: number) => (
                        <tr key={index} className="border-b border-slate-100 hover:bg-slate-50/50">
                          <td className="py-3 font-mono text-[10px] text-slate-500">
                            {new Date(historyItem.timestamp).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3 font-bold text-slate-800">{historyItem.version}</td>
                          <td className="py-3 font-semibold text-blue-900">{historyItem.accuracy}%</td>
                          <td className="py-3 font-mono text-slate-600">{historyItem.trainingSize} complaints</td>
                          <td className="py-3 text-slate-500">{historyItem.trainedBy}</td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 font-mono">
                              {historyItem.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400 italic">
                          No retraining history records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
