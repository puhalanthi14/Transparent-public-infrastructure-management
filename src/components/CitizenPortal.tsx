/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { UserRole, Complaint, Project } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  UserCheck,
  ShieldAlert,
  AlertTriangle,
  UploadCloud,
  FileText,
  Clock,
  Bookmark,
  Bell,
  CheckCircle,
  Fingerprint,
  Send,
  Eye
} from "lucide-react";

interface CitizenPortalProps {
  onSelectProject: (projectId: string) => void;
  prefilledProjectId?: string;
  onClearPrefilledId?: () => void;
}

export const CitizenPortal: React.FC<CitizenPortalProps> = ({
  onSelectProject,
  prefilledProjectId,
  onClearPrefilledId
}) => {
  const {
    currentUser,
    activeRole,
    complaints,
    projects,
    createComplaint,
    updateUserVerification,
    allUsers,
    uploadFile,
    checkDuplicate
  } = useApp() as any;

  // Complaint Form States
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Water Resources & Sanitation");
  const [description, setDescription] = useState("");
  const [targetProjectId, setTargetProjectId] = useState(prefilledProjectId || "");
  const [attachedPhoto, setAttachedPhoto] = useState<string | null>(null);
  
  // Custom File Scan State
  const [fileScanning, setFileScanning] = useState(false);
  const [fileSafe, setFileSafe] = useState(false);

  // Duplicate Check State
  const [duplicateCheckResult, setDuplicateCheckResult] = useState<any | null>(null);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  // Verification States
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [nationalId, setNationalId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  // Filter complaints filed by current logged in user
  const myComplaints = complaints.filter(
    (c) => c.citizenEmail.toLowerCase() === (currentUser?.email || "anonymous").toLowerCase()
  );

  // Filter saved bookmarks
  const savedProjects = projects.filter((p) =>
    currentUser?.savedProjectIds.includes(p.id)
  );

  // Run duplicate check on-demand or pre-submit
  const handleCheckDuplicates = async () => {
    if (!title.trim() || !description.trim()) {
      alert("Please enter a title and description first to perform automated duplicate validation.");
      return;
    }
    setCheckingDuplicates(true);
    try {
      const selectedProj = projects.find((p) => p.id === targetProjectId);
      const complaintLocation = selectedProj 
        ? selectedProj.location 
        : {
            country: "India",
            state: "Delhi",
            district: "New Delhi",
            city: "New Delhi Municipality",
            ward: "Ward A (Connaught Place)"
          };
      const res = await checkDuplicate(title, description, complaintLocation);
      setDuplicateCheckResult(res);
      if (!res.isDuplicate) {
        alert("Success! No duplicate reports detected in your ward area. You may safely proceed.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCheckingDuplicates(false);
    }
  };

  // Form submission handler
  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert("Please populate the complaint title and description.");
      return;
    }

    const selectedProj = projects.find((p) => p.id === targetProjectId);
    const complaintLocation = selectedProj 
      ? selectedProj.location 
      : {
          country: "India",
          state: "Delhi",
          district: "New Delhi",
          city: "New Delhi Municipality",
          ward: "Ward A (Connaught Place)"
        };

    const res = await createComplaint({
      title,
      description,
      category,
      projectId: targetProjectId || undefined,
      location: complaintLocation,
      photoUrl: attachedPhoto || undefined
    });

    if (res?.success) {
      setTitle("");
      setDescription("");
      setTargetProjectId("");
      setAttachedPhoto(null);
      setFileSafe(false);
      setDuplicateCheckResult(null);
      if (onClearPrefilledId) onClearPrefilledId();
      alert("Incident filed on National Public Ledger. Routing status determined instantly by Swarajya AI Core.");
    } else {
      alert(res?.error || "Grievance filing failed. Please check connection.");
    }
  };

  // Real File upload and sandbox anti-virus scanning
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileScanning(true);
      setFileSafe(false);
      
      try {
        const res = await uploadFile(file);
        if (res.success && res.downloadUrl) {
          setFileSafe(true);
          setAttachedPhoto(res.downloadUrl);
        } else {
          alert(res.error || "Sandbox rejected file upload.");
        }
      } catch (err) {
        alert("Antivirus scan intercepted a potential execution exploit.");
      } finally {
        setFileScanning(false);
      }
    }
  };

  // Mock Verification process
  const triggerOtpSend = () => {
    if (!nationalId.trim()) {
      alert("Please input a valid Aadhaar National ID number.");
      return;
    }
    setOtpSent(true);
    alert("Secure OTP sent to Aadhaar-registered mobile number.");
  };

  const handleVerifyOtpSubmit = () => {
    if (otpCode !== "1234") {
      alert("Invalid OTP code. Please input '1234' for simulation purposes.");
      return;
    }

    setVerifying(true);
    setTimeout(() => {
      if (currentUser) {
        updateUserVerification(currentUser.id, "Verified");
      }
      setVerifying(false);
      setOtpSent(false);
      setShowVerificationModal(false);
      setNationalId("");
      setOtpCode("");
      alert("Aadhaar database matched! Your verification status has been updated to VERIFIED.");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Verification Status Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-xl ${currentUser?.verificationStatus === "Verified" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
            <UserCheck size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                Citizen Account Level:
              </h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase ${
                currentUser?.verificationStatus === "Verified"
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-white"
              }`}>
                {currentUser?.verificationStatus || "Standard Citizen"}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {currentUser?.verificationStatus === "Verified"
                ? "Your identity is cryptographic-linked. Your complaints receive automated VIP fast-track audit."
                : "Standard Citizen. Verify identity with national ID to unlock priority status."}
            </p>
          </div>
        </div>

        {currentUser?.verificationStatus !== "Verified" && (
          <button
            onClick={() => setShowVerificationModal(true)}
            className="bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs px-4 py-2 rounded-lg transition-all flex items-center gap-1 shrink-0 shadow-sm"
          >
            <Fingerprint size={14} />
            Link Aadhaar National ID
          </button>
        )}
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form and complaints */}
        <div className="lg:col-span-2 space-y-6">
          {/* File Complaint form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Log New Infrastructure Incident / Delay Report
              </h4>
              <p className="text-[10px] text-slate-400">
                Provide precise details. Photos are scanned automatically for malicious packets.
              </p>
            </div>

            <form onSubmit={handleComplaintSubmit} className="space-y-4 text-xs">
              {/* Title */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Incident Title</label>
                <input
                  type="text"
                  placeholder="e.g., Extreme Detour Flooding / Trench left open overnight without hazard lights"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 bg-slate-50"
                  required
                />
              </div>

              {/* Grid 2 specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Sector Category */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Civic Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Water Resources & Sanitation">Water Resources & Sanitation</option>
                    <option value="Roads & Bridges">Roads & Bridges</option>
                    <option value="Power & Energy">Power & Energy</option>
                    <option value="Urban Greenery & Parks">Urban Greenery & Parks</option>
                  </select>
                </div>

                {/* Target Project linked */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Linked Infrastructure Contract (Optional)</label>
                  <select
                    value={targetProjectId}
                    onChange={(e) => setTargetProjectId(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">None / General ward area</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Factual Incident Description</label>
                <textarea
                  rows={4}
                  placeholder="Provide precise location markers, times of day, and the exact nature of public hazard or delay..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 bg-slate-50"
                  required
                />
              </div>

              {/* Photo Upload Simulator */}
              <div className="space-y-2">
                <label className="font-semibold text-slate-700 block">Attach Visual Evidence (Photos/Geotags)</label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-1/2 border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-lg p-4 bg-slate-50/50 text-center relative cursor-pointer">
                    <input
                      type="file"
                      id="complaint-photo-upload"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <label htmlFor="complaint-photo-upload" className="cursor-pointer space-y-1 block">
                      <UploadCloud size={24} className="mx-auto text-slate-400" />
                      <span className="text-[10px] font-bold text-blue-700 hover:underline block">
                        Upload Photo
                      </span>
                    </label>
                  </div>

                  {/* Status Indicator */}
                  <div className="w-full sm:w-1/2 flex items-center justify-center p-3 rounded-lg border border-slate-100 bg-slate-50 h-[64px]">
                    {fileScanning && (
                      <div className="flex items-center gap-2 font-mono text-[9px] text-amber-700 font-bold animate-pulse">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                        <span>VIRUS SCANNING ACTIVE...</span>
                      </div>
                    )}
                    {fileSafe && (
                      <div className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-800 font-bold">
                        <CheckCircle size={15} className="text-emerald-600" />
                        <span>IMAGE SCAN CLEAN & ENCRYPTED</span>
                      </div>
                    )}
                    {!fileScanning && !fileSafe && (
                      <span className="text-[9px] text-slate-400">No media attached</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Duplicate check button and banner */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">Scan for similar grievances in this ward before submitting:</span>
                  <button
                    type="button"
                    onClick={handleCheckDuplicates}
                    disabled={checkingDuplicates}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] rounded border border-slate-200 transition-all flex items-center gap-1"
                  >
                    {checkingDuplicates ? "Scanning..." : "Check for Duplicates"}
                  </button>
                </div>

                {duplicateCheckResult && (
                  <div className={`p-3 rounded-xl border text-[11px] ${
                    duplicateCheckResult.isDuplicate 
                      ? "bg-rose-50 text-rose-900 border-rose-200" 
                      : "bg-emerald-50 text-emerald-950 border-emerald-200"
                  }`}>
                    {duplicateCheckResult.isDuplicate ? (
                      <div className="space-y-1">
                        <p className="font-bold flex items-center gap-1 text-rose-800">
                          <AlertTriangle size={14} /> Similar Complaint Detected
                        </p>
                        <p className="text-rose-700">
                          Another citizen in your area reported: <strong>"{duplicateCheckResult.duplicateOf.title}"</strong> ({duplicateCheckResult.duplicateOf.status})
                        </p>
                        <p className="text-xs text-rose-600 mt-1 italic">
                          Summary: {duplicateCheckResult.duplicateOf.summary}
                        </p>
                      </div>
                    ) : (
                      <p className="font-bold text-emerald-800 flex items-center gap-1">
                        <CheckCircle size={14} className="text-emerald-600" /> Safe to submit! No matching duplicate complaints found.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full text-center bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-1 shadow-sm"
              >
                <Send size={13} />
                <span>Submit Infraction Report to Municipal Auditor</span>
              </button>
            </form>
          </div>

          {/* Citizen complaint history tracker */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              My Infraction Tracking Desk ({myComplaints.length} Reports)
            </h4>

            <div className="space-y-4">
              {myComplaints.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  You haven't filed any infrastructure complaints from this session.
                </div>
              ) : (
                myComplaints.map((comp) => (
                  <div
                    key={comp.id}
                    className="p-4 border border-slate-200 rounded-xl space-y-3 hover:border-slate-300 transition-all text-xs"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[9px] text-slate-400 font-mono block">REF ID: {comp.id}</span>
                        <h5 className="font-bold text-slate-800 leading-tight mt-0.5">{comp.title}</h5>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold ${
                        comp.status === "Resolved"
                          ? "bg-emerald-100 text-emerald-800"
                          : comp.status === "In Progress"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}>
                        {comp.status}
                      </span>
                    </div>

                    <p className="text-slate-600 leading-relaxed text-[11px]">{comp.description}</p>

                    {comp.aiAnalysis && (
                      <div className="bg-blue-50/40 p-3 rounded-lg border border-blue-100/50 space-y-2 mt-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-blue-900 flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                            Swarajya AI Core Auditor Details
                          </span>
                          <span className="text-[8px] font-mono bg-blue-100 text-blue-900 px-1.5 py-0.5 rounded font-black">
                            {comp.aiAnalysis.modelVersion || "GOI-NIMS-V1.1.0"}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-slate-600">
                          <div>
                            <span className="text-[8px] text-slate-400 block uppercase">Severity</span>
                            <span className="font-semibold text-slate-800">{comp.aiAnalysis.severity || "Medium"}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 block uppercase">Priority</span>
                            <span className="font-semibold text-slate-800">{comp.aiAnalysis.priority || "Medium"}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 block uppercase">Est. Repair Cost</span>
                            <span className="font-semibold text-slate-800">{comp.aiAnalysis.estimatedDamage || "₹35,000"}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 block uppercase">Confidence Rating</span>
                            <span className="font-bold text-blue-700">{comp.aiAnalysis.confidenceScore || 92}%</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px] border-t border-blue-100/30 pt-1.5">
                          <div className="flex items-center gap-1">
                            <span className="text-[8px] text-slate-400 uppercase">Spam Score:</span>
                            <span className={`font-mono text-[9px] font-bold ${comp.aiAnalysis.spamScore > 50 ? "text-rose-600" : "text-emerald-700"}`}>
                              {comp.aiAnalysis.spamScore || 12}%
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[8px] text-slate-400 uppercase">Fraud Risk:</span>
                            <span className={`font-mono text-[9px] font-bold ${comp.aiAnalysis.fraudRiskScore > 50 ? "text-rose-600" : "text-emerald-700"}`}>
                              {comp.aiAnalysis.fraudRiskScore || 8}%
                            </span>
                          </div>
                        </div>

                        {comp.aiAnalysis.aiSummary && (
                          <div className="text-[10px] text-slate-500 bg-white/70 p-1.5 rounded border border-blue-100/20 italic mt-1 text-center">
                            " {comp.aiAnalysis.aiSummary} "
                          </div>
                        )}
                      </div>
                    )}

                    {/* Timeline workflow log */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2">
                      <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">
                        Audit Resolution Steps
                      </span>
                      <div className="relative pl-3.5 border-l border-slate-200 space-y-2 text-[10px]">
                        {comp.logs.map((log, idx) => (
                          <div key={idx} className="relative">
                            <span className="absolute left-[-18px] top-[3px] h-1.5 w-1.5 bg-blue-900 rounded-full" />
                            <div className="flex justify-between font-semibold text-slate-700">
                              <span>{log.status}</span>
                              <span className="text-[8px] text-slate-400 font-mono">
                                {log.timestamp.split("T")[0]}
                              </span>
                            </div>
                            <p className="text-slate-500 mt-0.5">{log.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Saved project list */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Saved Auditing Channels ({savedProjects.length})
            </h4>

            <div className="space-y-3">
              {savedProjects.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No saved channels. Bookmark projects inside the main directory.
                </div>
              ) : (
                savedProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onSelectProject(p.id)}
                    className="p-3 border border-slate-200 rounded-xl hover:border-slate-300 transition-all cursor-pointer flex justify-between items-center text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800 block truncate max-w-[150px] leading-tight">
                        {p.name}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        Score: {p.transparencyScore}% • {p.status}
                      </span>
                    </div>
                    <Bookmark size={14} className="text-blue-700 fill-blue-700" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Verification Aadhaar Modal Overlay */}
      <AnimatePresence>
        {showVerificationModal && (
          <>
            <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-2xl relative z-[60] text-xs"
              >
                <div className="text-center space-y-1.5 pb-2 border-b border-slate-100">
                  <Fingerprint size={32} className="mx-auto text-blue-900" />
                  <h4 className="font-bold text-slate-900 uppercase tracking-wide">
                    National ID Auditing Sync
                  </h4>
                  <p className="text-[10px] text-slate-500">
                    Verify account status directly with UIDAI central database securely.
                  </p>
                </div>

                {!otpSent ? (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        Enter Aadhaar Number (12 Digits)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., 5567-9908-1122"
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-center font-mono text-xs"
                      />
                    </div>
                    <button
                      onClick={triggerOtpSend}
                      className="w-full text-center bg-blue-900 hover:bg-blue-800 text-white font-bold py-2 rounded-lg"
                    >
                      Request OTP Verification
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block text-center">
                        Input OTP sent to your registered mobile (Enter '1234')
                      </label>
                      <input
                        type="text"
                        placeholder="••••"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-blue-500 text-center font-mono text-sm tracking-widest"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setOtpSent(false)}
                        className="text-center border border-slate-200 text-slate-500 font-bold py-2 rounded-lg"
                      >
                        Back
                      </button>
                      <button
                        onClick={handleVerifyOtpSubmit}
                        className="text-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-1"
                        disabled={verifying}
                      >
                        {verifying ? "Syncing..." : "Verify OTP"}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    setShowVerificationModal(false);
                    setOtpSent(false);
                  }}
                  className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 p-1"
                >
                  ✕
                </button>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
