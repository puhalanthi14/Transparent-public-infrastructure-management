/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { ProjectStatus, Project } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Calendar,
  Building2,
  TrendingUp,
  MapPin,
  Award,
  FileText,
  MessageSquare,
  History,
  Download,
  AlertTriangle,
  Send,
  Star,
  Camera,
  UploadCloud,
  CheckCircle,
  ShieldCheck,
  Cpu
} from "lucide-react";

interface ProjectDetailProps {
  projectId: string;
  onBack: () => void;
  onOpenComplaintForm: (prefilledProjectId: string) => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({
  projectId,
  onBack,
  onOpenComplaintForm
}) => {
  const { projects, addProjectComment, activeRole, currentUser } = useApp();
  const project = projects.find((p) => p.id === projectId);

  const [activeTab, setActiveTab] = useState<"technical" | "progress" | "feedback" | "history">("technical");
  
  // Feedback States
  const [commentText, setCommentText] = useState("");
  const [userRating, setUserRating] = useState<number>(5);
  
  // Custom File Uploader States
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string; status: "scanning" | "safe" }[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  if (!project) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
        <AlertTriangle className="mx-auto text-amber-500 mb-2" size={32} />
        <h3 className="font-bold text-slate-800">Project Not Found</h3>
        <button onClick={onBack} className="text-xs text-blue-700 font-bold hover:underline mt-2">
          Back to Directory
        </button>
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const statusConfig: Record<ProjectStatus, { label: string; bg: string; text: string }> = {
    [ProjectStatus.PLANNING]: { label: "Planning Stage", bg: "bg-sky-50", text: "text-sky-700" },
    [ProjectStatus.AWAITING_APPROVAL]: { label: "Awaiting Approval", bg: "bg-slate-100", text: "text-slate-700" },
    [ProjectStatus.TENDER_PUBLISHED]: { label: "Tender Published", bg: "bg-indigo-50", text: "text-indigo-700" },
    [ProjectStatus.TENDER_AWARDED]: { label: "Tender Awarded", bg: "bg-teal-50", text: "text-teal-700" },
    [ProjectStatus.WORK_STARTED]: { label: "Work Started", bg: "bg-orange-50", text: "text-orange-700" },
    [ProjectStatus.IN_PROGRESS]: { label: "In Progress", bg: "bg-amber-50", text: "text-amber-800" },
    [ProjectStatus.QUALITY_INSPECTION]: { label: "Quality Inspection", bg: "bg-purple-50", text: "text-purple-700" },
    [ProjectStatus.COMPLETED]: { label: "Completed & Verified", bg: "bg-emerald-50", text: "text-emerald-800" },
    [ProjectStatus.UNDER_MAINTENANCE]: { label: "Under Maintenance", bg: "bg-blue-50", text: "text-blue-700" },
    [ProjectStatus.DELAYED]: { label: "Delayed", bg: "bg-rose-50", text: "text-rose-700" },
    [ProjectStatus.ON_HOLD]: { label: "On Hold", bg: "bg-yellow-50", text: "text-yellow-800" },
    [ProjectStatus.CANCELLED]: { label: "Cancelled", bg: "bg-red-50", text: "text-red-700" },
    [ProjectStatus.ARCHIVED]: { label: "Archived Record", bg: "bg-zinc-100", text: "text-zinc-600" }
  };

  const activeStatus = statusConfig[project.status];

  // Submit dynamic comment + rating
  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addProjectComment(project.id, commentText, userRating);
    setCommentText("");
    setUserRating(5);
  };

