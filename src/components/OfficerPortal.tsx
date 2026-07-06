/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { ProjectStatus, Project, Complaint, UserRole } from "../types";
import { INDIA_HIERARCHY } from "../data/indiaData";
import { motion } from "motion/react";
import {
  Briefcase,
  Sliders,
  CheckCircle,
  FileCheck,
  AlertTriangle,
  HelpCircle,
  Clock,
  TrendingUp,
  ChevronRight,
  ShieldAlert,
  PlusCircle,
  MapPin,
  User,
  Plus,
  ShieldAlert as LockIcon
} from "lucide-react";

export const OfficerPortal: React.FC = () => {
  const {
    projects,
    complaints,
    currentUser,
    activeRole,
    updateProjectProgress,
    updateComplaintStatus,
    addComplaintInternalNote,
    createProject
  } = useApp();

  // Active sub-view tab inside Officer Desk
  const [activeTab, setActiveTab] = useState<"overview" | "create">("overview");

  // Selected Project to update progress
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [progressVal, setProgressVal] = useState<number>(50);
  const [progressStatus, setProgressStatus] = useState<ProjectStatus>(ProjectStatus.IN_PROGRESS);
  const [progressNote, setProgressNote] = useState("");

  // Selected Complaint to review
  const [selectedComplaintId, setSelectedComplaintId] = useState<string>("");
  const [actionNote, setActionNote] = useState("");

  // Is user authorized to create projects?
  const canCreateProject = useMemo(() => {
    return (
      activeRole === UserRole.DEPT_HEAD ||
      activeRole === UserRole.DEPT_ADMIN ||
      activeRole === UserRole.SUPER_ADMIN
    );
  }, [activeRole]);

  // Memoized filter for assigned projects based on user department
  const assignedProjects = useMemo(() => {
    if (activeRole === "Super Admin") return projects; // Super Admin manages all
    return projects.filter((p) => p.department === currentUser?.department);
  }, [projects, currentUser, activeRole]);

  // Memoized filter for assigned complaints (department-isolated & excludes Closed/Archived ones)
  const assignedComplaints = useMemo(() => {
    let list = complaints;
    if (activeRole !== "Super Admin") {
      list = list.filter((c) => c.category === currentUser?.department);
    }
    // Only active (non-Closed) complaints appear in active worklists
    return list.filter((c) => c.status !== "Closed");
  }, [complaints, currentUser, activeRole]);

  const activeProjectToEdit = projects.find((p) => p.id === selectedProjectId);

  // Internal notes draft state
  const [internalNoteDraft, setInternalNoteDraft] = useState("");

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaintId) return;
    if (!internalNoteDraft.trim()) {
      alert("Please enter a valid note.");
      return;
    }
    addComplaintInternalNote(selectedComplaintId, internalNoteDraft);
    setInternalNoteDraft("");
    alert("Confidential internal note saved to the secure departmental ledger.");
  };

  // Trigger project progress submit
  const handleProgressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) {
      alert("Please select a project from the desk first.");
      return;
    }
    if (!progressNote.trim()) {
      alert("Please provide an official inspection report note.");
      return;
    }

    updateProjectProgress(selectedProjectId, progressVal, progressStatus, progressNote);
    setProgressNote("");
    alert("Project status and physical progress updated successfully. Locked to ledger.");
  };

  // Trigger complaint action submit
  const handleComplaintAction = (status: Complaint["status"], summaryText?: string) => {
    if (!selectedComplaintId) {
      alert("Select a pending grievance to action.");
      return;
    }
    if (!actionNote.trim()) {
      alert("Please enter a resolution, status update, or dispatch note for tracking.");
      return;
    }

    updateComplaintStatus(selectedComplaintId, status, actionNote, summaryText);
    setActionNote("");
    setSelectedComplaintId("");
    alert(`Grievance successfully transitioned to ${status}. Securely logged on blockchain channel.`);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // --- PROJECT CREATION FORM STATE & CASCADING LOGIC ---
  const initialFormState = useMemo(() => ({
    name: "",
    department: currentUser?.department || "Highways Department",
    category: "Roads",
    budget: 8500000,
    releasedAmount: 0,
    utilizedAmount: 0,
    estimatedCost: 8500000,
    consultant: "National Projects Construction Corporation",
    fundingSource: "Central Government (80%), State Government (20%)",
    description: "",
    priority: "Medium" as const,
    riskLevel: "Medium" as const,
    status: ProjectStatus.PLANNING,
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],

    // Location
    state: "Delhi",
    district: "New Delhi",
    city: "New Delhi Municipality",
    ward: "Ward A (Connaught Place)",
    address: "",
    lat: 28.6139,
    lng: 77.2090,

    // Contractor
    contractorName: "",
    contractorLicense: "",
    contractorEmail: "",
    contractorPhone: "",

    // Tender
    tenderNumber: "",
    publishedDate: new Date().toISOString().split("T")[0],
    bidOpeningDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    allocatedBudget: 8500000,
    minimumQualification: "Grade A National PWD Registered Contractor"
  }), [currentUser]);

  const [formState, setFormState] = useState(initialFormState);

  // Synchronize department when user shifts role/department
  React.useEffect(() => {
    if (currentUser?.department) {
      setFormState(prev => ({
        ...prev,
        department: currentUser.department || prev.department
      }));
    }
  }, [currentUser]);

  // Generate a mock tender number on demand if empty
  const handleAutoGenerateTender = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const code = formState.state.substring(0, 3).toUpperCase();
    const generated = `TND-2026-GOI-${code}-${randomNum}`;
    setFormState(prev => ({ ...prev, tenderNumber: generated }));
  };

  const availableDistricts = useMemo(() => {
    const selectedState = INDIA_HIERARCHY.find(s => s.name === formState.state);
    return selectedState ? selectedState.districts : [];
  }, [formState.state]);

  const availableCities = useMemo(() => {
    const selectedDist = availableDistricts.find(d => d.name === formState.district);
    return selectedDist ? selectedDist.cities : [];
  }, [formState.district, availableDistricts]);

  const availableWards = useMemo(() => {
    const selectedCity = availableCities.find(c => c.name === formState.city);
    return selectedCity ? selectedCity.wards : [];
  }, [formState.city, availableCities]);

  // Update cascading values on parent selection changes
  const handleStateChange = (stateName: string) => {
    const sInfo = INDIA_HIERARCHY.find(s => s.name === stateName);
    const dName = sInfo?.districts[0]?.name || "";
    const cName = sInfo?.districts[0]?.cities[0]?.name || "";
    const wName = sInfo?.districts[0]?.cities[0]?.wards[0] || "";
    setFormState(prev => ({
      ...prev,
      state: stateName,
      district: dName,
      city: cName,
      ward: wName
    }));
  };

  const handleDistrictChange = (distName: string) => {
    const dInfo = availableDistricts.find(d => d.name === distName);
    const cName = dInfo?.cities[0]?.name || "";
    const wName = dInfo?.cities[0]?.wards[0] || "";
    setFormState(prev => ({
      ...prev,
      district: distName,
      city: cName,
      ward: wName
    }));
  };

  const handleCityChange = (cityName: string) => {
    const cInfo = availableCities.find(c => c.name === cityName);
    const wName = cInfo?.wards[0] || "";
    setFormState(prev => ({
      ...prev,
      city: cityName,
      ward: wName
    }));
  };

  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const tNumber = formState.tenderNumber || `TND-2026-GOI-${formState.state.substring(0,3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newProjectData: Omit<Project, "id" | "complaintsCount" | "history"> = {
      name: formState.name,
      department: formState.department,
      budget: Number(formState.budget),
      releasedAmount: Number(formState.releasedAmount),
      utilizedAmount: Number(formState.utilizedAmount),
      category: formState.category,
      description: formState.description,
      consultant: formState.consultant,
      fundingSource: formState.fundingSource,
      estimatedCost: Number(formState.estimatedCost),
      priority: formState.priority,
      riskLevel: formState.riskLevel,
      status: formState.status,
      startDate: formState.startDate,
      endDate: formState.endDate,
      gpsLocation: {
        lat: Number(formState.lat),
        lng: Number(formState.lng),
        address: formState.address || `${formState.ward}, ${formState.city}, ${formState.state}, India`
      },
      progress: 0,
      documents: [
        { id: `doc-gen-${Date.now()}-1`, name: "Approved Project Proposal.pdf", type: "PDF", fileSize: "1.2 MB", uploadedAt: new Date().toISOString().split("T")[0] }
      ],
      images: {
        beforeUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=600&auto=format&fit=crop",
        duringUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop",
        afterUrl: ""
      },
      comments: [],
      transparencyScore: 95,
      location: {
        country: "India",
        state: formState.state,
        district: formState.district,
        city: formState.city,
        ward: formState.ward
      },
      contractor: {
        id: `cnt-${Date.now()}`,
        name: formState.contractorName || "Unassigned Corporate Bidder",
        licenseNumber: formState.contractorLicense || "GOI-LIC-PENDING",
        rating: 4.8,
        completedProjects: 8,
        activeProjects: 2
      },
      tender: {
        tenderNumber: tNumber,
        publishedDate: formState.publishedDate,
        bidOpeningDate: formState.bidOpeningDate,
        allocatedBudget: Number(formState.allocatedBudget),
        minimumQualification: formState.minimumQualification
      }
    };

    createProject(newProjectData);
    alert(`Successfully registered project and minted block on immutable government contract ledger! Project ID is generated.`);
    setFormState(initialFormState);
    setActiveTab("overview");
  };

  return (
    <div className="space-y-6">
      {/* Officer Welcome Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-900 text-white rounded-xl">
            <Briefcase size={22} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
              Officer Supervision Desk
            </h3>
            <p className="text-xs text-slate-500">
              Assigned Department: <span className="font-bold text-blue-900">{currentUser?.department || "Municipal Supervisor"}</span> • Auditing scope: ALL METRICS
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl self-start md:self-auto border border-slate-200">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === "overview"
                ? "bg-white text-blue-950 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Overview & Dispatch
          </button>
          {canCreateProject && (
            <button
              onClick={() => setActiveTab("create")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                activeTab === "create"
                  ? "bg-white text-blue-950 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Plus size={14} />
              <span>Create Infrastructure Contract</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === "overview" ? (
        /* Main split: Project Progress and Grievance dispatch */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Box 1: Progress Metrics Updating Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Update Project Status & Timeline History
              </h4>
              <p className="text-[10px] text-slate-400">
                Submit physical completion logs. Updates will immediately show in public directory.
              </p>
            </div>

            <form onSubmit={handleProgressSubmit} className="space-y-4 text-xs">
              {/* Project Selector */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Select Assigned Work Contract</label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    setSelectedProjectId(pid);
                    const found = projects.find((p) => p.id === pid);
                    if (found) {
                      setProgressVal(found.progress);
                      setProgressStatus(found.status);
                    }
                  }}
                  className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500"
                  required
                >
                  <option value="">-- Choose Assigned Project --</option>
                  {assignedProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.tender.tenderNumber}] {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {activeProjectToEdit && (
                <>
                  {/* Sliders and Status dropdowns */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {/* Progress percentage */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        Physical Progress: <span className="font-mono font-bold text-blue-950">{progressVal}%</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={progressVal}
                        onChange={(e) => setProgressVal(Number(e.target.value))}
                        className="w-full accent-blue-900 mt-2"
                      />
                    </div>

                    {/* Status */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Inspection Stage</label>
                      <select
                        value={progressStatus}
                        onChange={(e) => setProgressStatus(e.target.value as ProjectStatus)}
                        className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500 text-xs"
                      >
                        {Object.values(ProjectStatus).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Inspection Progress Note */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Official Inspection Report Note</label>
                    <textarea
                      rows={4}
                      placeholder="Enter concrete inspection details. What machinery was deployed? Are material compliance checks complete?"
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full text-center bg-blue-950 hover:bg-blue-900 text-white font-bold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow"
                  >
                    <FileCheck size={14} />
                    <span>Seal Update on Public Ledger</span>
                  </button>
                </>
              )}
            </form>
          </div>

          {/* Box 2: Grievance review and dispatch center */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Central Grievance Dispatch & Resolution Console
              </h4>
              <p className="text-[10px] text-slate-400">
                Assess logged complaints, add confidential internal notes, and update investigation statuses under GoI guidelines.
              </p>
            </div>

            <div className="space-y-4">
              {/* Complaint Selector */}
              <div className="space-y-1 text-xs">
                <label className="font-semibold text-slate-700 block">Select Active Complaint Ticket</label>
                <select
                  value={selectedComplaintId}
                  onChange={(e) => setSelectedComplaintId(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none"
                >
                  <option value="">-- Choose Grievance --</option>
                  {assignedComplaints.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.id}] {c.title} ({c.status})
                    </option>
                  ))}
                </select>
              </div>

              {selectedComplaintId && (
                <div className="space-y-4 animate-fade-in text-xs">
                  {/* Details card with Whistleblower Protection */}
                  {(() => {
                    const comp = complaints.find((c) => c.id === selectedComplaintId);
                    if (!comp) return null;
                    return (
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                          <span className="text-rose-700 font-black flex items-center gap-1">
                            <ShieldAlert size={12} />
                            Complainant: {comp.citizenId || "CTZ-ANON"} (PII Encrypted)
                          </span>
                          <span>Sector: {comp.category}</span>
                        </div>

                        {/* Whistleblower message */}
                        <div className="bg-amber-50/50 p-2.5 rounded-lg border border-amber-100 text-[10px] text-amber-900 leading-normal">
                          🛡️ <strong>Whistleblower Protection Act:</strong> Complainant personal details (Full Name, Email, Mobile, Profile Photo, and Device telemetry) are securely encrypted. Only Super Admins with legal court clearance can request decryption.
                        </div>

                        <h5 className="font-bold text-slate-800 leading-tight">
                          {comp.title}
                        </h5>
                        <p className="text-slate-500 leading-relaxed text-[11px]">
                          {comp.description}
                        </p>

                        {comp.photoUrl && (
                          <div className="pt-1.5">
                            <span className="text-[9px] font-bold text-slate-400 block mb-1">Attached visual evidence</span>
                            <img
                              src={comp.photoUrl}
                              alt="Visual Evidence"
                              className="w-full h-32 object-cover rounded-lg border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}

                        {/* Confidential Internal Notes */}
                        <div className="pt-2 border-t border-slate-200/60 space-y-2">
                          <h6 className="font-bold text-slate-800 uppercase tracking-wider text-[9px] text-blue-900 flex items-center gap-1">
                            🔒 Department Internal Notes (Confidential)
                          </h6>
                          <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                            {!comp.internalNotes || comp.internalNotes.length === 0 ? (
                              <p className="text-[10px] text-slate-400 italic">No confidential internal notes logged yet.</p>
                            ) : (
                              comp.internalNotes.map((note) => (
                                <div key={note.id} className="bg-white p-2 rounded border text-[10px] space-y-0.5">
                                  <div className="flex justify-between font-bold text-slate-700">
                                    <span>{note.author} ({note.department})</span>
                                    <span className="font-mono text-[8px] text-slate-400">{note.timestamp.split("T")[0]}</span>
                                  </div>
                                  <p className="text-slate-500 leading-normal">{note.note}</p>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Add Internal Note form */}
                          <form onSubmit={handleAddNoteSubmit} className="flex gap-2 pt-1">
                            <input
                              type="text"
                              placeholder="Enter confidential internal staff notes..."
                              value={internalNoteDraft}
                              onChange={(e) => setInternalNoteDraft(e.target.value)}
                              className="flex-1 border rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500 text-[11px]"
                            />
                            <button
                              type="submit"
                              className="bg-blue-900 text-white font-bold px-3 py-2 rounded-lg hover:bg-blue-800 transition-colors shrink-0 text-[10px]"
                            >
                              Add Note
                            </button>
                          </form>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Dispatch & Action Input */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Official Action / Dispatch Note</label>
                      <textarea
                        rows={3}
                        placeholder="Input details. (e.g. Dispatched Highways Crew B with asphalt pavers, or: Water pipe leak sealed on Connaught Place Sector A)"
                        value={actionNote}
                        onChange={(e) => setActionNote(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Public Resolution Summary Input (only if setting to Resolved) */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Public Resolution Summary (Visible to Citizen Feed)</label>
                      <input
                        type="text"
                        placeholder="Summarize the action for general public (e.g. Cleared pothole and relaid asphalt)"
                        id="public-res-summary"
                        className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 focus:outline-none focus:border-blue-500 text-xs"
                      />
                    </div>

                    {/* Actions Grid matching GatiShakti workflow */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                        Update Complaint Lifecycle Stage
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleComplaintAction("Verified")}
                          className="text-center py-2 text-[10px] border border-blue-200 text-blue-900 bg-blue-50 hover:bg-blue-100 font-bold rounded-lg transition-colors"
                        >
                          Verify complaint accuracy
                        </button>
                        <button
                          onClick={() => handleComplaintAction("Assigned")}
                          className="text-center py-2 text-[10px] border border-amber-200 text-amber-900 bg-amber-50 hover:bg-amber-100 font-bold rounded-lg transition-colors"
                        >
                          Assign dispatch order
                        </button>
                        <button
                          onClick={() => handleComplaintAction("Investigation")}
                          className="text-center py-2 text-[10px] border border-purple-200 text-purple-900 bg-purple-50 hover:bg-purple-100 font-bold rounded-lg transition-colors"
                        >
                          Initiate investigation
                        </button>
                        <button
                          onClick={() => {
                            const summary = (document.getElementById("public-res-summary") as HTMLInputElement)?.value || "";
                            handleComplaintAction("Resolved", summary);
                          }}
                          className="text-center py-2 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition-colors"
                        >
                          Mark solved & resolved
                        </button>
                        <button
                          onClick={() => handleComplaintAction("Closed")}
                          className="text-center py-2 text-[10px] bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-sm col-span-2 transition-colors"
                        >
                          📁 Archive & Close Case Permanently
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Project Creation Form Tab */
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6"
        >
          <div className="border-b border-slate-100 pb-3">
            <h4 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 uppercase tracking-wide">
              <PlusCircle className="text-blue-900" size={18} />
              <span>Create Infrastructure Project Contract</span>
            </h4>
            <p className="text-xs text-slate-500">
              Only authorized government heads or department administrators may authorize and publish public infrastructure tenders.
            </p>
          </div>

          <form onSubmit={handleCreateProjectSubmit} className="space-y-6 text-xs">
            {/* 1. Core Scheme Details */}
            <div className="space-y-3">
              <h5 className="font-bold text-blue-950 border-b border-slate-100 pb-1.5 uppercase tracking-wider text-[11px] flex items-center gap-1">
                <Sliders size={14} />
                <span>1. Core Project Specifications</span>
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Project Contract Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pune City Smart Water Drainage Expansion"
                    value={formState.name}
                    onChange={(e) => setFormState(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Supervising Government Department</label>
                  <select
                    value={formState.department}
                    disabled={activeRole !== "Super Admin"}
                    onChange={(e) => setFormState(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-slate-50 disabled:opacity-75 focus:outline-none focus:border-blue-500 text-xs"
                  >
                    <option value="Highways Department">Highways Department</option>
                    <option value="Public Works Department (PWD)">Public Works Department (PWD)</option>
                    <option value="Water Resources Department">Water Resources Department</option>
                    <option value="Municipal Administration">Municipal Administration</option>
                    <option value="Rural Development">Rural Development</option>
                    <option value="Electricity Board">Electricity Board</option>
                    <option value="Health Department">Health Department</option>
                    <option value="Education Department">Education Department</option>
                    <option value="Police Department">Police Department</option>
                    <option value="Fire & Rescue Services">Fire & Rescue Services</option>
                  </select>
                  {activeRole !== "Super Admin" && (
                    <span className="text-[10px] text-slate-400 block pt-0.5">
                      🔒 Secured to your active department.
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Infrastructure Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  >
                    <option value="Roads">Roads & Bridges</option>
                    <option value="Water Supply">Water Supply & Sanitation</option>
                    <option value="Schools">Schools & Education Facilities</option>
                    <option value="Hospitals">Hospitals & Public Health Units</option>
                    <option value="Parks & Urban">Parks & Urban Recreation</option>
                    <option value="Power & Grid">Power & Electricity Grid</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Funding Source / Allocation Scheme</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Central GatiShakti Fund (80%), Municipal Corp (20%)"
                    value={formState.fundingSource}
                    onChange={(e) => setFormState(prev => ({ ...prev, fundingSource: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Detailed Scope Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the concrete scope of works, target demographics, and required tech clearances."
                  value={formState.description}
                  onChange={(e) => setFormState(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                />
              </div>
            </div>

            {/* 2. Commercials & Tender */}
            <div className="space-y-3">
              <h5 className="font-bold text-blue-950 border-b border-slate-100 pb-1.5 uppercase tracking-wider text-[11px] flex items-center gap-1">
                <TrendingUp size={14} />
                <span>2. Commercials & Tender Bond</span>
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Approved Budget (₹)</label>
                  <input
                    type="number"
                    required
                    value={formState.budget}
                    onChange={(e) => setFormState(prev => ({ ...prev, budget: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Estimated Cost (₹)</label>
                  <input
                    type="number"
                    required
                    value={formState.estimatedCost}
                    onChange={(e) => setFormState(prev => ({ ...prev, estimatedCost: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Released Amount (₹)</label>
                  <input
                    type="number"
                    value={formState.releasedAmount}
                    onChange={(e) => setFormState(prev => ({ ...prev, releasedAmount: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Utilized Amount (₹)</label>
                  <input
                    type="number"
                    value={formState.utilizedAmount}
                    onChange={(e) => setFormState(prev => ({ ...prev, utilizedAmount: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="space-y-1 col-span-1 md:col-span-2 lg:col-span-1">
                  <label className="font-semibold text-slate-700">Tender Number</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="TND-2026-GOI-..."
                      value={formState.tenderNumber}
                      onChange={(e) => setFormState(prev => ({ ...prev, tenderNumber: e.target.value }))}
                      className="flex-1 border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none focus:border-blue-500 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleAutoGenerateTender}
                      className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-3 rounded-lg text-[10px]"
                    >
                      Generate
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Tender Published Date</label>
                  <input
                    type="date"
                    required
                    value={formState.publishedDate}
                    onChange={(e) => setFormState(prev => ({ ...prev, publishedDate: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Bid Opening Date</label>
                  <input
                    type="date"
                    required
                    value={formState.bidOpeningDate}
                    onChange={(e) => setFormState(prev => ({ ...prev, bidOpeningDate: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Tender Allocated Budget (₹)</label>
                  <input
                    type="number"
                    value={formState.allocatedBudget}
                    onChange={(e) => setFormState(prev => ({ ...prev, allocatedBudget: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1 col-span-1 md:col-span-2">
                  <label className="font-semibold text-slate-700">Minimum Bidder solvency qualification</label>
                  <input
                    type="text"
                    placeholder="e.g. Registered Grade-A solvency registry with central authority"
                    value={formState.minimumQualification}
                    onChange={(e) => setFormState(prev => ({ ...prev, minimumQualification: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 3. Timeline, Risk & Priority */}
            <div className="space-y-3">
              <h5 className="font-bold text-blue-950 border-b border-slate-100 pb-1.5 uppercase tracking-wider text-[11px] flex items-center gap-1">
                <Clock size={14} />
                <span>3. Timelines, Risk & Priority Rating</span>
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Initial Lifecycle Stage</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState(prev => ({ ...prev, status: e.target.value as ProjectStatus }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  >
                    {Object.values(ProjectStatus).map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Start Date (Estimated)</label>
                  <input
                    type="date"
                    required
                    value={formState.startDate}
                    onChange={(e) => setFormState(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Expected Completion Date</label>
                  <input
                    type="date"
                    required
                    value={formState.endDate}
                    onChange={(e) => setFormState(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Project Priority Class</label>
                  <select
                    value={formState.priority}
                    onChange={(e) => setFormState(prev => ({ ...prev, priority: e.target.value as any }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Critical">Critical Priority</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Safety & Execution Risk Index</label>
                  <select
                    value={formState.riskLevel}
                    onChange={(e) => setFormState(prev => ({ ...prev, riskLevel: e.target.value as any }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  >
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                    <option value="Critical">Critical Risk</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 4. Geographic Cascading alignment */}
            <div className="space-y-3 bg-blue-50/20 p-4 rounded-2xl border border-blue-100">
              <h5 className="font-bold text-blue-950 border-b border-blue-100 pb-1.5 uppercase tracking-wider text-[11px] flex items-center gap-1">
                <MapPin className="text-blue-900" size={14} />
                <span>4. Geographic Cascading Location alignment</span>
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                {/* Cascading State Dropdown */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">State / UT Selection</label>
                  <select
                    value={formState.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  >
                    {INDIA_HIERARCHY.map(s => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Cascading District Dropdown */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">District Boundary</label>
                  <select
                    value={formState.district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    disabled={!formState.state}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white disabled:bg-slate-50 focus:outline-none text-xs"
                  >
                    <option value="">-- Choose District --</option>
                    {availableDistricts.map(d => (
                      <option key={d.name} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Cascading City Dropdown */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">City / Local Body</label>
                  <select
                    value={formState.city}
                    onChange={(e) => handleCityChange(e.target.value)}
                    disabled={!formState.district}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white disabled:bg-slate-50 focus:outline-none text-xs"
                  >
                    <option value="">-- Choose City --</option>
                    {availableCities.map(c => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Cascading Ward Dropdown */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Ward Area (Optional)</label>
                  <select
                    value={formState.ward}
                    onChange={(e) => setFormState(prev => ({ ...prev, ward: e.target.value }))}
                    disabled={!formState.city}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white disabled:bg-slate-50 focus:outline-none text-xs"
                  >
                    <option value="">-- Choose Ward --</option>
                    {availableWards.map(w => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">GPS Site Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formState.lat}
                    onChange={(e) => setFormState(prev => ({ ...prev, lat: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">GPS Site Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formState.lng}
                    onChange={(e) => setFormState(prev => ({ ...prev, lng: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Exact Project Site Street Address</label>
                  <input
                    type="text"
                    placeholder="e.g. Sector-12 Crossing, Main Trunk Road"
                    value={formState.address}
                    onChange={(e) => setFormState(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 5. Contractor Bond */}
            <div className="space-y-3">
              <h5 className="font-bold text-blue-950 border-b border-slate-100 pb-1.5 uppercase tracking-wider text-[11px] flex items-center gap-1">
                <User size={14} />
                <span>5. Contractor Bond Details</span>
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Contractor Corporate Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Larsen & Toubro Infra Ltd"
                    value={formState.contractorName}
                    onChange={(e) => setFormState(prev => ({ ...prev, contractorName: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">PWD / Corporate License ID</label>
                  <input
                    type="text"
                    placeholder="e.g. LIC-PWD-2026-9481"
                    value={formState.contractorLicense}
                    onChange={(e) => setFormState(prev => ({ ...prev, contractorLicense: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Contractor Bond Email Contact</label>
                  <input
                    type="email"
                    placeholder="e.g. project-desk@ltinfra.in"
                    value={formState.contractorEmail}
                    onChange={(e) => setFormState(prev => ({ ...prev, contractorEmail: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Contractor Phone Contact</label>
                  <input
                    type="text"
                    placeholder="e.g. +91-9876543210"
                    value={formState.contractorPhone}
                    onChange={(e) => setFormState(prev => ({ ...prev, contractorPhone: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white focus:outline-none text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                <LockIcon size={12} className="text-amber-600" />
                <span>Authorized via GoI Digital Signature Token Certificate</span>
              </span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFormState(initialFormState);
                    setActiveTab("overview");
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors text-xs"
                >
                  Discard Draft
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-950 hover:bg-blue-900 text-white font-bold rounded-lg shadow transition-colors text-xs flex items-center gap-1.5"
                >
                  <FileCheck size={14} />
                  <span>Seal & Publish Infrastructure Tender</span>
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
};
