/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { UserRole, User, RoleChangeLog } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  Shield,
  UserCheck,
  UserX,
  AlertTriangle,
  Eye,
  EyeOff,
  Trash2,
  RefreshCw,
  FolderSync,
  History,
  FileText,
  Lock,
  ArrowRight,
  MapPin,
  Building,
  Key,
  X,
  Check,
  UserMinus,
  Mail,
  Phone,
  Unlock
} from "lucide-react";

const DEPARTMENTS = [
  "Highways Department",
  "Public Works Department (PWD)",
  "Water Resources Department",
  "Municipal Administration",
  "Rural Development",
  "Electricity Board",
  "Health Department",
  "Education Department",
  "Police Department",
  "Fire & Rescue Services",
  "Revenue Department",
  "Transport Department",
  "Forest Department",
  "Pollution Control Board",
  "Disaster Management Authority"
];

const STATES = ["Delhi", "Tamil Nadu", "Karnataka", "Maharashtra", "Uttar Pradesh", "Gujarat", "Kerala", "West Bengal"];

export const UserManagement: React.FC = () => {
  const {
    allUsers,
    activeRole,
    currentUser,
    roleChangeLogs,
    auditLogs,
    updateUserRole,
    updateUserStatus,
    updateUserDepartment,
    deleteUser,
    addAuditLog
  } = useApp();

  // Sub-tabs: directory, change-logs, system-audit
  const [subTab, setSubTab] = useState<"directory" | "changelogs" | "systemaudit">("directory");

  // Advanced search states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<string>("All");
  const [filterState, setFilterState] = useState<string>("All");
  const [filterDept, setFilterDept] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterVerification, setFilterVerification] = useState<string>("All");
  const [filterDateRange, setFilterDateRange] = useState<string>("All");

  // Expanded reveal states for Email & Mobile (Temporary decryption mapped by userId)
  const [revealedEmails, setRevealedEmails] = useState<Record<string, boolean>>({});
  const [revealedMobiles, setRevealedMobiles] = useState<Record<string, boolean>>({});

  // Active User Context for Modals
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Modal toggle states
  const [activeModal, setActiveModal] = useState<
    "none" | "role_change" | "identity_reveal" | "department_reassign" | "account_status" | "delete_user"
  >("none");

  // Security confirmations
  const [confirmTextInput, setConfirmTextInput] = useState("");
  const [changeReason, setChangeReason] = useState("");
  const [pendingTargetRole, setPendingTargetRole] = useState<UserRole | null>(null);
  const [pendingTargetDept, setPendingTargetDept] = useState<string>("");
  const [pendingTargetStatus, setPendingTargetStatus] = useState<"Active" | "Suspended" | "Pending" | "">("");
  const [pendingRevealType, setPendingRevealType] = useState<"email" | "mobile" | "">("");

  // Error/validation messages
  const [modalError, setModalError] = useState("");

  // Email and mobile masking utilities
  const maskEmail = (email: string) => {
    if (!email) return "N/A";
    const [name, domain] = email.split("@");
    if (!domain) return email;
    if (name.length <= 2) return `${name[0]}***@${domain}`;
    return `${name[0]}***${name[name.length - 1]}@${domain}`;
  };

  const maskMobile = (mobile: string) => {
    if (!mobile) return "N/A";
    if (mobile.length <= 4) return "+91 ******";
    return `+91 ******${mobile.slice(-4)}`;
  };

  // Prevent privileged action if active persona is not SUPER_ADMIN
  const isSuperAdmin = activeRole === UserRole.SUPER_ADMIN;

  // Filtered Users computation
  const filteredUsers = useMemo(() => {
    return allUsers.filter((user) => {
      // 1. Intelligent Search
      const query = searchQuery.toLowerCase().trim();
      if (query) {
        const matchesName = user.name?.toLowerCase().includes(query);
        const matchesId = user.id?.toLowerCase().includes(query);
        const matchesEmail = user.email?.toLowerCase().includes(query);
        const matchesMobile = user.mobile?.toLowerCase().includes(query);
        const matchesRole = user.role?.toLowerCase().includes(query);
        const matchesState = user.state?.toLowerCase().includes(query);
        const matchesDistrict = user.district?.toLowerCase().includes(query);
        const matchesCity = user.city?.toLowerCase().includes(query);

        if (!matchesName && !matchesId && !matchesEmail && !matchesMobile && !matchesRole && !matchesState && !matchesDistrict && !matchesCity) {
          return false;
        }
      }

      // 2. Role Filter
      if (filterRole !== "All" && user.role !== filterRole) return false;

      // 3. State Filter
      if (filterState !== "All" && user.state !== filterState) return false;

      // 4. Department Filter
      if (filterDept !== "All" && user.department !== filterDept) return false;

      // 5. Account Status Filter
      const status = user.accountStatus || "Active";
      if (filterStatus !== "All" && status !== filterStatus) return false;

      // 6. Verification Status Filter
      if (filterVerification !== "All" && user.verificationStatus !== filterVerification) return false;

      // 7. Registration Date Filter
      if (filterDateRange !== "All" && user.registrationDate) {
        const regDate = new Date(user.registrationDate);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - regDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (filterDateRange === "30days" && diffDays > 30) return false;
        if (filterDateRange === "6months" && diffDays > 180) return false;
        if (filterDateRange === "1year" && diffDays > 365) return false;
      }

      return true;
    });
  }, [allUsers, searchQuery, filterRole, filterState, filterDept, filterStatus, filterVerification, filterDateRange]);

  // Handle open actions
  const initiateRoleChange = (user: User) => {
    setSelectedUser(user);
    setPendingTargetRole(user.role);
    setChangeReason("");
    setConfirmTextInput("");
    setModalError("");
    setActiveModal("role_change");
  };

  const initiateDeptReassign = (user: User) => {
    setSelectedUser(user);
    setPendingTargetDept(user.department || "");
    setChangeReason("");
    setConfirmTextInput("");
    setModalError("");
    setActiveModal("department_reassign");
  };

  const initiateAccountStatusChange = (user: User, status: "Active" | "Suspended" | "Pending") => {
    setSelectedUser(user);
    setPendingTargetStatus(status);
    setChangeReason("");
    setConfirmTextInput("");
    setModalError("");
    setActiveModal("account_status");
  };

  const initiateUserDelete = (user: User) => {
    setSelectedUser(user);
    setChangeReason("");
    setConfirmTextInput("");
    setModalError("");
    setActiveModal("delete_user");
  };

  const initiateIdentityReveal = (user: User, type: "email" | "mobile") => {
    setSelectedUser(user);
    setPendingRevealType(type);
    setConfirmTextInput("");
    setModalError("");
    setActiveModal("identity_reveal");
  };

  // Submit modal handlers
  const handleRoleChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !pendingTargetRole) return;
    if (pendingTargetRole === selectedUser.role) {
      setModalError("Please select a different target role.");
      return;
    }
    if (confirmTextInput !== "CONFIRM") {
      setModalError("Please type 'CONFIRM' to authorize this privilege update.");
      return;
    }
    if (!changeReason.trim()) {
      setModalError("A formal administrative reason is mandatory for the audit ledger.");
      return;
    }

    updateUserRole(selectedUser.id, pendingTargetRole, changeReason.trim());
    closeModals();
  };

  const handleDeptReassignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (confirmTextInput !== "CONFIRM") {
      setModalError("Please type 'CONFIRM' to authorize department reassignment.");
      return;
    }
    if (!changeReason.trim()) {
      setModalError("A formal administrative reason is mandatory for the audit ledger.");
      return;
    }

    updateUserDepartment(selectedUser.id, pendingTargetDept, changeReason.trim());
    closeModals();
  };

  const handleAccountStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !pendingTargetStatus) return;
    const requiredPhrase = pendingTargetStatus === "Suspended" ? "SUSPEND" : "CONFIRM";
    if (confirmTextInput !== requiredPhrase) {
      setModalError(`Please type '${requiredPhrase}' to confirm.`);
      return;
    }
    if (!changeReason.trim()) {
      setModalError("Formal legal/administrative justification is required.");
      return;
    }

    updateUserStatus(selectedUser.id, pendingTargetStatus, changeReason.trim());
    closeModals();
  };

  const handleUserDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (confirmTextInput !== "DELETE") {
      setModalError("Please type 'DELETE' exactly to confirm this irreversible destruction.");
      return;
    }
    if (!changeReason.trim()) {
      setModalError("Formal administrative reason is required.");
      return;
    }

    deleteUser(selectedUser.id, changeReason.trim());
    closeModals();
  };

  const handleIdentityRevealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !pendingRevealType) return;
    if (confirmTextInput !== "CONFIRM REVEAL") {
      setModalError("Please type 'CONFIRM REVEAL' to acknowledge policy compliance.");
      return;
    }

    // Process Decryption
    if (pendingRevealType === "email") {
      setRevealedEmails((prev) => ({ ...prev, [selectedUser.id]: true }));
    } else {
      setRevealedMobiles((prev) => ({ ...prev, [selectedUser.id]: true }));
    }

    // Log immediately in the security audit trails
    addAuditLog(
      "Protected Identity Revealed",
      `Super Admin bypassed identity masking to decrypt the user ${pendingRevealType} parameter for user: ${selectedUser.name} (ID: ${selectedUser.id}). Privacy-By-Design Section 8 override completed.`,
      "Success"
    );

    closeModals();
  };

  const closeModals = () => {
    setActiveModal("none");
    setSelectedUser(null);
    setConfirmTextInput("");
    setChangeReason("");
    setPendingTargetRole(null);
    setPendingTargetDept("");
    setPendingTargetStatus("");
    setPendingRevealType("");
    setModalError("");
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilterRole("All");
    setFilterState("All");
    setFilterDept("All");
    setFilterStatus("All");
    setFilterVerification("All");
    setFilterDateRange("All");
  };

  if (!isSuperAdmin) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-sm text-center max-w-2xl mx-auto space-y-6">
        <div className="inline-flex p-4 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
          <Lock size={36} className="animate-pulse" />
        </div>
        <div className="space-y-2">
          <h3 className="text-base font-bold text-slate-950 uppercase tracking-wider font-mono">
            ACCESS PROTOCOL BLOCKED
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            The User Directory and Account Management dashboard operates strictly under National Super Admin jurisdiction. Access is restricted under Federal Security Directive Section 402.
          </p>
        </div>
        <div className="bg-slate-50 border p-4 rounded-xl text-left font-mono text-[10px] text-slate-500 space-y-1">
          <div>NODE IDENTITY: SECURE PORTAL DESTRUCTIVITY SYSTEM</div>
          <div>EXPECTED PERMISSION: ROLE_SUPER_ADMIN</div>
          <div>CURRENT IDENTITY PERMISSION: {activeRole}</div>
          <div className="text-rose-600 font-bold">● IP LOGGED AND INCIDENT REPORTED TO CYBER GUARD</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Horizontal local view switcher */}
      <div className="flex bg-slate-100 p-1 rounded-xl w-fit border border-slate-200">
        <button
          onClick={() => setSubTab("directory")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            subTab === "directory"
              ? "bg-white text-blue-950 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Search size={14} />
          <span>User Directory</span>
        </button>
        <button
          onClick={() => setSubTab("changelogs")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            subTab === "changelogs"
              ? "bg-white text-blue-950 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <History size={14} />
          <span>Role Auditing Ledger ({roleChangeLogs.length})</span>
        </button>
        <button
          onClick={() => setSubTab("systemaudit")}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            subTab === "systemaudit"
              ? "bg-white text-blue-950 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FileText size={14} />
          <span>Super Admin Operations Logs</span>
        </button>
      </div>

      {/* Directory Tab View */}
      {subTab === "directory" && (
        <div className="space-y-6">
          {/* Advanced Search & Filtering Box */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search input */}
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Intelligent Identity Search (Name, User ID, Email, Phone, State, District, City...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Clear button */}
              <button
                onClick={clearFilters}
                className="px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-600 transition-all flex items-center gap-1.5 shrink-0"
              >
                <RefreshCw size={13} />
                <span>Clear Filters</span>
              </button>
            </div>

            {/* Quick selectors row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-mono">Role Profile</label>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-2 rounded-lg text-[11px] font-semibold text-slate-700 outline-none transition-all cursor-pointer"
                >
                  <option value="All">All Roles</option>
                  {Object.values(UserRole).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-mono">State Node</label>
                <select
                  value={filterState}
                  onChange={(e) => setFilterState(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-2 rounded-lg text-[11px] font-semibold text-slate-700 outline-none transition-all cursor-pointer"
                >
                  <option value="All">All States</option>
                  {STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-mono">Department</label>
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-2 rounded-lg text-[11px] font-semibold text-slate-700 outline-none transition-all cursor-pointer"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-mono">Account Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-2 rounded-lg text-[11px] font-semibold text-slate-700 outline-none transition-all cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-mono">Identity Status</label>
                <select
                  value={filterVerification}
                  onChange={(e) => setFilterVerification(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-2 rounded-lg text-[11px] font-semibold text-slate-700 outline-none transition-all cursor-pointer"
                >
                  <option value="All">All Verifications</option>
                  <option value="Verified">Verified Profile</option>
                  <option value="Unverified">Unverified Profile</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 font-mono">Registration Date</label>
                <select
                  value={filterDateRange}
                  onChange={(e) => setFilterDateRange(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 p-2 rounded-lg text-[11px] font-semibold text-slate-700 outline-none transition-all cursor-pointer"
                >
                  <option value="All">Any Date</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="6months">Last 6 Months</option>
                  <option value="1year">Last Year</option>
                </select>
              </div>
            </div>
          </div>

          {/* Directory Count Alert */}
          <div className="flex items-center justify-between px-2 text-xs">
            <span className="font-medium text-slate-500">
              Discovered <span className="font-bold text-slate-900">{filteredUsers.length}</span> corresponding citizen/officer records
            </span>
          </div>

          {/* Main Searchable Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 font-mono">
                    <th className="p-4">Profile Card</th>
                    <th className="p-4">Secure Identity Info</th>
                    <th className="p-4">Authorization Role</th>
                    <th className="p-4">Institutional Dept</th>
                    <th className="p-4">Registry Metrics</th>
                    <th className="p-4 text-right">Ledger Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => {
                      const emailRevealed = revealedEmails[user.id];
                      const mobileRevealed = revealedMobiles[user.id];
                      const status = user.accountStatus || "Active";

                      return (
                        <tr key={user.id} className="hover:bg-slate-50/20 transition-colors">
                          {/* Profile photo column */}
                          <td className="p-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                                {user.photoUrl ? (
                                  <img src={user.photoUrl} alt={user.name} className="h-full w-full object-cover" />
                                ) : (
                                  <span className="font-bold text-slate-400 text-sm">{user.name?.[0]}</span>
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900">{user.name}</div>
                                <div className="font-mono text-[9px] text-slate-400 uppercase">
                                  ID: {user.id}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Masked and Revealable contacts column */}
                          <td className="p-4 space-y-1 whitespace-nowrap">
                            {/* Email */}
                            <div className="flex items-center gap-1.5 font-mono text-[10px]">
                              <Mail size={12} className="text-slate-400" />
                              <span className="text-slate-700">
                                {emailRevealed ? user.email : maskEmail(user.email)}
                              </span>
                              <button
                                onClick={() => {
                                  if (emailRevealed) {
                                    setRevealedEmails((prev) => ({ ...prev, [user.id]: false }));
                                  } else {
                                    initiateIdentityReveal(user, "email");
                                  }
                                }}
                                className="text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                                title={emailRevealed ? "Hide Protected Email" : "Decrypt & Reveal Email"}
                              >
                                {emailRevealed ? <EyeOff size={11} /> : <Eye size={11} />}
                              </button>
                            </div>

                            {/* Mobile */}
                            <div className="flex items-center gap-1.5 font-mono text-[10px]">
                              <Phone size={12} className="text-slate-400" />
                              <span className="text-slate-700">
                                {mobileRevealed ? user.mobile || "N/A" : maskMobile(user.mobile || "")}
                              </span>
                              <button
                                onClick={() => {
                                  if (mobileRevealed) {
                                    setRevealedMobiles((prev) => ({ ...prev, [user.id]: false }));
                                  } else {
                                    initiateIdentityReveal(user, "mobile");
                                  }
                                }}
                                className="text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                                title={mobileRevealed ? "Hide Protected Phone" : "Decrypt & Reveal Phone"}
                              >
                                {mobileRevealed ? <EyeOff size={11} /> : <Eye size={11} />}
                              </button>
                            </div>
                          </td>

                          {/* Role Badge */}
                          <td className="p-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                              user.role === UserRole.SUPER_ADMIN
                                ? "bg-rose-50 text-rose-800 border-rose-200"
                                : user.role === UserRole.DEPT_ADMIN
                                ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                                : user.role === UserRole.DEPT_HEAD
                                ? "bg-purple-50 text-purple-800 border-purple-200"
                                : user.role === UserRole.AUDITOR
                                ? "bg-teal-50 text-teal-800 border-teal-200"
                                : user.role === UserRole.OFFICER
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-slate-100 text-slate-800 border-slate-200"
                            }`}>
                              <Shield size={10} />
                              {user.role}
                            </span>
                          </td>

                          {/* Department Column */}
                          <td className="p-4 max-w-[150px] truncate">
                            {user.department ? (
                              <div className="flex items-center gap-1 text-slate-700">
                                <Building size={12} className="text-slate-400 shrink-0" />
                                <span className="font-medium truncate">{user.department}</span>
                              </div>
                            ) : (
                              <span className="text-slate-400 font-mono text-[10px] italic">Not Assigned</span>
                            )}
                          </td>

                          {/* Verification and Account statuses */}
                          <td className="p-4 space-y-1 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 font-mono text-[9px] uppercase">Identity:</span>
                              <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold font-mono border ${
                                user.verificationStatus === "Verified"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                                  : "bg-amber-50 text-amber-800 border-amber-100"
                              }`}>
                                {user.verificationStatus}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 font-mono text-[9px] uppercase">Status:</span>
                              <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold font-mono border ${
                                status === "Active"
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                                  : status === "Suspended"
                                  ? "bg-rose-50 text-rose-800 border-rose-100"
                                  : "bg-slate-100 text-slate-600 border-slate-200"
                              }`}>
                                {status}
                              </span>
                            </div>

                            <div className="text-[9px] text-slate-400 font-mono">
                              Last login: {user.lastLogin || "Never"}
                            </div>
                          </td>

                          {/* Actions columns */}
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="inline-flex gap-1">
                              {/* Promotion button */}
                              <button
                                onClick={() => initiateRoleChange(user)}
                                className="p-1.5 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:text-blue-900 text-blue-800 transition-all font-bold tracking-wide cursor-pointer flex items-center gap-0.5"
                                title="Promote / Elevate Role"
                              >
                                <Shield size={12} />
                                <span className="text-[10px] px-0.5">Role</span>
                              </button>

                              {/* Department button */}
                              <button
                                onClick={() => initiateDeptReassign(user)}
                                className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 text-slate-700 transition-all font-bold tracking-wide cursor-pointer flex items-center gap-0.5"
                                title="Reassign Govt Department"
                              >
                                <FolderSync size={12} />
                                <span className="text-[10px] px-0.5">Dept</span>
                              </button>

                              {/* Lock / Suspended Toggle */}
                              {status === "Active" ? (
                                <button
                                  onClick={() => initiateAccountStatusChange(user, "Suspended")}
                                  className="p-1.5 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 text-amber-800 hover:text-amber-900 transition-all font-bold tracking-wide cursor-pointer flex items-center gap-0.5"
                                  title="Suspend Session & Profile Access"
                                >
                                  <UserX size={12} />
                                  <span className="text-[10px] px-0.5">Suspend</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => initiateAccountStatusChange(user, "Active")}
                                  className="p-1.5 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 text-emerald-800 hover:text-emerald-900 transition-all font-bold tracking-wide cursor-pointer flex items-center gap-0.5"
                                  title="Reactivate Account Node"
                                >
                                  <Unlock size={12} />
                                  <span className="text-[10px] px-0.5">Restore</span>
                                </button>
                              )}

                              {/* Hard Delete button */}
                              <button
                                onClick={() => initiateUserDelete(user)}
                                className="p-1.5 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 text-rose-800 hover:text-rose-950 transition-all font-bold tracking-wide cursor-pointer flex items-center justify-center"
                                title="Permanently Erase Registry"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No user profiles discovered matching search parameters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Role Modification Audit Ledger Tab */}
      {subTab === "changelogs" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
              <History size={16} className="text-blue-900" />
              Role Authorization & Privilege Modifications Log
            </h4>
            <p className="text-[10px] text-slate-400">
              Permanent cryptographic records tracking all federal privilege escalations, demotions, and department assignments completed under Super Admin credentials.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 font-mono">
                  <th className="p-3">Reference ID</th>
                  <th className="p-3">Impacted User</th>
                  <th className="p-3">Previous State</th>
                  <th className="p-3"></th>
                  <th className="p-3">New State</th>
                  <th className="p-3">Authorized By</th>
                  <th className="p-3">Administrative Justification</th>
                  <th className="p-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {roleChangeLogs.map((log: RoleChangeLog) => (
                  <tr key={log.id} className="hover:bg-slate-50/20 transition-colors">
                    <td className="p-3 font-mono text-[9px] text-slate-400 uppercase">{log.id}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{log.userName}</div>
                      <div className="font-mono text-[9px] text-slate-400 uppercase">ID: {log.userId}</div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-600 border font-mono">
                        {log.previousRole}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300">
                      <ArrowRight size={14} />
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-800 border border-blue-100 font-mono">
                        {log.newRole}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-800">{log.superAdminName}</div>
                      <div className="font-mono text-[9px] text-slate-400 uppercase">IP: {log.ipAddress}</div>
                    </td>
                    <td className="p-3 font-medium max-w-[200px] text-slate-600 leading-normal">
                      {log.reason}
                    </td>
                    <td className="p-3 text-right font-mono text-slate-400 text-[10px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Super Admin Operations Log (Audit Trails) */}
      {subTab === "systemaudit" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
              <FileText size={16} className="text-blue-900" />
              Administrative Security Audit Ledger
            </h4>
            <p className="text-[10px] text-slate-400">
              Complete diagnostic, system security, and identity reveal trails. Logs are immutable and synchronized directly across district nodes.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 font-mono">
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Action Module</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Audit Details</th>
                  <th className="p-3">Operator</th>
                  <th className="p-3 text-right">Reference IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {auditLogs
                  .filter(l => l.user === "Super Admin" || l.action.toLowerCase().includes("reveal") || l.action.toLowerCase().includes("role") || l.action.toLowerCase().includes("verification") || l.action.toLowerCase().includes("status"))
                  .slice(0, 30)
                  .map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/20 transition-colors">
                      <td className="p-3 text-slate-400 font-mono text-[9px]">{log.timestamp}</td>
                      <td className="p-3">
                        <span className="font-bold text-slate-900">{log.action}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold font-mono uppercase ${
                          log.status === "Success"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                            : "bg-rose-50 text-rose-800 border border-rose-100"
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="p-3 leading-relaxed text-slate-600 max-w-[300px]">
                        {log.details}
                      </td>
                      <td className="p-3 font-medium text-slate-800 font-mono">{log.role}</td>
                      <td className="p-3 text-right font-mono text-slate-400 text-[10px]">{log.ip}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INTERACTIVE POPUP MODALS SECTION */}
      <AnimatePresence>
        {activeModal !== "none" && selectedUser && (
          <>
            {/* Modal backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModals}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200]"
            />

            {/* Modal Card wrapper */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 m-auto h-fit max-h-[90vh] overflow-y-auto w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 z-[250] text-xs space-y-4"
            >
              {/* Modal top close */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <Shield size={18} className="text-blue-900 shrink-0" />
                  <span className="font-bold text-slate-950 uppercase tracking-wider font-mono text-xs">
                    {activeModal === "role_change" && "Secure Role Modification"}
                    {activeModal === "identity_reveal" && "Federal Privacy Override"}
                    {activeModal === "department_reassign" && "Department Assignment Switch"}
                    {activeModal === "account_status" && "Security Status Adjustment"}
                    {activeModal === "delete_user" && "Permanent Profile Eradication"}
                  </span>
                </div>
                <button onClick={closeModals} className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
                  <X size={16} />
                </button>
              </div>

              {/* TARGET USER CARD PREVIEW */}
              <div className="bg-slate-50 border p-3.5 rounded-xl space-y-2">
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Target Operator Details</div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-200 overflow-hidden border">
                    {selectedUser.photoUrl ? (
                      <img src={selectedUser.photoUrl} alt="Target" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400 font-bold">{selectedUser.name?.[0]}</div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-slate-950 text-xs">{selectedUser.name}</div>
                    <div className="font-mono text-[9px] text-slate-400 uppercase">ID: {selectedUser.id} | Email: {maskEmail(selectedUser.email)}</div>
                  </div>
                </div>
              </div>

              {/* MODAL SPECIFIC CONTENT & FORMS */}

              {/* 1. ROLE CHANGE TWO-STEP CONFIRMATION */}
              {activeModal === "role_change" && (
                <form onSubmit={handleRoleChangeSubmit} className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 leading-relaxed text-[11px] flex gap-2">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                    <div>
                      <strong>CRITICAL ACCESS ESCALATION/REDUCTION WARNING:</strong> You are modifying federal security boundaries. Promoting a profile grants immediate administrative ledger access. Revoking privilege limits workspace actions.
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Current Active Role</span>
                      <span className="inline-block px-3 py-1.5 rounded-lg border bg-slate-50 font-bold text-slate-800 font-mono w-full">
                        {selectedUser.role}
                      </span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Proposed New Role</label>
                      <select
                        value={pendingTargetRole || ""}
                        onChange={(e) => setPendingTargetRole(e.target.value as UserRole)}
                        className="w-full border border-slate-200 bg-white p-1.5 rounded-lg text-xs font-bold font-mono text-blue-900 outline-none cursor-pointer"
                      >
                        {Object.values(UserRole).map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Mandatory Administrative Reason
                    </label>
                    <textarea
                      value={changeReason}
                      onChange={(e) => setChangeReason(e.target.value)}
                      placeholder="e.g., Officer transferred to District Head Office, biometrics scanned."
                      className="w-full border rounded-lg p-2 text-xs h-16 outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Secondary Confirmation (Type <span className="text-rose-600 font-bold font-mono">"CONFIRM"</span>)
                    </label>
                    <input
                      type="text"
                      value={confirmTextInput}
                      onChange={(e) => setConfirmTextInput(e.target.value)}
                      placeholder="Type CONFIRM to authorize"
                      className="w-full border rounded-lg p-2 text-xs font-bold uppercase outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
                      required
                    />
                  </div>

                  {modalError && <div className="text-rose-600 font-bold text-[10px]">{modalError}</div>}

                  <div className="flex gap-2 justify-end pt-2 border-t">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold text-slate-600"
                    >
                      Cancel Action
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg font-bold shadow-sm"
                    >
                      Commit Role Change
                    </button>
                  </div>
                </form>
              )}

              {/* 2. IDENTITY REVEAL PRIVACY WARNING */}
              {activeModal === "identity_reveal" && (
                <form onSubmit={handleIdentityRevealSubmit} className="space-y-4">
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-rose-950 leading-relaxed text-[11px] space-y-2">
                    <div className="flex gap-2 font-bold uppercase tracking-wider text-[10px] text-rose-800">
                      <AlertTriangle size={16} />
                      <span>OFFICIAL PRIVACY AUDIT WARNING</span>
                    </div>
                    <p>
                      <strong>PRIVACY-BY-DESIGN POLICY:</strong> Bypassing the identity mask for user's personal details violates default anonymity protocols. Under Section 8 of the Citizen Privacy Charter, revealing this metadata requires direct authorization.
                    </p>
                    <p className="font-bold text-rose-900 font-mono text-[9px]">
                      ⚠️ THIS OPERATION WILL BE PERMANENTLY INSCRIBED IN THE SYSTEM SECURITY AUDIT LOG.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Authorize Decryption (Type <span className="text-rose-600 font-bold font-mono">"CONFIRM REVEAL"</span>)
                    </label>
                    <input
                      type="text"
                      value={confirmTextInput}
                      onChange={(e) => setConfirmTextInput(e.target.value)}
                      placeholder="Type CONFIRM REVEAL"
                      className="w-full border rounded-lg p-2 text-xs font-bold uppercase outline-none focus:ring-1 focus:ring-rose-500 text-slate-800"
                      required
                    />
                  </div>

                  {modalError && <div className="text-rose-600 font-bold text-[10px]">{modalError}</div>}

                  <div className="flex gap-2 justify-end pt-2 border-t">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold text-slate-600"
                    >
                      Deny & Exit
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shadow-sm"
                    >
                      Decrypt Parameter
                    </button>
                  </div>
                </form>
              )}

              {/* 3. DEPARTMENT REASSIGNMENT */}
              {activeModal === "department_reassign" && (
                <form onSubmit={handleDeptReassignSubmit} className="space-y-4">
                  <div className="bg-slate-100 border rounded-xl p-3 text-slate-700 leading-relaxed text-[11px]">
                    <strong>Department Switch:</strong> Updating the officer department changes their private workspace context. They will lose access to complaints/projects belonging to their previous department, and gain access to the newly selected department.
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">Target Government Department</label>
                    <select
                      value={pendingTargetDept}
                      onChange={(e) => setPendingTargetDept(e.target.value)}
                      className="w-full border border-slate-200 bg-white p-2 rounded-lg text-xs font-bold text-blue-950 outline-none cursor-pointer"
                    >
                      <option value="">No Department Assigned</option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Mandatory Administrative Reason
                    </label>
                    <textarea
                      value={changeReason}
                      onChange={(e) => setChangeReason(e.target.value)}
                      placeholder="e.g., Transfer of duties following ministerial orders."
                      className="w-full border rounded-lg p-2 text-xs h-16 outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Authorize Change (Type <span className="text-rose-600 font-bold font-mono">"CONFIRM"</span>)
                    </label>
                    <input
                      type="text"
                      value={confirmTextInput}
                      onChange={(e) => setConfirmTextInput(e.target.value)}
                      placeholder="Type CONFIRM to reassign"
                      className="w-full border rounded-lg p-2 text-xs font-bold uppercase outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
                      required
                    />
                  </div>

                  {modalError && <div className="text-rose-600 font-bold text-[10px]">{modalError}</div>}

                  <div className="flex gap-2 justify-end pt-2 border-t">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold shadow-sm"
                    >
                      Reassign Department
                    </button>
                  </div>
                </form>
              )}

              {/* 4. SUSPEND / REACTIVATE ACCOUNT STATUS */}
              {activeModal === "account_status" && (
                <form onSubmit={handleAccountStatusSubmit} className="space-y-4">
                  <div className={`border rounded-xl p-3.5 leading-relaxed text-[11px] space-y-1.5 ${
                    pendingTargetStatus === "Suspended"
                      ? "bg-amber-50 border-amber-200 text-amber-950"
                      : "bg-emerald-50 border-emerald-200 text-emerald-950"
                  }`}>
                    <div className="font-bold flex items-center gap-1 uppercase tracking-wider text-[10px]">
                      <AlertTriangle size={15} />
                      <span>
                        {pendingTargetStatus === "Suspended" ? "CRITICAL profile SUSPENSION WARNING" : "ACCOUNT PROFILE REACTIVATION"}
                      </span>
                    </div>
                    {pendingTargetStatus === "Suspended" ? (
                      <p>
                        <strong>WARNING:</strong> Suspending this profile will immediately block their login capability, invalidate active tokens, and log out any active browser sessions. This is a severe administrative measure.
                      </p>
                    ) : (
                      <p>
                        This will restore standard ledger access to the user profile, allowing them to log back into the system using their registered credentials.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Mandatory Justification / Reason
                    </label>
                    <textarea
                      value={changeReason}
                      onChange={(e) => setChangeReason(e.target.value)}
                      placeholder="e.g., Investigation completed, identity verified / suspected malicious activity reported."
                      className="w-full border rounded-lg p-2 text-xs h-16 outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Type Confirmation (Type <span className="text-rose-600 font-bold font-mono">
                        {pendingTargetStatus === "Suspended" ? '"SUSPEND"' : '"CONFIRM"'}
                      </span>)
                    </label>
                    <input
                      type="text"
                      value={confirmTextInput}
                      onChange={(e) => setConfirmTextInput(e.target.value)}
                      placeholder={pendingTargetStatus === "Suspended" ? "SUSPEND" : "CONFIRM"}
                      className="w-full border rounded-lg p-2 text-xs font-bold uppercase outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
                      required
                    />
                  </div>

                  {modalError && <div className="text-rose-600 font-bold text-[10px]">{modalError}</div>}

                  <div className="flex gap-2 justify-end pt-2 border-t">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`px-4 py-2 text-white rounded-lg font-bold shadow-sm ${
                        pendingTargetStatus === "Suspended"
                          ? "bg-amber-600 hover:bg-amber-700"
                          : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      Commit Status Change
                    </button>
                  </div>
                </form>
              )}

              {/* 5. IRREVERSIBLE DELETE USER */}
              {activeModal === "delete_user" && (
                <form onSubmit={handleUserDeleteSubmit} className="space-y-4">
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-rose-950 leading-relaxed text-[11px] space-y-1.5">
                    <div className="font-bold flex items-center gap-1 uppercase tracking-wider text-[10px] text-rose-800">
                      <Trash2 size={15} />
                      <span>⚠️ DESTRUCTIVE IRREVERSIBLE OPERATION</span>
                    </div>
                    <p>
                      <strong>CRITICAL WARNING:</strong> Deleting this user profile will completely purge their record from the National Identity Directory. All their security clearances, access levels, and metadata will be permanently lost.
                    </p>
                    <p className="font-bold font-mono text-[9px] text-rose-900">
                      THIS ACTION CANNOT BE UNDONE.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Formal Reason for Deletion
                    </label>
                    <textarea
                      value={changeReason}
                      onChange={(e) => setChangeReason(e.target.value)}
                      placeholder="e.g., Duplicate registry discovered / user left national service."
                      className="w-full border rounded-lg p-2 text-xs h-16 outline-none focus:ring-1 focus:ring-rose-500 font-medium"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">
                      Confirm Destruction (Type <span className="text-rose-600 font-bold font-mono">"DELETE"</span> exactly)
                    </label>
                    <input
                      type="text"
                      value={confirmTextInput}
                      onChange={(e) => setConfirmTextInput(e.target.value)}
                      placeholder="DELETE"
                      className="w-full border rounded-lg p-2 text-xs font-bold uppercase outline-none focus:ring-1 focus:ring-rose-500 text-slate-800"
                      required
                    />
                  </div>

                  {modalError && <div className="text-rose-600 font-bold text-[10px]">{modalError}</div>}

                  <div className="flex gap-2 justify-end pt-2 border-t">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold text-slate-600"
                    >
                      Avert Danger
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shadow-sm"
                    >
                      Purge Profile Record
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
