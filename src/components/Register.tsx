/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getUsers, saveUsers, hashPassword, addSecurityLog, User, UserRole } from '../utils/db';
import { Shield, User as UserIcon, Mail, Phone, Lock, Building, ArrowLeft, CheckCircle } from 'lucide-react';

interface RegisterProps {
  onRegisterSuccess: (userId: string) => void;
  onNavigate: (page: 'login' | 'register' | 'forgot_password') => void;
}

export default function Register({ onRegisterSuccess, onNavigate }: RegisterProps) {
  const [role, setRole] = useState<UserRole>('citizen');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('None');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !phone) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const users = getUsers();
      const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());

      if (exists) {
        setError('This email address is already linked to an existing system profile.');
        setLoading(false);
        return;
      }

      // Profile Photo Letters
      const photoText = name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase() || 'US';

      // Create new user meeting ALL security and structural standards
      const newUser: User = {
        id: `user_${Math.floor(100000 + Math.random() * 900000)}`,
        email: email.trim().toLowerCase(),
        passwordHash: hashPassword(password),
        role,
        roleLabel: role === 'super_admin' ? 'Super Admin'
          : role === 'auditor' ? 'Auditor'
          : role === 'dept_admin' ? 'Department Admin'
          : role === 'dept_head' ? 'Department Head'
          : role === 'officer' ? 'Government Officer'
          : 'Citizen',
        name: name.trim(),
        department: role === 'citizen' ? 'None' : department,
        emailVerified: true,
        mobileVerified: true,
        activeStatus: true,
        accountLocked: false,
        profileCompleted: true,
        phone: phone.trim(),
        profilePhoto: photoText,
        notificationPreferences: { email: true, sms: true, push: true },
        securitySettings: {
          twoFactorEnabled: false,
          lastLogin: new Date().toISOString(),
          passwordChanged: new Date().toISOString(),
          loginAttempts: 0
        }
      };

      // Save
      users.push(newUser);
      saveUsers(users);

      // Audit Log
      addSecurityLog(newUser.email, `New user registration as ${newUser.roleLabel}`, 'AUTH', 'SUCCESS');

      setSuccess(true);
      setLoading(false);
      
      // Auto-log in after a short delay
      setTimeout(() => {
        onRegisterSuccess(newUser.id);
      }, 1500);

    }, 1000);
  };

  const departmentsList = [
    'Infrastructure & Public Works',
    'Sanitation & Waste Management',
    'Environmental Protection',
    'Finance & Treasury',
    'Public Health'
  ];

  return (
    <div id="register-container" className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="w-full max-w-lg space-y-8 z-10">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl mb-4">
            <Shield className="h-9 w-9 text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Registry Enrollment
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Enroll your credentials into the secure state database
          </p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/60 rounded-3xl shadow-2xl p-8">
          {success ? (
            <div className="text-center py-12 space-y-4">
              <div className="inline-flex items-center justify-center p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 mb-2">
                <CheckCircle className="h-12 w-12" />
              </div>
              <h3 className="text-xl font-bold text-white">Registry Updated</h3>
              <p className="text-sm text-slate-400 max-w-sm mx-auto">
                Your credentials have been securely stored. Automatically establishing authorization handshake...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium">
                  {error}
                </div>
              )}

              {/* Role Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  System Security Role
                </label>
                <select
                  id="register-role"
                  value={role}
                  onChange={(e) => {
                    const r = e.target.value as UserRole;
                    setRole(r);
                    if (r === 'citizen') setDepartment('None');
                    else if (department === 'None') setDepartment('Infrastructure & Public Works');
                  }}
                  className="block w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm cursor-pointer"
                >
                  <option value="citizen">Citizen (General Portal Access)</option>
                  <option value="officer">Government Officer (Field Ops & Tickets)</option>
                  <option value="dept_admin">Department Admin (Operations Coordinator)</option>
                  <option value="dept_head">Department Head (Strategic Sign-offs)</option>
                  <option value="auditor">Auditor (Compliance Ledger)</option>
                  <option value="super_admin">Super Admin (System Control)</option>
                </select>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Full Legal Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <UserIcon className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Johnathan Doe"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all text-sm"
                  />
                </div>
              </div>

              {/* Email & Phone side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      id="register-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@cleanstate.local"
                      className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      id="register-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Security Password Key */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Security Password Key
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    id="register-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
                  />
                </div>
              </div>

              {/* Department Selector (Conditional) */}
              {role !== 'citizen' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Assigned State Department
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Building className="h-4 w-4 text-slate-500" />
                    </div>
                    <select
                      id="register-department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm cursor-pointer"
                    >
                      {departmentsList.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <button
                id="btn-register-submit"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Submitting Registration Key...' : 'Register Secure Profile'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" /> Back to Authorization Gateway
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
