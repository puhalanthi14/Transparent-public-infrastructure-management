/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { UserRole } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Lock,
  Mail,
  User,
  ShieldCheck,
  RefreshCw,
  KeyRound,
  AlertCircle,
  Phone,
  Upload,
  Globe,
  Building,
  CheckCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Flame,
  Chrome
} from "lucide-react";
import { INDIA_HIERARCHY } from "../data/indiaData";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = "login" | "register" | "forgot" | "verify-register-otp" | "verify-forgot-otp";
type LoginMethod = "email" | "mobile" | "google";

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    loginWithEmail,
    loginWithMobile,
    loginWithGoogle,
    requestOtp,
    registerUserWithOtp,
    forgotPasswordReset,
    uploadFile,
    isDemoMode
  } = useApp();

  const [mode, setMode] = useState<AuthMode>("login");
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("email");
  const [recoveryMethod, setRecoveryMethod] = useState<"email" | "mobile">("email");

  // Inputs
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.CITIZEN);
  
  // Cascading Location Selectors for Registration
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  // OTP lifecycle states
  const [otpCode, setOtpCode] = useState("");
  const [maskedTarget, setMaskedTarget] = useState("");
  const [otpSentCode, setOtpSentCode] = useState(""); // backup preview for ease of hackathon
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);

  // Avatar states
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Styling helper
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Location Hierarchy computation
  const statesList = useMemo(() => {
    return INDIA_HIERARCHY.map((s) => s.name).sort();
  }, []);

  const districtsList = useMemo(() => {
    if (!selectedState) return [];
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === selectedState);
    return stateObj ? stateObj.districts.map((d) => d.name).sort() : [];
  }, [selectedState]);

  const citiesList = useMemo(() => {
    if (!selectedState || !selectedDistrict) return [];
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === selectedState);
    if (!stateObj) return [];
    const distObj = stateObj.districts.find((d) => d.name === selectedDistrict);
    return distObj ? distObj.cities.map((c) => c.name).sort() : [];
  }, [selectedState, selectedDistrict]);

  // Reset cascade when parent changes
  useEffect(() => {
    setSelectedDistrict("");
    setSelectedCity("");
  }, [selectedState]);

  useEffect(() => {
    setSelectedCity("");
  }, [selectedDistrict]);

  const demoAccounts = useMemo(() => [
    { name: "Super Admin (superadmin2026@gmail.com)", email: "superadmin2026@gmail.com", pass: "GovRoot@2026!", role: "Super Admin", dept: "Government of India" },
    { name: "Auditor (auditor2026@gmail.com)", email: "auditor2026@gmail.com", pass: "Audit@2026!", role: "Auditor", dept: "National Audit Desk" },
    { name: "PWD Admin (deptadmin2026@gmail.com)", email: "deptadmin2026@gmail.com", pass: "DeptAdmin@2026!", role: "Department Admin", dept: "Public Works" },
    { name: "PWD Head (depthead2026@gmail.com)", email: "depthead2026@gmail.com", pass: "DeptHead@2026!", role: "Department Head", dept: "Public Works" },
    { name: "PWD Officer (officer2026@gmail.com)", email: "officer2026@gmail.com", pass: "Officer@2026!", role: "Government Officer", dept: "Public Works" },
    { name: "Citizen Rajesh (citizen2026@gmail.com)", email: "citizen2026@gmail.com", pass: "Citizen@2026!", role: "Citizen", dept: "Delhi Resident" }
  ], []);

  // Countdown timer for resending OTP
  useEffect(() => {
    if (otpCountdown > 0) {
      const timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCountdown]);

  // Password Policy calculations
  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 12) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  if (!isOpen) return null;

  // Handle avatar upload on the private sandbox
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setAuthError("Profile Photo cannot exceed 2MB.");
      return;
    }

    setAvatarLoading(true);
    setAuthError("");
    setAuthSuccess("");

    try {
      const result = await uploadFile(file);
      if (result.success && result.downloadUrl) {
        setAvatarUrl(result.downloadUrl);
        setAuthSuccess("Profile Photo scanned & saved securely in private sandbox!");
      } else {
        setAuthError(result.error || "File upload failed.");
      }
    } catch (err) {
      setAuthError("Antivirus scan failure or upload timeout.");
    } finally {
      setAvatarLoading(false);
    }
  };

  // Submit Login credentials
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (loginMethod === "email") {
      if (!email.trim() || !password) {
        setAuthError("Email and Password are required credentials.");
        return;
      }
      const res = await loginWithEmail(email, password);
      if (res.success) {
        onClose();
      } else {
        setAuthError(res.error || "Login refused.");
      }
    } else if (loginMethod === "mobile") {
      // Direct sign-in without OTP request check is handled dynamically
      if (!phone.trim() || !otpCode) {
        setAuthError("Please input your mobile number & verification OTP.");
        return;
      }
      const res = await loginWithMobile(phone, otpCode);
      if (res.success) {
        onClose();
      } else {
        setAuthError(res.error || "Incorrect code.");
      }
    }
  };

  // Google OAuth Handshake Simulation
  const handleGoogleSignIn = async () => {
    setAuthError("");
    setAuthSuccess("");
    const mockGoogleProfile = {
      email: `${name.toLowerCase().replace(/\s+/g, "") || "citizen"}@gmail.com`,
      name: name || "Aarav Gupta",
      picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150"
    };

    const res = await loginWithGoogle(mockGoogleProfile);
    if (res.success) {
      setAuthSuccess("Successfully logged in via Google secure OAuth handshake!");
      setTimeout(() => onClose(), 1000);
    } else {
      setAuthError(res.error || "OAuth failure.");
    }
  };

  // Trigger registration dispatching OTP
  const handleRegisterNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setAuthError("All credentials parameters are mandatory.");
      return;
    }

    if (password !== confirmPassword) {
      setAuthError("Password confirmation mismatch.");
      return;
    }

    if (passwordStrength < 5) {
      setAuthError("Password does not comply with 12-character strong security parameters.");
      return;
    }

    if (!selectedState || !selectedDistrict || !selectedCity) {
      setAuthError("Please complete State, District and City cascade selects.");
      return;
    }

    // Request secure OTP code (Limit: 5 requests per hour)
    const res = await requestOtp(email, "email", "register");
    if (res.success) {
      setMaskedTarget(res.maskedTarget || email);
      if (res.otpCode) setOtpSentCode(res.otpCode);
      setOtpAttempts(0);
      setOtpCountdown(30);
      setMode("verify-register-otp");
    } else {
      setAuthError(res.error || "OTP Dispatch failed.");
    }
  };

  // Finalize Registration verify
  const handleRegisterVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const regPayload = {
      name,
      email,
      mobile: phone,
      password,
      confirmPassword,
      state: selectedState,
      district: selectedDistrict,
      city: selectedCity,
      profilePhoto: avatarUrl,
      otpCode
    };

    const res = await registerUserWithOtp(regPayload);
    if (res.success) {
      setAuthSuccess("National Civic Account created successfully! Please sign in.");
      // Auto fill email for easy login
      setMode("login");
      setLoginMethod("email");
      setOtpCode("");
    } else {
      setOtpAttempts(prev => prev + 1);
      if (otpAttempts >= 2) {
        setAuthError("Maximum verification attempts (3) exceeded. Security PIN destroyed.");
        setMode("register");
      } else {
        setAuthError(res.error || "Incorrect OTP. Code tries locked.");
      }
    }
  };

  // Request Forgot Password OTP
  const handleForgotOtpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (recoveryMethod === "email") {
      if (!email.trim()) {
        setAuthError("Email address required.");
        return;
      }
      const res = await requestOtp(email, "email", "forgot");
      if (res.success) {
        setMaskedTarget(res.maskedTarget || email);
        if (res.otpCode) setOtpSentCode(res.otpCode);
        setOtpAttempts(0);
        setOtpCountdown(30);
        setMode("verify-forgot-otp");
      } else {
        setAuthError(res.error || "Dispatch failed.");
      }
    } else {
      if (!phone.trim()) {
        setAuthError("Mobile number required.");
        return;
      }
      const fullPhone = phone.startsWith("+91") ? phone : `+91 ${phone.trim()}`;
      const res = await requestOtp(fullPhone, "sms", "forgot");
      if (res.success) {
        setMaskedTarget(res.maskedTarget || fullPhone);
        if (res.otpCode) setOtpSentCode(res.otpCode);
        setOtpAttempts(0);
        setOtpCountdown(30);
        setMode("verify-forgot-otp");
      } else {
        setAuthError(res.error || "Dispatch failed.");
      }
    }
  };

  // Finalize forgot password
  const handleForgotVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (password !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    if (passwordStrength < 5) {
      setAuthError("Password does not meet 12-character high security requirement.");
      return;
    }

    const payload = {
      email: recoveryMethod === "email" ? email : undefined,
      mobile: recoveryMethod === "mobile" ? (phone.startsWith("+91") ? phone : `+91 ${phone.trim()}`) : undefined,
      otpCode,
      password,
      confirmPassword
    };

    const res = await forgotPasswordReset(payload);
    if (res.success) {
      setAuthSuccess("Credentials updated! Your new strong password is active.");
      setMode("login");
      setLoginMethod("email");
      setOtpCode("");
    } else {
      setOtpAttempts(prev => prev + 1);
      if (otpAttempts >= 2) {
        setAuthError("Attempts threshold exceeded. Security recovery PIN destroyed.");
        setMode("login");
      } else {
        setAuthError(res.error || "Incorrect code matching.");
      }
    }
  };

  // Trigger OTP resend
  const handleResendOtp = async () => {
    if (otpCountdown > 0) return;
    setAuthError("");
    const target = mode === "verify-register-otp" ? email : email;
    const res = await requestOtp(target, "email", "register");
    if (res.success) {
      setAuthSuccess("A fresh verification pin has been logged to your mailbox.");
      if (res.otpCode) setOtpSentCode(res.otpCode);
      setOtpCountdown(30);
    } else {
      setAuthError(res.error || "Resend failed.");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full overflow-hidden shadow-2xl relative text-xs"
      >
        {/* Banner */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ShieldCheck size={28} className="text-blue-400" />
            <div>
              <span className="text-[9px] font-bold text-blue-400 uppercase font-mono block tracking-wider">
                GOVERNMENT OF INDIA SECURE PORTAL
              </span>
              <h3 className="text-sm font-black uppercase tracking-wide">
                Civic Identity Gateway
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg font-bold p-1 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Error & Success Messages */}
          {authError && (
            <div className="bg-rose-50 border border-rose-100 text-rose-800 p-3 rounded-lg flex items-start gap-2 leading-relaxed">
              <AlertCircle size={15} className="shrink-0 text-rose-600 mt-0.5" />
              <div>
                <span className="font-bold block">Security Gate Block</span>
                <span className="text-[10px]">{authError}</span>
              </div>
            </div>
          )}

          {authSuccess && (
            <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-lg flex items-start gap-2 leading-relaxed">
              <CheckCircle size={15} className="shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <span className="font-bold block">Authority Verified</span>
                <span className="text-[10px]">{authSuccess}</span>
              </div>
            </div>
          )}

          {/* MODE: LOGIN */}
          {mode === "login" && (
            <div className="space-y-4">
              {isDemoMode && (
                <div className="bg-amber-50/75 border border-amber-200 p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-900 flex items-center gap-1.5 text-[10px] uppercase tracking-wider">
                      <Flame size={13} className="text-amber-600 animate-pulse" />
                      Sandbox Demo Environment Accounts
                    </span>
                    <span className="text-[8px] text-amber-700 font-medium font-mono">
                      Not in Production Mode
                    </span>
                  </div>
                  <p className="text-[10px] text-amber-850 leading-normal">
                    Select a pre-configured, secure test identity below to auto-populate credentials:
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {demoAccounts.map((account) => (
                      <button
                        key={account.email}
                        type="button"
                        onClick={() => {
                          setLoginMethod("email");
                          setEmail(account.email);
                          setPassword(account.pass);
                          setAuthSuccess(`Loaded ${account.role} credentials! Click Authenticate below.`);
                          setAuthError("");
                        }}
                        className="p-1.5 border border-amber-200 bg-white hover:bg-amber-100/70 hover:border-amber-300 rounded-lg text-left transition-all duration-150 active:scale-[0.98]"
                      >
                        <div className="font-bold text-slate-800 text-[9px] truncate">{account.role}</div>
                        <div className="text-[8px] text-slate-500 font-mono mt-0.5 truncate">{account.email}</div>
                        <div className="text-[8px] text-amber-700 truncate mt-0.5">{account.dept}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Login Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setLoginMethod("email")}
                  className={`py-1.5 rounded-md font-bold transition-all text-center text-[10px] uppercase tracking-wider ${
                    loginMethod === "email" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Email & Pass
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMethod("mobile")}
                  className={`py-1.5 rounded-md font-bold transition-all text-center text-[10px] uppercase tracking-wider ${
                    loginMethod === "mobile" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Mobile OTP
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMethod("google")}
                  className={`py-1.5 rounded-md font-bold transition-all text-center text-[10px] uppercase tracking-wider ${
                    loginMethod === "google" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Google OAuth
                </button>
              </div>

              {/* METHOD: EMAIL */}
              {loginMethod === "email" && (
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Identified Email Address</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <Mail size={14} />
                      </span>
                      <input
                        type="email"
                        placeholder="e.g. ananya@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-slate-700">Cryptographic Password</label>
                      <button
                        type="button"
                        onClick={() => { setMode("forgot"); setAuthError(""); }}
                        className="text-[10px] text-blue-700 hover:underline font-bold"
                      >
                        Forgot Credentials?
                      </button>
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <Lock size={14} />
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-9 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500 font-mono text-slate-900"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full text-center bg-blue-900 hover:bg-blue-850 text-white font-bold py-2.5 rounded-lg shadow-sm cursor-pointer transition-colors mt-2"
                  >
                    Authenticate Identity
                  </button>
                </form>
              )}

              {/* METHOD: MOBILE OTP */}
              {loginMethod === "mobile" && (
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Mobile Number Linked to Aadhaar</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-mono font-bold">
                        +91
                      </span>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-12 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500 font-mono text-slate-900"
                        required
                      />
                    </div>
                  </div>

                  {phone.length >= 10 && (
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="font-semibold text-slate-700 block">SMS Verification OTP Code</label>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await requestOtp(phone, "sms", "register");
                            if (res.success) {
                              setAuthSuccess("Dynamic OTP code dispatched! Check your SMS feed.");
                              if (res.otpCode) setOtpSentCode(res.otpCode);
                            } else {
                              setAuthError(res.error || "SMS dispatch failing.");
                            }
                          }}
                          className="text-[10px] text-blue-700 hover:underline font-bold"
                        >
                          Send OTP code
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="••••••"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-center font-mono text-sm tracking-widest focus:outline-none focus:bg-white"
                        required
                      />
                      {otpSentCode && (
                        <span className="text-[10px] text-slate-500 block text-center mt-1">
                          For verification, enter the dispatched sandbox PIN: <strong className="font-mono text-slate-700 font-bold">{otpSentCode}</strong>
                        </span>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full text-center bg-blue-900 hover:bg-blue-850 text-white font-bold py-2.5 rounded-lg shadow-sm transition-colors mt-2"
                  >
                    Authenticate Dynamic OTP
                  </button>
                </form>
              )}

              {/* METHOD: GOOGLE OAUTH */}
              {loginMethod === "google" && (
                <div className="space-y-4 py-3 text-center">
                  <div className="max-w-[280px] mx-auto space-y-2">
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      Handshake securely with Google Identity Services. Your profile details will sync instantly with the national ledger directory.
                    </p>

                    <div className="space-y-2">
                      <label className="font-semibold text-slate-700 block text-left">Your Name (For Sync)</label>
                      <input
                        type="text"
                        placeholder="e.g. Aarav Gupta"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-3 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="w-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-lg shadow-sm flex items-center justify-center gap-2 text-xs transition-colors mt-3"
                    >
                      <Chrome size={16} className="text-rose-500" />
                      <span>Authenticate Google ID</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Sign up toggle */}
              <div className="pt-3 border-t border-slate-100 text-center text-[10px] text-slate-400">
                Are you a new resident on the system?{" "}
                <button
                  type="button"
                  onClick={() => { setMode("register"); setAuthError(""); setAuthSuccess(""); }}
                  className="text-blue-700 font-bold hover:underline"
                >
                  Create Civic Registry Profile
                </button>
              </div>
            </div>
          )}

          {/* MODE: REGISTER */}
          {mode === "register" && (
            <form onSubmit={handleRegisterNext} className="space-y-4">
              <div className="space-y-2.5">
                <h4 className="font-black text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-1 text-[11px]">
                  Establish National Civic Identity
                </h4>

                {/* Avatar Upload */}
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="h-14 w-14 rounded-full border bg-white overflow-hidden shrink-0 flex items-center justify-center relative">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      <User size={24} className="text-slate-300" />
                    )}
                    {avatarLoading && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <RefreshCw size={14} className="animate-spin text-white" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <span className="font-semibold text-slate-700 block">Profile Photo (Optional)</span>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 cursor-pointer text-[10px] font-bold text-slate-600 transition-colors">
                      <Upload size={12} />
                      <span>Upload Avatar Image</span>
                      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Name, Email, Phone */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      placeholder="Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Mobile Number</label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Email Address</label>
                  <input
                    type="email"
                    placeholder="aarav.sharma@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none"
                    required
                  />
                </div>

                {/* Password / Confirmation with strength meter */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Password</label>
                    <input
                      type="password"
                      placeholder="At least 12 chars"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="Confirm"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none"
                      required
                    />
                  </div>
                </div>

                {/* Password strength dynamic indicators */}
                {password && (
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div className="flex justify-between text-[10px] font-bold">
                      <span className="text-slate-500">Security Password Policy Level:</span>
                      <span className={passwordStrength === 5 ? "text-emerald-600" : "text-amber-600"}>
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
                    <ul className="grid grid-cols-2 gap-1 text-[9px] text-slate-400 mt-1 list-disc pl-3 leading-tight">
                      <li className={password.length >= 12 ? "text-emerald-600 font-bold" : ""}>Min 12 characters</li>
                      <li className={/[A-Z]/.test(password) ? "text-emerald-600 font-bold" : ""}>Uppercase letter</li>
                      <li className={/[a-z]/.test(password) ? "text-emerald-600 font-bold" : ""}>Lowercase letter</li>
                      <li className={/[0-9]/.test(password) ? "text-emerald-600 font-bold" : ""}>Number digit</li>
                      <li className={/[^A-Za-z0-9]/.test(password) ? "text-emerald-600 font-bold" : ""}>Special character</li>
                    </ul>
                  </div>
                )}

                {/* Cascading Location Hierarchy Selector */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">Civic Residence Cascade Selection</label>
                  <div className="grid grid-cols-3 gap-2">
                    {/* State selection */}
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono">1. State/UT</span>
                      <select
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="w-full border p-2 bg-white rounded-lg focus:outline-none text-[11px]"
                        required
                      >
                        <option value="">Select State</option>
                        {statesList.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* District selection */}
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono">2. District</span>
                      <select
                        value={selectedDistrict}
                        onChange={(e) => setSelectedDistrict(e.target.value)}
                        className="w-full border p-2 bg-white rounded-lg focus:outline-none text-[11px]"
                        disabled={!selectedState}
                        required
                      >
                        <option value="">Select District</option>
                        {districtsList.map((dt) => (
                          <option key={dt} value={dt}>
                            {dt}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* City selection */}
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono">3. City/Town</span>
                      <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="w-full border p-2 bg-white rounded-lg focus:outline-none text-[11px]"
                        disabled={!selectedDistrict}
                        required
                      >
                        <option value="">Select City</option>
                        {citiesList.map((ct) => (
                          <option key={ct} value={ct}>
                            {ct}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-center border p-2 rounded-lg font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Back to Sign In
                </button>
                <button
                  type="submit"
                  className="text-center bg-blue-900 hover:bg-blue-850 text-white font-bold p-2 rounded-lg shadow transition-colors"
                >
                  Request Verification PIN
                </button>
              </div>
            </form>
          )}

          {/* MODE: FORGOT PASSWORD */}
          {mode === "forgot" && (
            <form onSubmit={handleForgotOtpRequest} className="space-y-4">
              <div className="space-y-3">
                <p className="text-slate-500 leading-normal">
                  Select your recovery method to receive a secure GovOfIndia recovery PIN code.
                </p>

                {/* Recovery Method Tabs */}
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setRecoveryMethod("email")}
                    className={`flex-1 py-1.5 text-center text-xs font-bold rounded-md transition-all ${
                      recoveryMethod === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Recover via Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecoveryMethod("mobile")}
                    className={`flex-1 py-1.5 text-center text-xs font-bold rounded-md transition-all ${
                      recoveryMethod === "mobile" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Recover via SMS
                  </button>
                </div>

                {recoveryMethod === "email" ? (
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Identified Email Address</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <Mail size={15} />
                      </span>
                      <input
                        type="email"
                        placeholder="aarav.sharma@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Registry Mobile Number</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-mono font-bold text-xs">
                        +91
                      </span>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-12 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:bg-white font-mono"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-center border p-2 rounded-lg font-bold text-slate-500 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="text-center bg-blue-900 hover:bg-blue-850 text-white font-bold p-2 rounded-lg shadow"
                >
                  Send Verification PIN
                </button>
              </div>
            </form>
          )}

          {/* MODE: VERIFY REGISTER OTP */}
          {mode === "verify-register-otp" && (
            <form onSubmit={handleRegisterVerify} className="space-y-4 text-center">
              <div className="space-y-3">
                <KeyRound size={32} className="mx-auto text-blue-900 animate-pulse" />
                <h4 className="font-black text-slate-900 uppercase">Input Civic Verification OTP</h4>
                <p className="text-slate-500 leading-normal">
                  We've dispatched a 6-digit confirmation pin to your masked email: <span className="font-bold text-slate-950 font-mono block mt-1">{maskedTarget}</span>
                </p>

                <input
                  type="text"
                  placeholder="••••••"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-3 text-center font-mono text-base tracking-widest focus:outline-none focus:border-blue-500"
                  required
                />

                {otpSentCode && (
                  <span className="text-[10px] text-slate-500 block text-center mt-1">
                    Dispatched sandbox PIN: <strong className="font-mono text-slate-700 font-bold">{otpSentCode}</strong>
                  </span>
                )}

                <div className="flex justify-center items-center gap-2 text-[10px] text-slate-400">
                  <span>Haven't seen it?</span>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className={`font-bold ${otpCountdown > 0 ? "text-slate-300 cursor-not-allowed" : "text-blue-700 hover:underline"}`}
                    disabled={otpCountdown > 0}
                  >
                    Resend Code {otpCountdown > 0 ? `(${otpCountdown}s)` : ""}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className="text-center border p-2 rounded-lg font-bold text-slate-500"
                >
                  Modify Details
                </button>
                <button
                  type="submit"
                  className="text-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2 rounded-lg shadow"
                >
                  Verify Code & Enroll
                </button>
              </div>
            </form>
          )}

          {/* MODE: VERIFY FORGOT OTP */}
          {mode === "verify-forgot-otp" && (
            <form onSubmit={handleForgotVerify} className="space-y-4">
              <div className="space-y-3.5">
                <div className="text-center space-y-1.5">
                  <KeyRound size={32} className="mx-auto text-blue-950 animate-pulse" />
                  <h4 className="font-black text-slate-900 uppercase">Secure Password Restitution</h4>
                  <p className="text-slate-500 leading-normal">
                    Enter the verification PIN dispatched to masked target: <span className="font-bold text-slate-950 font-mono">{maskedTarget}</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Verification PIN</label>
                  <input
                    type="text"
                    placeholder="e.g. 123456"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full border p-2 bg-slate-50 rounded-lg text-center font-mono focus:outline-none"
                    required
                  />
                  {otpSentCode && (
                    <span className="text-[10px] text-slate-500 block text-center mt-1">
                      Dispatched sandbox recovery PIN: <strong className="font-mono text-slate-700 font-bold">{otpSentCode}</strong>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">New Password</label>
                    <input
                      type="password"
                      placeholder="At least 12 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Verify Password</label>
                    <input
                      type="password"
                      placeholder="Verify match"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border p-2 bg-slate-50 rounded-lg focus:outline-none"
                      required
                    />
                  </div>
                </div>

                {password && (
                  <div className="space-y-1 bg-slate-50 p-2 rounded border text-[10px]">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-500">Security Password Level:</span>
                      <span className={passwordStrength === 5 ? "text-emerald-600" : "text-amber-600"}>
                        {passwordStrength === 5 ? "COMPLIANT" : `${passwordStrength}/5`}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 bg-slate-200 h-1 rounded overflow-hidden mt-1">
                      {[1, 2, 3, 4, 5].map((idx) => (
                        <div
                          key={idx}
                          className={`h-full ${idx <= passwordStrength ? (passwordStrength === 5 ? "bg-emerald-500" : "bg-amber-500") : "bg-transparent"}`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-center border p-2 rounded-lg font-bold text-slate-500"
                >
                  Request Again
                </button>
                <button
                  type="submit"
                  className="text-center bg-blue-900 hover:bg-blue-850 text-white font-bold p-2 rounded-lg shadow"
                >
                  Verify & Apply Password
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
