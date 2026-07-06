/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { UserRole } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { INDIA_HIERARCHY } from "../data/indiaData";
import {
  Upload,
  Calendar,
  Clock,
  Shield,
  Edit,
  Save,
  Phone,
  Mail,
  LayoutDashboard,
  Search,
  Building2,
  FileText,
  UserCheck,
  ShieldAlert,
  Settings,
  Bell,
  Menu,
  X,
  User as UserIcon,
  HelpCircle,
  Database,
  Fingerprint,
  Cpu,
  RefreshCw,
  LogOut,
  AlertTriangle,
  Info,
  BookOpen,
  Key,
  CheckCircle
} from "lucide-react";

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  roles: UserRole[];
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
  setShowAuthModal: (show: boolean) => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  activeView,
  setActiveView,
  setShowAuthModal
}) => {
  const {
    currentUser,
    activeRole,
    setActiveRole,
    logoutUser,
    securityMetrics,
    announcements,
    updateProfileOnBackend,
    uploadFile,
    userNotifications,
    dismissNotification,
    addNotification,
    token
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  // Profile Panel States
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileMobile, setProfileMobile] = useState("");
  const [profileState, setProfileState] = useState("");
  const [profileDistrict, setProfileDistrict] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);

  // Password Management States
  const [drawerTab, setDrawerTab] = useState<"profile" | "security">("profile");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signOutOthers, setSignOutOthers] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Compute password strength rating
  const passwordStrength = useMemo(() => {
    if (!newPassword) return 0;
    let score = 0;
    if (newPassword.length >= 12) score += 1;
    if (/[A-Z]/.test(newPassword)) score += 1;
    if (/[a-z]/.test(newPassword)) score += 1;
    if (/[0-9]/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return score;
  }, [newPassword]);

  // Handle password reset forms when drawer status changes
  useEffect(() => {
    if (!profileOpen) {
      setDrawerTab("profile");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSignOutOthers(false);
    }
  }, [profileOpen]);

  // Sync profile details on currentUser load
  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || "");
      setProfileMobile((currentUser as any).mobile || "");
      setProfileState((currentUser as any).state || "");
      setProfileDistrict((currentUser as any).district || "");
      setProfileCity((currentUser as any).city || "");
      setProfilePhoto((currentUser as any).profilePhoto || "");
    }
  }, [currentUser, profileOpen]);

  // Location Cascade Computations
  const statesList = useMemo(() => {
    return INDIA_HIERARCHY.map((s) => s.name).sort();
  }, []);

  const districtsList = useMemo(() => {
    if (!profileState) return [];
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === profileState);
    return stateObj ? stateObj.districts.map((d) => d.name).sort() : [];
  }, [profileState]);

  const citiesList = useMemo(() => {
    if (!profileState || !profileDistrict) return [];
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === profileState);
    if (!stateObj) return [];
    const distObj = stateObj.districts.find((d) => d.name === profileDistrict);
    return distObj ? distObj.cities.map((c) => c.name).sort() : [];
  }, [profileState, profileDistrict]);

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return userNotifications.filter(n => n.userId === currentUser.id);
  }, [userNotifications, currentUser]);

  const myUnreadNotifications = useMemo(() => {
    return myNotifications.filter(n => !n.isRead);
  }, [myNotifications]);

  // Handle avatar upload inside profile
  const handleProfileAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setProfileError("Profile photo cannot exceed 2MB.");
      return;
    }

    setAvatarUploading(true);
    setProfileError("");
    setProfileMessage("");

    try {
      const result = await uploadFile(file);
      if (result.success && result.downloadUrl) {
        setProfilePhoto(result.downloadUrl);
        setProfileMessage("Avatar uploaded & scanned successfully!");
      } else {
        setProfileError(result.error || "Upload failed.");
      }
    } catch (err) {
      setProfileError("Sandbox firewall timeout.");
    } finally {
      setAvatarUploading(false);
    }
  };

  // Submit profile updates to backend
  const handleProfileUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const result = await updateProfileOnBackend({
        name: profileName,
        mobile: profileMobile,
        state: profileState,
        district: profileDistrict,
        city: profileCity,
        profilePhoto: profilePhoto
      });

      if (result.success) {
        setProfileMessage("Civic profile parameters successfully updated on the national registry.");
      } else {
        setProfileError(result.error || "Profile update failed.");
      }
    } catch (err) {
      setProfileError("Profile registry timeout.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Secure Change Password Submit Handler
  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setProfileError("All password fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setProfileError("New password and confirmation fields do not match.");
      return;
    }

    if (passwordStrength < 5) {
      setProfileError("New password does not comply with 12-character strong security parameters.");
      return;
    }

    setChangingPassword(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
          signOutOthers,
          deviceName: navigator.userAgent.includes("Mobile") ? "Mobile Device" : "Workstation Terminal",
          browser: navigator.userAgent.split(" ").slice(-2)[0] || "Chrome",
          os: navigator.platform || "Linux"
        })
      });

      const data = await res.json();
      if (res.ok) {
        setProfileMessage(data.message || "Password successfully changed!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setSignOutOthers(false);

        // Append real-time safety notification details
        if (data.notificationDetails) {
          addNotification(
            currentUser.id,
            "🛡️ Security Cipher Updated",
            `Your Registry password was updated successfully. Device: ${data.notificationDetails.device} | OS: ${data.notificationDetails.os} | IP: ${data.notificationDetails.ip} | Location: ${data.notificationDetails.location}.`,
            "security",
            true
          );
        }
      } else {
        setProfileError(data.error || "Password change failed.");
      }
    } catch (err) {
      setProfileError("Authentication gateway network error.");
    } finally {
      setChangingPassword(false);
    }
  };

  // Filter sidebar based on role permissions
  const navItems: SidebarItem[] = [
    {
      id: "overview",
      label: "Overview Dashboard",
      icon: LayoutDashboard,
      roles: Object.values(UserRole)
    },
    {
      id: "projects",
      label: "Project Directory",
      icon: Search,
      roles: Object.values(UserRole)
    },
    {
      id: "cities",
      label: "City & Ward Hub",
      icon: Building2,
      roles: Object.values(UserRole)
    },
    {
      id: "about",
      label: "About Platform",
      icon: Info,
      roles: Object.values(UserRole)
    },
    {
      id: "faq",
      label: "FAQ & Help Center",
      icon: BookOpen,
      roles: Object.values(UserRole)
    },
    {
      id: "contact-help",
      label: "Contact Bureau",
      icon: Mail,
      roles: Object.values(UserRole)
    },
    {
      id: "citizen-portal",
      label: "Citizen Services",
      icon: UserCheck,
      roles: [UserRole.CITIZEN, UserRole.VERIFIED_CITIZEN, UserRole.GUEST] // Citizen portal accessible for reporting / tracking
    },
    {
      id: "officer-portal",
      label: "Officer Desk",
      icon: FileText,
      roles: [UserRole.OFFICER, UserRole.DEPT_HEAD, UserRole.DEPT_ADMIN, UserRole.AUDITOR, UserRole.SUPER_ADMIN]
    },
    {
      id: "admin-panel",
      label: "Admin Center",
      icon: Settings,
      roles: [UserRole.DEPT_HEAD, UserRole.DEPT_ADMIN, UserRole.SUPER_ADMIN]
    },
    {
      id: "security-dashboard",
      label: "Cybersecurity Guard",
      icon: ShieldAlert,
      roles: [UserRole.AUDITOR, UserRole.SUPER_ADMIN, UserRole.DEPT_ADMIN]
    },
    {
      id: "ai-governance",
      label: "AI Governance Desk",
      icon: Cpu,
      roles: Object.values(UserRole)
    }
  ];

  const filteredNavItems = navItems.filter((item) => item.roles.includes(activeRole));

  const roleColors: Record<UserRole, string> = {
    [UserRole.GUEST]: "bg-slate-100 text-slate-800 border-slate-200",
    [UserRole.CITIZEN]: "bg-emerald-50 text-emerald-800 border-emerald-200",
    [UserRole.VERIFIED_CITIZEN]: "bg-blue-50 text-blue-800 border-blue-200",
    [UserRole.OFFICER]: "bg-amber-50 text-amber-800 border-amber-200",
    [UserRole.DEPT_HEAD]: "bg-purple-50 text-purple-800 border-purple-200",
    [UserRole.DEPT_ADMIN]: "bg-indigo-50 text-indigo-800 border-indigo-200",
    [UserRole.AUDITOR]: "bg-teal-50 text-teal-800 border-teal-200",
    [UserRole.SUPER_ADMIN]: "bg-rose-50 text-rose-800 border-rose-200"
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-500 selection:text-white">

      {/* Primary Brand Topbar */}
      <header className="sticky top-0 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 md:px-8 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-blue-950 text-white p-2 rounded-lg font-bold tracking-wider flex items-center justify-center">
              <span className="text-base text-blue-400 font-mono">GOVT</span>
            </div>
            <div>
              <h1 className="text-sm md:text-base font-bold tracking-tight text-blue-950 uppercase leading-none">
                Government of India
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold font-mono">
                National Transparency Platform
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Live System Guard Indicator */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 font-mono text-[10px] text-emerald-800 font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Your connection is secure</span>
          </div>

          {/* In-app Notification Alert Bell */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-600 relative transition-colors flex items-center justify-center"
            >
              <Bell size={20} />
              {myUnreadNotifications.length > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 bg-rose-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center border border-white">
                  {myUnreadNotifications.length}
                </span>
              )}
            </button>

            {/* Notification Dropdown Pane */}
            <AnimatePresence>
              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs text-slate-800"
                  >
                    {myNotifications.length > 0 ? (
                      <>
                        <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                          <span className="font-bold text-slate-700">Official Alerts ({myUnreadNotifications.length} new)</span>
                          <button
                            onClick={() => {
                              myUnreadNotifications.forEach(n => dismissNotification(n.id));
                            }}
                            className="text-[10px] text-blue-600 font-medium hover:underline cursor-pointer bg-transparent border-0"
                          >
                            Mark all read
                          </button>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                          {myNotifications.map((nt) => (
                            <div
                              key={nt.id}
                              onClick={() => {
                                if (!nt.isRead) dismissNotification(nt.id);
                              }}
                              className={`p-3 transition-colors cursor-pointer text-left ${
                                nt.isRead ? "bg-white hover:bg-slate-50 opacity-70" : "bg-blue-50/50 hover:bg-blue-50"
                              }`}
                            >
                              <div className="flex justify-between items-start gap-1 mb-1">
                                <span className="font-semibold text-slate-900 leading-tight">{nt.title}</span>
                                <div className="flex flex-col items-end shrink-0">
                                  <span className={`px-1 py-0.5 text-[8px] font-semibold rounded leading-none ${
                                    nt.type === "role_change" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                                  }`}>
                                    {nt.type === "role_change" ? "SECURITY" : "SYSTEM"}
                                  </span>
                                  {nt.emailSent && (
                                    <span className="text-[7px] text-emerald-600 mt-1 flex items-center gap-0.5 font-semibold uppercase tracking-wider font-mono">
                                      📧 Email Sent
                                    </span>
                                  )}
                                </div>
                              </div>
                              <p className="text-[10px] text-slate-600 leading-relaxed mb-1">{nt.message}</p>
                              <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                                <span>{new Date(nt.timestamp).toLocaleString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                {!nt.isRead && (
                                  <span className="text-blue-600 font-sans font-semibold hover:underline">
                                    Mark as read
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                          <span className="font-bold text-slate-700">Official Bulletins ({announcements.length})</span>
                          <span className="text-[10px] text-slate-400">
                            Up to date
                          </span>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                          {announcements.map((ann) => (
                            <div key={ann.id} className="p-3 hover:bg-slate-50 transition-colors text-left">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold text-slate-900">{ann.title}</span>
                                <span className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-blue-50 text-blue-700">
                                  {ann.category}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 line-clamp-2">{ann.content}</p>
                              <span className="text-[9px] text-slate-400 block mt-1 font-mono">{ann.date}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Summary */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="hidden md:block text-right">
              <div className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                {currentUser?.name || "Guest Citizen"}
              </div>
              <div className="text-[9px] text-slate-500 truncate max-w-[120px] font-semibold">
                {currentUser?.email || "No session"}
              </div>
            </div>
            <button
              onClick={() => {
                if (!currentUser || currentUser.role === UserRole.GUEST) {
                  setShowAuthModal(true);
                } else {
                  setProfileOpen(true);
                }
              }}
              className={`h-9 w-9 rounded-full border flex items-center justify-center overflow-hidden transition-all cursor-pointer ${
                !currentUser || currentUser.role === UserRole.GUEST
                  ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600"
                  : "bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
              }`}
            >
              {currentUser && (currentUser as any).profilePhoto ? (
                <img src={(currentUser as any).profilePhoto} alt="User avatar" className="h-full w-full object-cover" />
              ) : (
                <UserIcon size={18} />
              )}
            </button>
            {currentUser && currentUser.role !== UserRole.GUEST && (
              <button
                onClick={() => {
                  logoutUser();
                  setActiveView("overview");
                }}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 hover:text-rose-600 transition-colors flex items-center justify-center shrink-0"
                title="Logout session"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Structural Layout */}
      <div className="flex-1 flex flex-row relative">
        {/* Persistent Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 p-4 shrink-0 justify-between select-none shadow-sm">
          <div className="space-y-6">
            <div className="px-2">
              <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">
                Government Console
              </span>
            </div>
            
            <nav className="space-y-1">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? "bg-blue-900 text-white shadow-sm font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon size={16} className={isActive ? "text-blue-400" : "text-slate-500"} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Institutional Integrity Seal */}
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
            <div className="flex gap-2 items-start">
              <Database size={16} className="text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold text-blue-950 uppercase font-mono tracking-wider">
                  Audit Logs Active
                </h4>
                <p className="text-[9px] text-slate-500 mt-0.5 leading-snug">
                  Every action is locked to public blockchain ledger for compliance.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Floating Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <div className="fixed inset-0 bg-slate-900/40 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                className="fixed inset-y-0 left-0 w-64 bg-white z-50 p-4 flex flex-col justify-between shadow-2xl md:hidden"
              >
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="bg-blue-900 text-white p-1.5 rounded font-mono font-bold text-xs">
                        CIV
                      </div>
                      <span className="font-bold text-sm text-blue-950 tracking-wide">STATE CIVIC</span>
                    </div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-1 hover:bg-slate-100 rounded text-slate-500"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {filteredNavItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveView(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                            isActive
                              ? "bg-blue-900 text-white shadow"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <Icon size={16} className={isActive ? "text-blue-400" : "text-slate-500"} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                  <div className="flex gap-2 items-start">
                    <Database size={14} className="text-blue-700 mt-0.5" />
                    <span className="text-[9px] text-slate-500">
                      Audit ledger cryptographic sequence registered on server node.
                    </span>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Dynamic User Profile Editor Drawer */}
        <AnimatePresence>
          {profileOpen && currentUser && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 transition-opacity"
                onClick={() => {
                  setProfileOpen(false);
                  setProfileError("");
                  setProfileMessage("");
                }}
              />
              {/* Drawer Container */}
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col border-l border-slate-200 text-xs text-slate-800"
              >
                {/* Header */}
                <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Shield size={20} className="text-blue-400" />
                    <div>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-blue-400 block">Civic Identity Services</span>
                      <h3 className="font-black text-sm uppercase tracking-wide">Manage Registry Profile</h3>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setProfileError("");
                      setProfileMessage("");
                    }}
                    className="text-slate-400 hover:text-white text-base font-bold p-1 transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {/* Form / Profile details scroll box */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {/* Status Banner indicators */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 grid grid-cols-2 gap-3 leading-relaxed">
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 font-mono block">Registry Status</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1 text-[10px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>{(currentUser as any).accountStatus || "ACTIVE_NODE"}</span>
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 font-mono block">Verification State</span>
                      <span className={`font-bold flex items-center gap-1 text-[10px] ${
                        currentUser.verificationStatus === "Verified" ? "text-blue-700" : "text-slate-500"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${currentUser.verificationStatus === "Verified" ? "bg-blue-600" : "bg-slate-400"}`} />
                        <span>{currentUser.verificationStatus || "Unverified"}</span>
                      </span>
                    </div>
                  </div>

                  {/* Message Blocks */}
                  {profileError && (
                    <div className="bg-rose-50 border border-rose-100 text-rose-800 p-3 rounded-lg font-medium">
                      {profileError}
                    </div>
                  )}
                  {profileMessage && (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-lg font-medium">
                      {profileMessage}
                    </div>
                  )}

                  {/* Tabs Selector */}
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileError("");
                        setProfileMessage("");
                        setDrawerTab("profile");
                      }}
                      className={`flex-1 py-2 text-center font-bold rounded-lg transition-all ${
                        drawerTab === "profile"
                          ? "bg-white text-blue-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      👤 Registry Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileError("");
                        setProfileMessage("");
                        setDrawerTab("security");
                      }}
                      className={`flex-1 py-2 text-center font-bold rounded-lg transition-all ${
                        drawerTab === "security"
                          ? "bg-white text-blue-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      🔑 Security Cipher
                    </button>
                  </div>

                  {drawerTab === "profile" ? (
                    <form onSubmit={handleProfileUpdateSubmit} className="space-y-5">
                      {/* Profile Photo upload */}
                      <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                        <div className="h-16 w-16 rounded-full border border-slate-300 bg-white overflow-hidden relative shrink-0 flex items-center justify-center">
                          {profilePhoto ? (
                            <img src={profilePhoto} alt="User avatar" className="h-full w-full object-cover" />
                          ) : (
                            <UserIcon size={28} className="text-slate-300" />
                          )}
                          {avatarUploading && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <RefreshCw size={14} className="animate-spin text-white" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <span className="font-semibold text-slate-700 block">Avatar Sandbox Photo</span>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 cursor-pointer font-bold text-slate-600 transition-colors">
                            <Upload size={12} />
                            <span>Update Avatar</span>
                            <input type="file" accept="image/*" onChange={handleProfileAvatarChange} className="hidden" />
                          </label>
                        </div>
                      </div>

                      {/* Form inputs */}
                      <div className="space-y-3.5">
                        {/* Read only email */}
                        <div className="space-y-1">
                          <label className="font-semibold text-slate-500">Registered Email (Read-Only ID)</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                              <Mail size={13} />
                            </span>
                            <input
                              type="email"
                              value={currentUser.email}
                              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-100 rounded-lg text-slate-500 font-medium cursor-not-allowed"
                              disabled
                            />
                          </div>
                        </div>

                        {/* Full Name */}
                        <div className="space-y-1">
                          <label className="font-semibold text-slate-700">Resident Full Name</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                              <UserIcon size={13} />
                            </span>
                            <input
                              type="text"
                              value={profileName}
                              onChange={(e) => setProfileName(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 focus:outline-none focus:bg-white rounded-lg font-medium text-slate-900"
                              required
                            />
                          </div>
                        </div>

                        {/* Mobile */}
                        <div className="space-y-1">
                          <label className="font-semibold text-slate-700">Registry Phone Number</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                              <Phone size={13} />
                            </span>
                            <input
                              type="text"
                              value={profileMobile}
                              onChange={(e) => setProfileMobile(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 focus:outline-none focus:bg-white rounded-lg font-mono text-slate-900"
                            />
                          </div>
                        </div>

                        {/* Cascading Location Selectors */}
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <span className="font-bold text-slate-700 block uppercase font-mono text-[9px] tracking-wider text-slate-400">
                            Assigned Ward & Region Cascade
                          </span>

                          {/* State Select */}
                          <div className="space-y-1">
                            <span className="text-[10px] font-semibold text-slate-600 block">State / Union Territory</span>
                            <select
                              value={profileState}
                              onChange={(e) => {
                                setProfileState(e.target.value);
                                setProfileDistrict("");
                                setProfileCity("");
                              }}
                              className="w-full border p-2 bg-slate-50 focus:outline-none focus:bg-white rounded-lg"
                            >
                              <option value="">Select State</option>
                              {statesList.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {/* District Select */}
                            <div className="space-y-1">
                              <span className="text-[10px] font-semibold text-slate-600 block">District</span>
                              <select
                                value={profileDistrict}
                                onChange={(e) => {
                                  setProfileDistrict(e.target.value);
                                  setProfileCity("");
                                }}
                                className="w-full border p-2 bg-slate-50 focus:outline-none focus:bg-white rounded-lg"
                                disabled={!profileState}
                              >
                                <option value="">Select District</option>
                                {districtsList.map((dt) => (
                                  <option key={dt} value={dt}>{dt}</option>
                                ))}
                              </select>
                            </div>

                            {/* City Select */}
                            <div className="space-y-1">
                              <span className="text-[10px] font-semibold text-slate-600 block">City / Town</span>
                              <select
                                value={profileCity}
                                onChange={(e) => setProfileCity(e.target.value)}
                                className="w-full border p-2 bg-slate-50 focus:outline-none focus:bg-white rounded-lg"
                                disabled={!profileDistrict}
                              >
                                <option value="">Select City</option>
                                {citiesList.map((ct) => (
                                  <option key={ct} value={ct}>{ct}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Telemetry metadata block */}
                      <div className="space-y-2 pt-4 border-t border-slate-100 font-mono text-[9px] text-slate-400 leading-relaxed">
                        <span className="font-bold uppercase text-[8px] tracking-widest block text-slate-500">Security Access Logs</span>
                        <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200/50">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={11} className="text-slate-400" />
                            <span>Enrolled: {new Date((currentUser as any).dateJoined || Date.now()).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock size={11} className="text-slate-400" />
                            <span>Last Login: {new Date((currentUser as any).lastLogin || Date.now()).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Save and Logout buttons */}
                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            logoutUser();
                            setProfileOpen(false);
                            setActiveView("overview");
                          }}
                          className="border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
                        >
                          <LogOut size={14} />
                          <span>Logout Session</span>
                        </button>
                        <button
                          type="submit"
                          className="bg-blue-900 hover:bg-blue-850 text-white font-bold py-2.5 rounded-lg shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          disabled={updatingProfile}
                        >
                          <Save size={14} />
                          <span>{updatingProfile ? "Updating Registry..." : "Save Profile Registry"}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handlePasswordChangeSubmit} className="space-y-5">
                      {/* Password inputs */}
                      <div className="space-y-3.5">
                        {/* Current Password */}
                        <div className="space-y-1">
                          <label className="font-semibold text-slate-700 block">Current Cryptographic Password</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                              <Key size={13} />
                            </span>
                            <input
                              type="password"
                              placeholder="••••••••••••"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 focus:outline-none focus:bg-white rounded-lg font-mono text-slate-900 text-xs"
                              required
                            />
                          </div>
                        </div>

                        {/* New Password */}
                        <div className="space-y-1">
                          <label className="font-semibold text-slate-700 block">New High-Security Password</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                              <Key size={13} />
                            </span>
                            <input
                              type="password"
                              placeholder="Min 12 characters, strong criteria"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 focus:outline-none focus:bg-white rounded-lg font-mono text-slate-900 text-xs"
                              required
                            />
                          </div>
                        </div>

                        {/* Strength meter */}
                        {newPassword && (
                          <div className="space-y-1.5 p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                            <div className="flex justify-between items-center text-[9px]">
                              <span className="font-bold text-slate-500 uppercase font-mono">Password Strength Cipher</span>
                              <span className={passwordStrength === 5 ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
                                {passwordStrength === 5 ? "COMPLIANT (EXCELLENT)" : `STRONGER PASSWORD REQUIRED (${passwordStrength}/5)`}
                              </span>
                            </div>
                            <div className="grid grid-cols-5 gap-1.5">
                              {[1, 2, 3, 4, 5].map((idx) => (
                                <div
                                  key={idx}
                                  className={`h-1.5 rounded-sm transition-all ${
                                    idx <= passwordStrength
                                      ? passwordStrength === 5
                                        ? "bg-emerald-500"
                                        : "bg-amber-500"
                                      : "bg-slate-200"
                                  }`}
                                />
                              ))}
                            </div>
                            <ul className="grid grid-cols-2 gap-1 text-[9px] text-slate-400 mt-1 list-disc pl-3 leading-tight font-mono">
                              <li className={newPassword.length >= 12 ? "text-emerald-600 font-bold" : ""}>Min 12 characters</li>
                              <li className={/[A-Z]/.test(newPassword) ? "text-emerald-600 font-bold" : ""}>Uppercase letter</li>
                              <li className={/[a-z]/.test(newPassword) ? "text-emerald-600 font-bold" : ""}>Lowercase letter</li>
                              <li className={/[0-9]/.test(newPassword) ? "text-emerald-600 font-bold" : ""}>Number digit</li>
                              <li className={/[^A-Za-z0-9]/.test(newPassword) ? "text-emerald-600 font-bold" : ""}>Special character</li>
                            </ul>
                          </div>
                        )}

                        {/* Confirm Password */}
                        <div className="space-y-1">
                          <label className="font-semibold text-slate-700 block">Confirm New Password</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                              <Key size={13} />
                            </span>
                            <input
                              type="password"
                              placeholder="Confirm strong password"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 focus:outline-none focus:bg-white rounded-lg font-mono text-slate-900 text-xs"
                              required
                            />
                          </div>
                        </div>

                        {/* Sign out others option */}
                        <div className="pt-2">
                          <label className="flex items-start gap-2 p-3 bg-slate-50 hover:bg-slate-100/60 border border-slate-200/50 rounded-xl cursor-pointer transition-colors select-none">
                            <input
                              type="checkbox"
                              checked={signOutOthers}
                              onChange={(e) => setSignOutOthers(e.target.checked)}
                              className="mt-0.5 rounded border-slate-300 text-blue-900 focus:ring-blue-900 h-3.5 w-3.5"
                            />
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-700 block">Enforce Global Session Sign-Out</span>
                              <p className="text-[9px] text-slate-400 leading-normal font-medium">
                                Terminates all other sessions on other devices immediately upon changing password for security.
                              </p>
                            </div>
                          </label>
                        </div>
                      </div>

                      {/* Submit and Logout buttons */}
                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            logoutUser();
                            setProfileOpen(false);
                            setActiveView("overview");
                          }}
                          className="border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
                        >
                          <LogOut size={14} />
                          <span>Logout Session</span>
                        </button>
                        <button
                          type="submit"
                          className="bg-blue-900 hover:bg-blue-850 text-white font-bold py-2.5 rounded-lg shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          disabled={changingPassword}
                        >
                          {changingPassword ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <Save size={14} />
                          )}
                          <span>{changingPassword ? "Updating Cipher..." : "Save Password Cipher"}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Active Content Window */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8 max-w-7xl mx-auto w-full transition-all duration-300">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer Credentials */}
      <footer className="bg-white border-t border-slate-200 py-4 px-6 md:px-8 text-center text-slate-400 text-[10px] font-mono flex flex-col sm:flex-row justify-between items-center gap-2">
        <div>
          © 2026 STATE INFRASTRUCTURE COMPLIANCE BUREAU. ALL RIGHTS RESERVED.
        </div>
        <div className="flex items-center gap-4">
          <span className="hover:text-slate-600 cursor-pointer">PRIVACY RULES</span>
          <span className="hover:text-slate-600 cursor-pointer">BLOCKCHAIN VERIFICATION</span>
          <span className="text-emerald-500 font-bold">Your data is protected</span>
        </div>
      </footer>
    </div>
  );
};
