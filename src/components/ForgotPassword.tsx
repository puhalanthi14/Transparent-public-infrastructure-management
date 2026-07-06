/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getUsers, addSecurityLog } from '../utils/db';
import { Shield, Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';

interface ForgotPasswordProps {
  onNavigate: (page: 'login' | 'register' | 'forgot_password') => void;
}

export default function ForgotPassword({ onNavigate }: ForgotPasswordProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please specify your registered email address.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const users = getUsers();
      const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());

      if (!user) {
        // Obfuscate result for security, but log in our security auditor console
        setError('If this account exists, we have transmitted reset procedures.');
        addSecurityLog(email, 'Forgot password: Unregistered email search', 'SECURITY', 'WARNING');
        setLoading(false);
        return;
      }

      // Success sequence
      addSecurityLog(user.email, 'Security key reset requested', 'SECURITY', 'SUCCESS');
      setSuccess(true);
      setLoading(false);
    }, 1000);
  };

  return (
    <div id="forgot-password-container" className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl mb-4">
            <Shield className="h-9 w-9 text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Key Recovery
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Request an administrative credential overwrite
          </p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/60 rounded-3xl shadow-2xl p-8">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="inline-flex items-center justify-center p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400">
                <CheckCircle className="h-10 w-10" />
              </div>
              <h3 className="text-lg font-bold text-white">Reset Transmitted</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                A verification link and secure token have been transmitted to your registered address. Please consult your mail terminal.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-semibold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Return to Login
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Security Account Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@cleanstate.local"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
                  Enter your official email. If recognized under our state directory, we will dispatch a cryptography reset block.
                </p>
              </div>

              <button
                id="btn-forgot-submit"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {loading ? 'Transmitting Key Reset...' : 'Transmit Recovery Code'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" /> Return to Authorization Gateway
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
