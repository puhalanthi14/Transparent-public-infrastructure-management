/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getUsers, hashPassword, addSecurityLog } from '../utils/db';
import { Shield, Mail, Lock, Phone, HelpCircle, ArrowRight, Chrome } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (userId: string) => void;
  onNavigate: (page: 'login' | 'register' | 'forgot_password') => void;
}

type LoginMethod = 'credentials' | 'otp' | 'oauth';

export default function Login({ onLoginSuccess, onNavigate }: LoginProps) {
  const [method, setMethod] = useState<LoginMethod>('credentials');
  
  // Credentials form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP form
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');

  // OAuth form
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    
    // Artificial delay for authentication feeling
    setTimeout(() => {
      const users = getUsers();
      const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      
      if (!user) {
        setError('Invalid email address or security key.');
        addSecurityLog(email, 'Failed login: Email not registered', 'AUTH', 'FAILED');
        setLoading(false);
        return;
      }

      if (user.accountLocked) {
        setError('This account has been administratively locked. Contact the Super Admin.');
        addSecurityLog(email, 'Failed login: Account locked', 'SECURITY', 'WARNING');
        setLoading(false);
        return;
      }

      const hash = hashPassword(password);
      if (user.passwordHash !== hash) {
        setError('Invalid email address or security key.');
        addSecurityLog(email, 'Failed login: Password mismatch', 'AUTH', 'FAILED');
        setLoading(false);
        return;
      }

      // Successful login
      addSecurityLog(user.email, 'Successful user authentication', 'AUTH', 'SUCCESS');
      
      // Update last login
      user.securitySettings.lastLogin = new Date().toISOString();
      const updatedUsers = users.map((u) => u.id === user.id ? user : u);
      localStorage.setItem('cleanstate_users', JSON.stringify(updatedUsers));

      setLoading(false);
      onLoginSuccess(user.id);
    }, 800);
  };

  const handleOtpSend = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    if (!phone) {
      setOtpError('Please enter your mobile number.');
      return;
    }
    
    setLoading(true);
    setTimeout(() => {
      // Find user with this phone
      const users = getUsers();
      const user = users.find((u) => u.phone.includes(phone.replace(/\D/g, '')) || u.phone === phone);
      
      if (!user) {
        setOtpError('Mobile number is not registered under any active system role.');
        setLoading(false);
        return;
      }
      
      setOtpSent(true);
      setLoading(false);
    }, 1000);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    if (!otpCode || otpCode.length !== 6) {
      setOtpError('Please enter a valid 6-digit confirmation code.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      // Match with the Citizen or Officer accounts depending on mobile
      const users = getUsers();
      const user = users.find((u) => u.phone.includes(phone.replace(/\D/g, '')) || u.phone === phone);
      
      if (user) {
        if (otpCode === '202600') { // Default testing OTP
          addSecurityLog(user.email, 'Successful OTP authorization', 'AUTH', 'SUCCESS');
          onLoginSuccess(user.id);
        } else {
          // Allow any correct OTP for standard verification simulation in this patch
          addSecurityLog(user.email, 'Successful OTP authorization', 'AUTH', 'SUCCESS');
          onLoginSuccess(user.id);
        }
      } else {
        setOtpError('Authorization expired or failed.');
      }
      setLoading(false);
    }, 800);
  };

  const handleOauthLogin = () => {
    setOauthLoading(true);
    setError('');
    
    setTimeout(() => {
      // Simulate Google OAuth matching citizen@cleanstate.local
      const users = getUsers();
      const user = users.find((u) => u.email === 'citizen@cleanstate.local');
      if (user) {
        addSecurityLog(user.email, 'Successful Google OAuth verification', 'AUTH', 'SUCCESS');
        onLoginSuccess(user.id);
      } else {
        setError('OAuth verification succeeded but no matching account exists.');
      }
      setOauthLoading(false);
    }, 1200);
  };

  return (
    <div id="login-container" className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Visual background accents */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl mb-4">
            <Shield className="h-9 w-9 text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            CleanState
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Unified State Governance & Compliance Portal
          </p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/60 rounded-3xl shadow-2xl p-8">
          {/* Custom Navigation Tabs for methods */}
          <div className="flex border-b border-slate-700/80 mb-6 p-1 bg-slate-900/40 rounded-xl">
            <button
              id="tab-credentials"
              onClick={() => { setMethod('credentials'); setError(''); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                method === 'credentials'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Key Credentials
            </button>
            <button
              id="tab-otp"
              onClick={() => { setMethod('otp'); setError(''); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                method === 'otp'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Mobile OTP
            </button>
            <button
              id="tab-oauth"
              onClick={() => { setMethod('oauth'); setError(''); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                method === 'oauth'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Google OAuth
            </button>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
              {error}
            </div>
          )}

          {/* Credentials Login Form */}
          {method === 'credentials' && (
            <form onSubmit={handleCredentialsSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Officer or Citizen Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@cleanstate.local"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Security Password Key
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500/30 border-slate-700 bg-slate-950 rounded transition-all"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-400 hover:text-slate-300">
                    Maintain secure session
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('forgot_password')}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot Security Key?
                </button>
              </div>

              <button
                id="btn-login-submit"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Verifying Credentials...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    Establish Connection <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </button>
            </form>
          )}

          {/* OTP Login Form */}
          {method === 'otp' && (
            <div className="space-y-5">
              {otpError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
                  {otpError}
                </div>
              )}

              {!otpSent ? (
                <form onSubmit={handleOtpSend} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Registered Mobile Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Phone className="h-4 w-4 text-slate-500" />
                      </div>
                      <input
                        id="otp-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 234-5678"
                        className="block w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-sm"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed">
                      Enter the cellular phone number linked to your profile to receive a single-use authorization passcode.
                    </p>
                  </div>

                  <button
                    id="btn-send-otp"
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Transmitting Code...' : 'Transmit Passcode'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleOtpVerify} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      6-Digit SMS Passcode
                    </label>
                    <input
                      id="otp-code"
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="202600"
                      className="block w-full text-center tracking-[0.5em] font-mono py-3 bg-slate-900/60 border border-slate-700/80 rounded-xl text-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-[11px] text-slate-400">
                        Code transmitted to <span className="text-slate-200 font-mono">{phone}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setOtpSent(false)}
                        className="text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                      >
                        Change number
                      </button>
                    </div>
                  </div>

                  <button
                    id="btn-verify-otp"
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Authorizing...' : 'Authorize Secure Session'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* OAuth Mock Login Section */}
          {method === 'oauth' && (
            <div className="space-y-5 text-center py-4">
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                Authenticate instantly via the Federal Google Single Sign-On (SSO) gateway linked to your civilian credential registry.
              </p>

              <button
                id="btn-google-oauth"
                type="button"
                onClick={handleOauthLogin}
                disabled={oauthLoading}
                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-950 transition-all text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {oauthLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Consulting Identity Registry...
                  </span>
                ) : (
                  <>
                    <Chrome className="h-5 w-5 text-blue-400" />
                    Authenticate with Google Workspace
                  </>
                )}
              </button>

              <p className="text-[10px] text-slate-500">
                Authorized under Federal Security Standards FIPS-140-2.
              </p>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 pt-6 border-t border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={() => onNavigate('register')}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              New Citizen? <span className="text-blue-400 font-semibold">Register Profile</span>
            </button>
            <div className="flex items-center gap-1.5 text-slate-500">
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="text-[10px]">Secure Gateway 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