  // Upload simulation flow
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files) as File[];
    simulateUploads(files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      simulateUploads(Array.from(e.target.files) as File[]);
    }
  };

  const simulateUploads = (files: File[]) => {
    files.forEach((file) => {
      const fileSizeStr = (file.size / (1024 * 1024)).toFixed(2) + " MB";
      const newFile = { name: file.name, size: fileSizeStr, status: "scanning" as const };
      
      setUploadedFiles((prev) => [newFile, ...prev]);

      // Progress animation
      let prg = 0;
      const interval = setInterval(() => {
        prg += 20;
        setUploadProgress(prg);
        if (prg >= 100) {
          clearInterval(interval);
          setUploadedFiles((prev) =>
            prev.map((f) => (f.name === file.name ? { ...f, status: "safe" } : f))
          );
          setUploadProgress(0);
        }
      }, 300);
    });
  };

  return (
    <div className="space-y-6">
      {/* Back Button HUD */}
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors font-mono"
        >
          <ArrowLeft size={16} />
          BACK TO REGISTRY
        </button>

        <span className="text-[10px] text-slate-400 font-mono">
          DIGITAL SEALS ENFORCED
        </span>
      </div>

      {/* Primary Project Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100">
                {project.tender.tenderNumber}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${activeStatus.bg} ${activeStatus.text}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {activeStatus.label}
              </span>
            </div>
            
            <h2 className="text-lg md:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight">
              {project.name}
            </h2>
            
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin size={14} className="text-rose-500" />
              <span>{project.location.ward}, {project.location.city}, {project.location.state}, {project.location.country}</span>
            </p>
          </div>

          {/* Large circular transparency score badge */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-center shrink-0 w-full md:w-auto flex md:flex-col justify-between md:justify-center items-center gap-2">
            <div>
              <span className="text-[9px] font-bold text-blue-900 uppercase font-mono tracking-wider block">
                Transparency Score
              </span>
              <span className="text-2xl md:text-3xl font-black text-blue-950 font-mono block">
                {project.transparencyScore}%
              </span>
            </div>
            <div className="h-1.5 w-24 bg-slate-200 rounded-full overflow-hidden hidden md:block">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${project.transparencyScore}%` }}
              />
            </div>
            <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
              Level A - Audit OK
            </span>
          </div>
        </div>

        {/* Dynamic progress bar detail */}
        <div className="bg-slate-50 p-4 rounded-xl space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-700 font-mono uppercase tracking-wider text-[10px]">
              Active Physical Construction progress
            </span>
            <span className="font-mono font-bold text-slate-900">{project.progress}% Complete</span>
          </div>
          <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${project.progress}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>START: {project.startDate}</span>
            <span>END ESTIMATE: {project.endDate}</span>
          </div>
        </div>
      </div>

      {/* Tabs Switcher navigation */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab("technical")}
          className={`px-4 py-2 text-xs font-bold transition-all whitespace-nowrap border-b-2 ${
            activeTab === "technical"
              ? "border-blue-900 text-blue-950 font-extrabold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Technical & Financial Ledger
        </button>
        <button
          onClick={() => setActiveTab("progress")}
          className={`px-4 py-2 text-xs font-bold transition-all whitespace-nowrap border-b-2 ${
            activeTab === "progress"
              ? "border-blue-900 text-blue-950 font-extrabold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Comparative Image Gallery
        </button>
        <button
          onClick={() => setActiveTab("feedback")}
          className={`px-4 py-2 text-xs font-bold transition-all whitespace-nowrap border-b-2 ${
            activeTab === "feedback"
              ? "border-blue-900 text-blue-950 font-extrabold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Citizen Audits ({project.comments.length})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2 text-xs font-bold transition-all whitespace-nowrap border-b-2 ${
            activeTab === "history"
              ? "border-blue-900 text-blue-950 font-extrabold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Blockchain Audit Chain
        </button>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[300px]">
        {/* TAB 1: TECHNICAL AND FINANCIAL */}
        {activeTab === "technical" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Spec Columns */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4 border-b border-slate-100">
                {/* Department detail */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">
                    Supervising Department
                  </span>
                  <div className="flex items-center gap-2 text-slate-800">
                    <Building2 className="text-blue-700 shrink-0" size={18} />
                    <span className="text-xs font-semibold">{project.department}</span>
                  </div>
                </div>

                {/* Contractor agency detail */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">
                    Authorized Developer Agency
                  </span>
                  <div className="flex items-center gap-2 text-slate-800">
                    <TrendingUp className="text-blue-700 shrink-0" size={18} />
                    <div>
                      <span className="text-xs font-bold block leading-none">
                        {project.contractor.name}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        Lic: {project.contractor.licenseNumber}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Budget Details */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">
                    Assigned Funding Budget
                  </span>
                  <div className="text-xs font-mono font-black text-slate-900 text-base">
                    {formatCurrency(project.budget)}
                  </div>
                </div>

                {/* GPS details */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">
                    GPS Coordinates
                  </span>
                  <div className="text-xs text-slate-700 font-mono flex items-center gap-1">
                    <Cpu size={14} className="text-slate-400" />
                    <span>Lat {project.gpsLocation.lat}, Lng {project.gpsLocation.lng}</span>
                  </div>
                </div>
              </div>

              {/* Tender specifications details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Tender Framework Bidding Specs
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-xl">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-mono uppercase">Published Date</span>
                    <span className="font-semibold text-slate-700 font-mono">{project.tender.publishedDate}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-mono uppercase">Allocated Budget Limit</span>
                    <span className="font-semibold text-slate-700 font-mono">{formatCurrency(project.tender.allocatedBudget)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-mono uppercase">Opening Date</span>
                    <span className="font-semibold text-slate-700 font-mono">{project.tender.bidOpeningDate}</span>
                  </div>
                </div>
                <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[9px] text-slate-400 font-mono block uppercase mb-1">Developer Eligibility Constraint</span>
                  {project.tender.minimumQualification}
                </div>
              </div>

              {/* Project blueprints & documentation */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Public Project Documentation
                </h4>
                <div className="space-y-2">
                  {project.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:border-slate-300 transition-all text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-slate-100 rounded text-slate-600 font-bold font-mono text-[9px]">
                          {doc.type}
                        </div>
                        <div>
                          <span className="font-bold text-slate-700 block leading-tight">{doc.name}</span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            Uploaded {doc.uploadedAt} • Size: {doc.fileSize}
                          </span>
                        </div>
                      </div>
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); alert(`Simulated secure download for ${doc.name} initiated.`); }}
                        className="p-1.5 hover:bg-slate-100 rounded text-blue-700 hover:text-blue-900"
                        title="Download file"
                      >
                        <Download size={15} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar for fast upload and quick complaint action */}
            <div className="space-y-6">
              {/* Report Complaint trigger card */}
              <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wide">
                      Citizen Audit Alarm
                    </h4>
                    <p className="text-[11px] text-rose-700 leading-relaxed mt-1">
                      Did you spot any delays, faulty materials, safety hazards, or public bypass blocking on this site? Direct reports trigger instant municipal compliance audits.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onOpenComplaintForm(project.id)}
                  className="w-full text-center bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-lg text-xs transition-colors shadow-sm"
                >
                  File Local Incident Report
                </button>
              </div>

              {/* Secure Document Uploader with Scanning animation */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Compliance Document Upload
                  </h4>
                  <p className="text-[10px] text-slate-400">Authorized agencies upload blueprints or certificates</p>
                </div>

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                    isDragging
                      ? "border-blue-500 bg-blue-50/30"
                      : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                  }`}
                >
                  <input
                    type="file"
                    id="site-file-upload"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="site-file-upload" className="cursor-pointer space-y-2 block">
                    <UploadCloud size={32} className="mx-auto text-slate-400" />
                    <div>
                      <span className="text-xs font-bold text-blue-700 hover:underline block">
                        Drag & Drop files
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        PDF, DOCX, ZIP up to 25MB
                      </span>
                    </div>
                  </label>
                </div>

                {/* Uploaded items showing scan animation */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block">
                      Transfer State
                    </span>
                    {uploadedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-xs"
                      >
                        <div className="truncate max-w-[150px]">
                          <span className="font-semibold text-slate-700 truncate block leading-tight">
                            {file.name}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono">{file.size}</span>
                        </div>
                        {file.status === "scanning" ? (
                          <div className="flex items-center gap-1.5 font-mono text-[9px] text-amber-700 font-bold">
                            <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                            <span>VIRUS SCANNING...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 font-mono text-[9px] text-emerald-700 font-bold">
                            <ShieldCheck size={13} className="text-emerald-600" />
                            <span>SAFE SECURED</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPARATIVE IMAGE GALLERY */}
        {activeTab === "progress" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-8">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Chronological Visual Proof (Before, During, After)
              </h3>
              <p className="text-xs text-slate-500">
                Audited visual verification timeline. Click on images for granular inspection.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Before block */}
              <div className="space-y-2 group">
                <span className="px-2.5 py-1 text-[10px] font-mono rounded bg-slate-100 text-slate-800 font-bold block uppercase border border-slate-200 text-center">
                  1. Pre-Proposal Stage (Before)
                </span>
                <div className="relative h-60 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={project.images.beforeUrl}
                    alt="Before State"
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Initial site photo surveyed during legislative proposal phase. Shows barren ground or degraded infrastructure before municipal funding was allocated.
                </p>
              </div>

              {/* During block */}
              <div className="space-y-2 group">
                <span className="px-2.5 py-1 text-[10px] font-mono rounded bg-amber-50 text-amber-800 font-bold block uppercase border border-amber-200 text-center">
                  2. Active Construction (During)
                </span>
                <div className="relative h-60 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={project.images.duringUrl}
                    alt="During State"
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Mid-project compliance snapshot capturing active structural fabrication, piling rigs, and workforce compliance. Geotag verified on site ledger.
                </p>
              </div>

              {/* After block */}
              <div className="space-y-2 group">
                <span className="px-2.5 py-1 text-[10px] font-mono rounded bg-emerald-50 text-emerald-800 font-bold block uppercase border border-emerald-200 text-center">
                  3. Handover Completion (After)
                </span>
                <div className="relative h-60 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={project.images.afterUrl}
                    alt="After State"
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Final structural result certified by municipal surveyors. Preserved on local state portals to show taxpayers the concrete outcome of capital disbursements.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CITIZEN PORTAL COMMENTS AND FEEDBACK */}
        {activeTab === "feedback" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Citizen Audit & Verification Stream
              </h3>
              <p className="text-xs text-slate-500">
                Verified comments directly affect the dynamic Transparency Score of this project.
              </p>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block">
                Submit Public Audit Feedback
              </span>
              
              <div className="flex gap-2 items-center">
                <span className="text-xs text-slate-600 font-medium">Your rating:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setUserRating(num)}
                      className="p-0.5 focus:outline-none"
                    >
                      <Star
                        size={18}
                        className={num <= userRating ? "text-amber-500 fill-amber-500" : "text-slate-300"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Leave public feedback or ask compliance questions regarding materials..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 text-xs border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1 shrink-0"
                >
                  <Send size={13} />
                  <span>Post</span>
                </button>
              </div>
            </form>

            {/* Comments Feed */}
            <div className="space-y-4 divide-y divide-slate-100">
              {project.comments.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No public auditing feedback yet. Be the first to leave a comment!
                </div>
              ) : (
                project.comments.map((com) => (
                  <div key={com.id} className="pt-4 space-y-1 text-xs">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{com.userName}</span>
                        <span className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-slate-100 text-slate-500 border border-slate-200">
                          {com.role}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{com.timestamp}</span>
                    </div>

                    {com.rating && (
                      <div className="flex gap-0.5 py-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            size={12}
                            className={idx < com.rating! ? "text-amber-500 fill-amber-500" : "text-slate-200"}
                          />
                        ))}
                      </div>
                    )}

                    <p className="text-slate-600 leading-relaxed">{com.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: BLOCKCHAIN HISTORICAL TIMELINE */}
        {activeTab === "history" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="pb-3 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  Historical Compliance Blockchain Log
                </h3>
                <p className="text-xs text-slate-500">
                  Chronological records linked irreversibly to server logs. Permanent public archive.
                </p>
              </div>
              <span className="px-2 py-0.5 text-[9px] font-mono text-emerald-800 bg-emerald-50 rounded border border-emerald-100 font-bold uppercase">
                Lock Sequence Active
              </span>
            </div>

            <div className="relative pl-6 border-l-2 border-slate-100 space-y-6">
              {project.history.map((hist, idx) => (
                <div key={hist.id} className="relative">
                  {/* Bullet */}
                  <span className="absolute left-[-29px] top-[4px] h-3.5 w-3.5 rounded-full bg-white border-2 border-blue-900 flex items-center justify-center font-bold text-[8px] text-blue-900">
                    {project.history.length - idx}
                  </span>
                  
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <h4 className="font-bold text-slate-900 uppercase tracking-wide">
                        {hist.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {hist.timestamp} • Sealed by: <span className="font-bold text-blue-900">{hist.updatedBy}</span>
                      </span>
                    </div>
                    
                    <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase">
                      STATE_RULE_{hist.status.toUpperCase()}
                    </span>

                    <p className="text-slate-500 leading-relaxed pt-0.5">
                      {hist.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
