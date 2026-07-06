/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  getUsers,
  saveUsers,
  getComplaints,
  saveComplaints,
  getProjects,
  saveProjects,
  getSecurityLogs,
  addSecurityLog,
  getFinancialAudits,
  saveFinancialAudits,
  getDepartments,
  hashPassword,
  User,
  Complaint,
  Project,
  FinancialAudit,
  UserRole
} from '../utils/db';
import {
  Shield,
  Users,
  Activity,
  FileText,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  LogOut,
  DollarSign,
  BarChart3,
  Plus,
  Search,
  Calendar,
  MapPin,
  UserCheck,
  MessageSquare,
  ArrowRight,
  User as UserIcon,
  Settings,
  Bell,
  Lock,
  Compass,
  Sparkles,
  Send,
  Check,
  X,
  RefreshCw,
  ChevronRight,
  Building,
  Briefcase,
  Smartphone,
  Mail,
  Laptop,
  Trash2,
  Key,
  Globe,
  Link,
  AlertCircle
} from 'lucide-react';

interface DashboardProps {
  userId: string;
  onLogout: () => void;
}

export default function Dashboard({ userId, onLogout }: DashboardProps) {
  // State from LocalStorage database
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [securityLogs, setSecurityLogs] = useState<any[]>([]);
  const [financialAudits, setFinancialAudits] = useState<FinancialAudit[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState('overview');

  // Search/Filters states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  // Interactive Form States
  // Citizen Complaint submission
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintCat, setComplaintCat] = useState('Road Repair');
  const [complaintLoc, setComplaintLoc] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Department Admin project creation
  const [projName, setProjName] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projBudget, setProjBudget] = useState(100000);
  const [projEndDate, setProjEndDate] = useState('2026-12-31');
  const [projSuccess, setProjSuccess] = useState(false);

  // AI Assistant Chat States
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'ai'; text: string; timestamp: string }[]>([
    {
      sender: 'ai',
      text: 'Greetings. I am the CleanState Compliance and Municipal Counselor. How can I assist you with state regulations, complaints analysis, or project statuses today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // --- ENHANCED ACCOUNT SETTINGS STATES ---
  const [activeSessions, setActiveSessions] = useState<any[]>([]);
  const [loginHistory, setLoginHistory] = useState<any[]>([]);
  const [linkedAccounts, setLinkedAccounts] = useState<any[]>([]);
  const [privacySettings, setPrivacySettings] = useState<any>({
    profileVisibility: 'public',
    dataSharing: true,
    accountPrivacy: 'standard'
  });

  // Profile forms
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhotoStr, setProfilePhotoStr] = useState('');

  // Password forms
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');

  // Notifications
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSms, setNotifSms] = useState(true);
  const [notifPush, setNotifPush] = useState(true);

  // Status indicators
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [preferencesSuccess, setPreferencesSuccess] = useState(false);

  // Initialize and load user specific collections
  useEffect(() => {
    if (!currentUser) return;

    const sessionsKey = `cleanstate_active_sessions_${currentUser.id}`;
    let sessions = localStorage.getItem(sessionsKey);
    if (!sessions) {
      const initialSessions = [
        {
          id: 'sess-current',
          deviceName: 'Primary Client Terminal',
          browser: 'Chrome 126',
          os: 'Windows 11',
          ipAddress: '192.168.10.45',
          location: 'Sector 2, CleanState (Current Session)',
          loginTime: new Date().toISOString(),
          isCurrent: true
        },
        {
          id: 'sess-backup',
          deviceName: 'Mobile Portal (iOS Device)',
          browser: 'Safari Mobile 17',
          os: 'iOS 17.5',
          ipAddress: '172.56.21.99',
          location: 'Approx. Sector 5, CleanState',
          loginTime: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
          isCurrent: false
        }
      ];
      localStorage.setItem(sessionsKey, JSON.stringify(initialSessions));
      setActiveSessions(initialSessions);
    } else {
      setActiveSessions(JSON.parse(sessions));
    }

    const historyKey = `cleanstate_login_history_${currentUser.id}`;
    let history = localStorage.getItem(historyKey);
    if (!history) {
      const initialHistory = [
        {
          id: 'hist-1',
          timestamp: new Date().toISOString(),
          deviceName: 'Primary Client Terminal',
          browser: 'Chrome 126',
          os: 'Windows 11',
          ipAddress: '192.168.10.45',
          location: 'Sector 2, CleanState',
          status: 'SUCCESS'
        },
        {
          id: 'hist-2',
          timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
          deviceName: 'Primary Client Terminal',
          browser: 'Chrome 126',
          os: 'Windows 11',
          ipAddress: '192.168.10.45',
          location: 'Sector 2, CleanState',
          status: 'SUCCESS'
        },
        {
          id: 'hist-3',
          timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
          deviceName: 'Mobile Portal (iOS Device)',
          browser: 'Safari Mobile 17',
          os: 'iOS 17.5',
          ipAddress: '172.56.21.99',
          location: 'Approx. Sector 5, CleanState',
          status: 'SUCCESS'
        },
        {
          id: 'hist-4',
          timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          deviceName: 'Unknown Terminal',
          browser: 'Firefox 120',
          os: 'Linux x86_64',
          ipAddress: '203.0.113.111',
          location: 'Unknown (Blocked)',
          status: 'FAILED'
        }
      ];
      localStorage.setItem(historyKey, JSON.stringify(initialHistory));
      setLoginHistory(initialHistory);
    } else {
      setLoginHistory(JSON.parse(history));
    }

    const linkedKey = `cleanstate_linked_accounts_${currentUser.id}`;
    let linked = localStorage.getItem(linkedKey);
    if (!linked) {
      const initialLinked = [
        { provider: 'google', identifier: currentUser.email, linkedAt: new Date(Date.now() - 100 * 24 * 3600 * 1000).toISOString(), active: true },
        { provider: 'phone', identifier: currentUser.phone || 'Not Linked', linkedAt: currentUser.phone ? new Date(Date.now() - 100 * 24 * 3600 * 1000).toISOString() : '', active: !!currentUser.phone }
      ];
      localStorage.setItem(linkedKey, JSON.stringify(initialLinked));
      setLinkedAccounts(initialLinked);
    } else {
      setLinkedAccounts(JSON.parse(linked));
    }

    const privacyKey = `cleanstate_privacy_settings_${currentUser.id}`;
    let privacy = localStorage.getItem(privacyKey);
    if (!privacy) {
      const initialPrivacy = {
        profileVisibility: 'public',
        dataSharing: true,
        accountPrivacy: 'standard'
      };
      localStorage.setItem(privacyKey, JSON.stringify(initialPrivacy));
      setPrivacySettings(initialPrivacy);
    } else {
      setPrivacySettings(JSON.parse(privacy));
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (activeTab === 'settings' && currentUser) {
      setProfileName(currentUser.name);
      setProfilePhone(currentUser.phone);
      setProfileEmail(currentUser.email);
      setProfilePhotoStr(currentUser.profilePhoto);
      setNotifEmail(currentUser.notificationPreferences?.email ?? true);
      setNotifSms(currentUser.notificationPreferences?.sms ?? true);
      setNotifPush(currentUser.notificationPreferences?.push ?? true);
    }
  }, [activeTab, currentUser]);

  // Sync state with local database on mount & active logs
  const reloadDatabase = () => {
    const users = getUsers();
    const active = users.find((u) => u.id === userId);
    if (active) {
      setCurrentUser(active);
    }
    setAllUsers(users);
    setComplaints(getComplaints());
    setProjects(getProjects());
    setSecurityLogs(getSecurityLogs());
    setFinancialAudits(getFinancialAudits());
    setDepartments(getDepartments());
  };

  useEffect(() => {
    reloadDatabase();
  }, [userId]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <p className="animate-pulse">Loading secure session credentials...</p>
      </div>
    );
  }

  // --- ACTIONS ---

  // Handle Account Lock/Unlock (Super Admin)
  const handleToggleUserLock = (targetUserId: string) => {
    const updatedUsers = allUsers.map((u) => {
      if (u.id === targetUserId) {
        const nextState = !u.accountLocked;
        addSecurityLog(
          currentUser.email,
          `${nextState ? 'Locked' : 'Unlocked'} user account: ${u.email}`,
          'SECURITY',
          nextState ? 'WARNING' : 'SUCCESS'
        );
        return { ...u, accountLocked: nextState };
      }
      return u;
    });
    saveUsers(updatedUsers);
    reloadDatabase();
  };

  // Assign Complaint to Government Officer (Department Admin)
  const handleAssignComplaint = (complaintId: string, officerId: string) => {
    const targetOfficer = allUsers.find((u) => u.id === officerId);
    if (!targetOfficer) return;

    const updatedComplaints = complaints.map((c) => {
      if (c.id === complaintId) {
        const nextComments = [
          ...c.comments,
          {
            sender: currentUser.name,
            role: currentUser.roleLabel,
            text: `Assigned ticket to field officer ${targetOfficer.name}.`,
            timestamp: new Date().toISOString()
          }
        ];
        return {
          ...c,
          status: 'Assigned' as const,
          assignedOfficer: targetOfficer.name,
          assignedOfficerEmail: targetOfficer.email,
          comments: nextComments,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    saveComplaints(updatedComplaints);
    addSecurityLog(
      currentUser.email,
      `Assigned complaint ticket ${complaintId} to ${targetOfficer.email}`,
      'DATA',
      'SUCCESS'
    );
    reloadDatabase();
  };

  // Submit new complaint (Citizen)
  const handleCitizenComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTitle || !complaintDesc || !complaintLoc) return;

    const newComplaint: Complaint = {
      id: `COMP-2026-${Math.floor(100 + Math.random() * 900)}`,
      title: complaintTitle.trim(),
      description: complaintDesc.trim(),
      category: complaintCat,
      location: complaintLoc.trim(),
      status: 'Submitted',
      citizenName: currentUser.name,
      citizenEmail: currentUser.email,
      assignedOfficer: 'Unassigned',
      assignedOfficerEmail: '',
      department:
        complaintCat === 'Road Repair' ? 'Infrastructure & Public Works' :
        complaintCat === 'Sanitation' ? 'Sanitation & Waste Management' :
        complaintCat === 'Water Quality' ? 'Public Health' : 'Environmental Protection',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [
        {
          sender: currentUser.name,
          role: currentUser.roleLabel,
          text: `Complaint submitted under ${complaintCat} registry.`,
          timestamp: new Date().toISOString()
        }
      ]
    };

    const updated = [newComplaint, ...complaints];
    saveComplaints(updated);

    addSecurityLog(
      currentUser.email,
      `Submitted new complaint ticket: ${newComplaint.id}`,
      'DATA',
      'SUCCESS'
    );

    setComplaintTitle('');
    setComplaintDesc('');
    setComplaintLoc('');
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 3000);
    reloadDatabase();
  };

  // Create proposed public project (Department Admin)
  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName || !projDesc) return;

    const newProj: Project = {
      id: `PROJ-2026-${Math.floor(100 + Math.random() * 900)}`,
      name: projName.trim(),
      description: projDesc.trim(),
      department: currentUser.department,
      budget: projBudget,
      spent: 0,
      status: 'Proposed',
      startDate: new Date().toISOString().split('T')[0],
      endDate: projEndDate,
      manager: currentUser.name,
      milestones: [
        { id: 'M1', title: 'Department project scope approval', status: 'Pending', dueDate: projEndDate }
      ]
    };

    const updated = [...projects, newProj];
    saveProjects(updated);

    addSecurityLog(
      currentUser.email,
      `Created proposed department project: ${newProj.id} - ${newProj.name}`,
      'DATA',
      'SUCCESS'
    );

    setProjName('');
    setProjDesc('');
    setProjBudget(100000);
    setProjSuccess(true);
    setTimeout(() => setProjSuccess(false), 3000);
    reloadDatabase();
  };

  // Approve Project (Department Head)
  const handleApproveProject = (projId: string) => {
    const updatedProjects = projects.map((p) => {
      if (p.id === projId) {
        const updatedMilestones = p.milestones.map((m) =>
          m.id === 'M1' ? { ...m, status: 'Completed' as const } : m
        );
        return {
          ...p,
          status: 'Approved' as const,
          milestones: [
            ...updatedMilestones,
            { id: `M${p.milestones.length + 1}`, title: 'Groundwork execution authorization', status: 'Pending' as const, dueDate: p.endDate }
          ]
        };
      }
      return p;
    });

    saveProjects(updatedProjects);
    addSecurityLog(
      currentUser.email,
      `Administratively approved project layout: ${projId}`,
      'DATA',
      'SUCCESS'
    );
    reloadDatabase();
  };

  // Add Comment / Work Note (Government Officer or Admin or Citizen)
  const handleAddComment = (complaintId: string, text: string, changeStatusTo?: Complaint['status']) => {
    if (!text.trim()) return;

    const updatedComplaints = complaints.map((c) => {
      if (c.id === complaintId) {
        const nextComments = [
          ...c.comments,
          {
            sender: currentUser.name,
            role: currentUser.roleLabel,
            text: text.trim(),
            timestamp: new Date().toISOString()
          }
        ];

        return {
          ...c,
          status: changeStatusTo || c.status,
          comments: nextComments,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    saveComplaints(updatedComplaints);
    addSecurityLog(
      currentUser.email,
      `Added commentary/milestone note to complaint ${complaintId}`,
      'DATA',
      'SUCCESS'
    );
    reloadDatabase();
  };

  // Auditor Certified Compliance Score edit
  const handleUpdateAuditScore = (auditId: string, score: number, rating: any, notes: string) => {
    const updatedAudits = financialAudits.map((a) => {
      if (a.id === auditId) {
        return {
          ...a,
          complianceScore: score,
          auditRating: rating,
          auditorNotes: notes,
          lastAudited: new Date().toISOString().split('T')[0]
        };
      }
      return a;
    });
    saveFinancialAudits(updatedAudits);
    addSecurityLog(
      currentUser.email,
      `Certified compliance score update for ${auditId}`,
      'SECURITY',
      'SUCCESS'
    );
    reloadDatabase();
  };

  // --- ENHANCED SETTINGS HANDLERS ---
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!profileName.trim() || !profileEmail.trim()) {
      alert("Name and email are required.");
      return;
    }

    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          name: profileName.trim(),
          phone: profilePhone.trim(),
          email: profileEmail.trim(),
          profilePhoto: profilePhotoStr
        };
      }
      return u;
    });

    saveUsers(updatedUsers);
    addSecurityLog(currentUser.email, 'Updated profile and contact information', 'DATA', 'SUCCESS');
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
    reloadDatabase();
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setPwError('');
    setPwSuccess('');

    // 1. Verify the current password
    const hashedCurrent = hashPassword(currentPassword);
    if (hashedCurrent !== currentUser.passwordHash) {
      setPwError('Current password verification failed.');
      addSecurityLog(currentUser.email, 'Failed password change: Incorrect current password', 'SECURITY', 'FAILED');
      return;
    }

    // 2. Ensure new password meets password policy (min 8 chars, at least 1 letter and 1 digit)
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasDigit = /[0-9]/.test(newPassword);
    if (!hasLetter || !hasDigit) {
      setPwError('New password must contain both letters and digits for compliance.');
      return;
    }

    // 3. Ensure confirmation password matches
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    // 4. Update password
    const nextHash = hashPassword(newPassword);
    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          passwordHash: nextHash,
          securitySettings: {
            ...u.securitySettings,
            passwordChanged: new Date().toISOString()
          }
        };
      }
      return u;
    });

    saveUsers(updatedUsers);

    // 5. Invalidate other sessions (keep current session)
    const sessionsKey = `cleanstate_active_sessions_${currentUser.id}`;
    const currentSessionOnly = [
      {
        id: 'sess-current',
        deviceName: 'Primary Client Terminal',
        browser: 'Chrome 126',
        os: 'Windows 11',
        ipAddress: '192.168.10.45',
        location: 'Sector 2, CleanState (Current Session)',
        loginTime: new Date().toISOString(),
        isCurrent: true
      }
    ];
    localStorage.setItem(sessionsKey, JSON.stringify(currentSessionOnly));
    setActiveSessions(currentSessionOnly);

    // 6. Record the event in the audit log
    addSecurityLog(currentUser.email, 'Password successfully updated. Other active sessions revoked.', 'SECURITY', 'SUCCESS');

    setPwSuccess('Password changed successfully! Other device sessions have been invalidated.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    reloadDatabase();
  };

  const handleRevokeSession = (sessionId: string) => {
    if (!currentUser) return;
    const sessionsKey = `cleanstate_active_sessions_${currentUser.id}`;
    const currentSessions = activeSessions.filter((s) => s.id !== sessionId);
    localStorage.setItem(sessionsKey, JSON.stringify(currentSessions));
    setActiveSessions(currentSessions);

    // Record the event in the audit log
    addSecurityLog(currentUser.email, `Revoked active login session ID: ${sessionId}`, 'SECURITY', 'SUCCESS');

    // If they revoked the current session, we log them out!
    const revokedCurrent = activeSessions.find((s) => s.id === sessionId && s.isCurrent);
    if (revokedCurrent) {
      onLogout();
    }
  };

  const handleRevokeAllOtherSessions = () => {
    if (!currentUser) return;
    const sessionsKey = `cleanstate_active_sessions_${currentUser.id}`;
    const currentOnly = activeSessions.filter((s) => s.isCurrent);
    localStorage.setItem(sessionsKey, JSON.stringify(currentOnly));
    setActiveSessions(currentOnly);

    // Record the event in the audit log
    addSecurityLog(currentUser.email, 'Revoked all other active login sessions', 'SECURITY', 'SUCCESS');
  };

  const handleToggleLinkedAccount = (provider: 'google' | 'phone') => {
    if (!currentUser) return;
    const linkedKey = `cleanstate_linked_accounts_${currentUser.id}`;
    const updated = linkedAccounts.map((la) => {
      if (la.provider === provider) {
        const nextActive = !la.active;
        addSecurityLog(
          currentUser.email,
          `${nextActive ? 'Linked' : 'Unlinked'} ${provider === 'google' ? 'Google OAuth' : 'Phone Number'} provider`,
          'SECURITY',
          'SUCCESS'
        );
        return {
          ...la,
          active: nextActive,
          identifier: nextActive ? (provider === 'google' ? currentUser.email : currentUser.phone || '+1 (555) 234-5678') : 'Not Linked',
          linkedAt: nextActive ? new Date().toISOString() : ''
        };
      }
      return la;
    });
    localStorage.setItem(linkedKey, JSON.stringify(updated));
    setLinkedAccounts(updated);
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    // Update notification preferences
    const updatedUsers = allUsers.map((u) => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          notificationPreferences: {
            email: notifEmail,
            sms: notifSms,
            push: notifPush
          }
        };
      }
      return u;
    });
    saveUsers(updatedUsers);

    // Update privacy preferences
    const privacyKey = `cleanstate_privacy_settings_${currentUser.id}`;
    localStorage.setItem(privacyKey, JSON.stringify(privacySettings));

    // Audit Log
    addSecurityLog(currentUser.email, 'Updated notification and privacy preferences', 'SECURITY', 'SUCCESS');

    setPreferencesSuccess(true);
    setTimeout(() => setPreferencesSuccess(false), 3000);
    reloadDatabase();
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(4);
        const lng = position.coords.longitude.toFixed(4);
        const locationStr = `Lat: ${lat}, Lng: ${lng} (User Verified Location)`;

        if (currentUser) {
          const sessionsKey = `cleanstate_active_sessions_${currentUser.id}`;
          const updated = activeSessions.map((s) => {
            if (s.isCurrent) {
              return { ...s, location: locationStr };
            }
            return s;
          });
          localStorage.setItem(sessionsKey, JSON.stringify(updated));
          setActiveSessions(updated);
          addSecurityLog(currentUser.email, 'Granted location coordinates access for session audit trail', 'SECURITY', 'SUCCESS');
        }
      },
      (error) => {
        console.error('Error fetching location:', error);
        alert('Permission denied or failed to retrieve GPS coordinates.');
      }
    );
  };

  // --- GEMINI MOCK/REAL AI ASSISTANT HANDLER ---
  const handleSendMessage = () => {
    if (!chatInput.trim()) return;

    const userMsg = {
      sender: 'user' as const,
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setAiLoading(true);

    setTimeout(() => {
      let aiText = '';
      const textLower = userMsg.text.toLowerCase();

      // Smart responsive logic mapping local state and context to the AI helper
      if (textLower.includes('complaint') || textLower.includes('ticket')) {
        const counts = complaints.reduce((acc, c) => {
          acc[c.status] = (acc[c.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        aiText = `Based on current CleanState metrics, there are exactly ${complaints.length} complaints on the ledger. Status dispersion: ${counts['Submitted'] || 0} Submitted, ${counts['Assigned'] || 0} Assigned, ${counts['In Progress'] || 0} In Progress, and ${counts['Resolved'] || 0} Resolved. Let me know if you would like audit summaries or resolution protocols for specific tickets.`;
      } else if (textLower.includes('budget') || textLower.includes('spent') || textLower.includes('financial')) {
        const totalBudget = financialAudits.reduce((acc, a) => acc + a.allocatedBudget, 0);
        const totalSpent = financialAudits.reduce((acc, a) => acc + a.actualSpent, 0);
        const avgCompliance = (financialAudits.reduce((acc, a) => acc + a.complianceScore, 0) / financialAudits.length).toFixed(1);

        aiText = `Financial audit registry summary: Total state budget allocation is $${totalBudget.toLocaleString()} with real-time expenditure tracking at $${totalSpent.toLocaleString()} (${((totalSpent / totalBudget) * 100).toFixed(1)}% utilized). State compliance index currently sits at a premium of ${avgCompliance}%. The environmental protection division is our highest rating at A+.`;
      } else if (textLower.includes('project') || textLower.includes('works')) {
        const activeProj = projects.filter(p => p.status === 'In Progress').length;
        aiText = `Currently tracking ${projects.length} civic infrastructure projects. ${activeProj} are in active progress. The 'Metropolitan Clean Water Initiative' ($4.5M budget) is currently at Milestone 2, utilizing advanced bio-reactors, and is on schedule for late 2026 completion.`;
      } else if (textLower.includes('rule') || textLower.includes('reg') || textLower.includes('policy')) {
        aiText = `Under cleanstate governance codes Section 2026-F, all infrastructure and road damage tickets filed by verified citizens must be field-inspected within 48 hours and cold-mix patched within 5 days of assignment. High-priority environmental chemical runoffs trigger immediate hazmat audit escalation.`;
      } else if (textLower.includes('role') || textLower.includes('account')) {
        aiText = `You are authenticated under the active credentials of: "${currentUser.name}" (Role: ${currentUser.roleLabel}). Your access token is verified with two-factor capabilities ready. You have security scope over the '${currentUser.department}' division of our municipal workspace.`;
      } else {
        aiText = `I have received your municipal inquiry regarding State Governance. CleanState coordinates structural feedback, audit compliance scoring, and project scheduling transparently. Please specify if you require details on public works budgets, complaint ticket statuses, or administrative security audits.`;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai' as const,
          text: aiText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setAiLoading(false);
    }, 1200);
  };

  // --- STATS DERIVATIVES ---
  const activeComplaintsCount = complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected').length;
  const resolvedComplaintsCount = complaints.filter(c => c.status === 'Resolved').length;
  const totalBudgetAllocation = financialAudits.reduce((acc, a) => acc + a.allocatedBudget, 0);
  const totalBudgetSpent = financialAudits.reduce((acc, a) => acc + a.actualSpent, 0);

  // Filter complaints based on search/category
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.citizenName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="dashboard-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR NAVIGATION - DESKTOP */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-3 bg-slate-900/60">
            <Shield className="h-6 w-6 text-blue-400" />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white leading-tight">CleanState</h1>
              <span className="text-[10px] text-slate-500 font-medium font-mono uppercase tracking-wider">Gov Network</span>
            </div>
          </div>

          {/* User Auth Badge Section */}
          <div className="p-4 mx-4 my-4 rounded-2xl bg-slate-800/50 border border-slate-700/40">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400 text-sm">
                {currentUser.profilePhoto}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
                <span className="inline-block mt-0.5 px-2 py-0.5 text-[9px] font-extrabold text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-full">
                  {currentUser.roleLabel}
                </span>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-slate-500 truncate font-mono">{currentUser.email}</p>
          </div>

          {/* Sidebar Tabs */}
          <nav className="px-4 space-y-1">
            <button
              id="side-tab-overview"
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <Compass className="h-4 w-4" />
              Portal Overview
            </button>

            {/* Super Admin Tabs */}
            {currentUser.role === 'super_admin' && (
              <>
                <button
                  id="side-tab-security"
                  onClick={() => setActiveTab('security')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'security'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <Lock className="h-4 w-4" />
                  Security Terminal
                </button>
                <button
                  id="side-tab-departments"
                  onClick={() => setActiveTab('departments')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'departments'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <Building className="h-4 w-4" />
                  Divisions Manager
                </button>
              </>
            )}

            {/* Auditor Tabs */}
            {currentUser.role === 'auditor' && (
              <button
                id="side-tab-auditing"
                onClick={() => setActiveTab('auditing')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'auditing'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                Compliance & Audits
              </button>
            )}

            {/* Department Admin Tabs */}
            {currentUser.role === 'dept_admin' && (
              <>
                <button
                  id="side-tab-operations"
                  onClick={() => setActiveTab('operations')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'operations'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <Activity className="h-4 w-4" />
                  Operations Center
                </button>
                <button
                  id="side-tab-projplan"
                  onClick={() => setActiveTab('projplan')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'projplan'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  Project Planner
                </button>
              </>
            )}

            {/* Department Head Tabs */}
            {currentUser.role === 'dept_head' && (
              <button
                id="side-tab-approvals"
                onClick={() => setActiveTab('approvals')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'approvals'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <UserCheck className="h-4 w-4" />
                Sign-off Board
              </button>
            )}

            {/* Government Officer Tabs */}
            {currentUser.role === 'officer' && (
              <button
                id="side-tab-tasks"
                onClick={() => setActiveTab('tasks')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'tasks'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <FileText className="h-4 w-4" />
                Task Queue
              </button>
            )}

            {/* Citizen Tabs */}
            {currentUser.role === 'citizen' && (
              <>
                <button
                  id="side-tab-citizen-hub"
                  onClick={() => setActiveTab('citizen-hub')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'citizen-hub'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  File a Complaint
                </button>
                <button
                  id="side-tab-trust-board"
                  onClick={() => setActiveTab('trust-board')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'trust-board'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <Briefcase className="h-4 w-4" />
                  Public Trust Board
                </button>
              </>
            )}

            {/* Universal AI Module Tab */}
            <button
              id="side-tab-ai"
              onClick={() => setActiveTab('ai')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ai'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
              AI Counselor
            </button>

            {/* Settings Tab */}
            <button
              id="side-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <Settings className="h-4 w-4" />
              System Settings
            </button>
          </nav>
        </div>

        {/* Logout button at bottom of sidebar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <button
            id="btn-logout"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Terminate Session
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE AREA */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* UPPER STATUS BAR HEADER */}
        <header className="h-16 border-b border-slate-800 px-8 flex items-center justify-between shrink-0 bg-slate-900/40 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 font-mono">WORKSPACE //</span>
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {activeTab.replace('-', ' ')}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Division Badge */}
            {currentUser.role !== 'citizen' && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800/80 border border-slate-700/60 font-sans">
                <Building className="h-3.5 w-3.5 text-blue-400" />
                {currentUser.department}
              </span>
            )}

            {/* Time Stamp Badge */}
            <span className="hidden lg:inline-block text-[11px] text-slate-500 font-mono bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800">
              System UTC: 2026-07-05
            </span>
          </div>
        </header>

        {/* WORKSPACE DYNAMIC VIEWS */}
        <div className="p-8 space-y-8 flex-1">

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Alert notification if citizen has an update */}
              <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-blue-400 shrink-0" />
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <span className="font-bold text-white">System Advisory:</span> This workspace has been synchronized under state mandate. Welcome to the Unified State Governance Portal.
                  </p>
                </div>
                <span className="text-[10px] text-blue-400 font-mono bg-blue-500/15 px-2 py-0.5 rounded-full font-bold uppercase shrink-0">Secured</span>
              </div>

              {/* Metric Grid Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <MessageSquare className="h-16 w-16 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Active Complaints</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-white">{activeComplaintsCount}</span>
                    <span className="text-xs font-medium text-amber-400">Resolution Pending</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <CheckCircle2 className="h-16 w-16 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Resolved Cases</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-white">{resolvedComplaintsCount}</span>
                    <span className="text-xs font-medium text-emerald-400">+{resolvedComplaintsCount} total</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <DollarSign className="h-16 w-16 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Allocated State Budget</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-white">${(totalBudgetAllocation / 1000000).toFixed(1)}M</span>
                    <span className="text-xs font-medium text-blue-400">Total authorized</span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Activity className="h-16 w-16 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">System Health rating</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-white">96.8%</span>
                    <span className="text-xs font-medium text-emerald-400">A+ Secure</span>
                  </div>
                </div>
              </div>

              {/* Two Column Layout: Main Activities & Info Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Complaints list */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex justify-between items-center bg-slate-900/40 p-4 rounded-2xl border border-slate-800/60">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-blue-400" />
                      Complaints Status Matrix
                    </h3>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Search tickets..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs placeholder-slate-600 text-slate-200 focus:outline-none"
                      />
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="px-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[10px] font-semibold text-slate-300"
                      >
                        <option value="All">All Categories</option>
                        <option value="Road Repair">Road Repair</option>
                        <option value="Sanitation">Sanitation</option>
                        <option value="Water Quality">Water Quality</option>
                        <option value="Environmental Protection">Environmental Protection</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {filteredComplaints.length === 0 ? (
                      <div className="text-center py-12 bg-slate-900/20 border border-dashed border-slate-800 rounded-3xl">
                        <p className="text-xs text-slate-500">No matching complaint records located on this sector.</p>
                      </div>
                    ) : (
                      filteredComplaints.map((c) => (
                        <div key={c.id} className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 hover:border-slate-700 transition-all space-y-4">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                                  {c.id}
                                </span>
                                <span className="text-xs font-semibold text-slate-400 font-mono">
                                  {c.category}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-white mt-1.5">{c.title}</h4>
                            </div>
                            <span className={`px-2.5 py-0.5 text-[9px] font-extrabold rounded-full border uppercase tracking-wider ${
                              c.status === 'Resolved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                              c.status === 'In Progress' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                              c.status === 'Assigned' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                              'bg-slate-800 border-slate-700 text-slate-400'
                            }`}>
                              {c.status}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 leading-relaxed">{c.description}</p>

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/50 text-[11px] text-slate-500 font-mono">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="h-3 w-3 text-slate-600" /> {c.location}
                            </span>
                            <span>Filed by: {c.citizenName}</span>
                            <span>Assigned: {c.assignedOfficer}</span>
                          </div>

                          {/* Latest update / comment if exists */}
                          {c.comments.length > 0 && (
                            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                              <div className="flex justify-between text-[10px] font-bold">
                                <span className="text-blue-400">{c.comments[c.comments.length - 1].sender} ({c.comments[c.comments.length - 1].role})</span>
                                <span className="text-slate-600">{new Date(c.comments[c.comments.length - 1].timestamp).toLocaleDateString()}</span>
                              </div>
                              <p className="text-xs text-slate-400 italic">"{c.comments[c.comments.length - 1].text}"</p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Right Column: Public Projects info */}
                <div className="space-y-6">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-emerald-400" />
                      Active Civic Infrastructure
                    </h3>
                    <div className="space-y-4">
                      {projects.map((p) => (
                        <div key={p.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                              {p.id}
                            </span>
                            <span className={`text-[10px] font-bold uppercase ${
                              p.status === 'Completed' ? 'text-emerald-400' :
                              p.status === 'In Progress' ? 'text-blue-400' :
                              'text-amber-400'
                            }`}>
                              {p.status}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white">{p.name}</h4>
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{p.description}</p>
                          </div>
                          
                          {/* Visual Budget Progress */}
                          <div className="space-y-1 pt-1">
                            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                              <span>Budget: ${(p.budget / 1000).toFixed(0)}k</span>
                              <span>Spent: ${((p.spent / p.budget) * 100).toFixed(0)}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-emerald-500 to-blue-500"
                                style={{ width: `${(p.spent / p.budget) * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rating Card */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl text-center space-y-3">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">State Audit Status</span>
                    <div className="inline-flex h-20 w-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 items-center justify-center text-4xl font-extrabold text-emerald-400">
                      A+
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Federal compliance inspectors certified CleanState as <span className="font-bold text-white">"Exemplary Class 1"</span> for budget transparent governance on June 28, 2026.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SECURITY TERMINAL (Super Admin Only) */}
          {activeTab === 'security' && currentUser.role === 'super_admin' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 p-6 rounded-3xl border border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white">System Directory & Locks</h3>
                  <p className="text-xs text-slate-400 mt-1">Administratively manage user authorization, locks, and security levels.</p>
                </div>
                <span className="text-xs font-semibold text-slate-500 font-mono">Total Registry Accounts: {allUsers.length}</span>
              </div>

              {/* Users Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {allUsers.map((u) => (
                  <div key={u.id} className="bg-slate-900 border border-slate-800/80 rounded-3xl p-6 space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center font-bold text-slate-300">
                          {u.profilePhoto}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white truncate max-w-[150px]">{u.name}</h4>
                          <span className="inline-block px-2 py-0.5 text-[9px] font-bold text-slate-400 bg-slate-800 border border-slate-700 rounded-full">
                            {u.roleLabel}
                          </span>
                        </div>
                      </div>

                      {/* Locked Toggle Switch */}
                      <button
                        onClick={() => handleToggleUserLock(u.id)}
                        disabled={u.id === currentUser.id} // Cannot lock yourself
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          u.accountLocked
                            ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        } disabled:opacity-30 disabled:cursor-not-allowed`}
                      >
                        {u.accountLocked ? 'Locked' : 'Active Status'}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-800/50">
                      <div className="flex justify-between">
                        <span>Email:</span>
                        <span className="text-slate-300 truncate max-w-[180px]">{u.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Department:</span>
                        <span className="text-slate-300">{u.department}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Mobile Verification:</span>
                        <span className="text-emerald-400 font-bold">Verified</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Security Password:</span>
                        <span className="text-slate-300">SHA-256 Secured</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Security Logs Audit Trail */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Lock className="h-4 w-4 text-red-400" />
                    State Infrastructure Security Audits
                  </h4>
                  <button
                    onClick={() => reloadDatabase()}
                    className="p-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-400 transition-all"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-400">
                    <thead className="bg-slate-950/60 uppercase font-mono text-[10px] text-slate-500 tracking-wider">
                      <tr>
                        <th className="p-3 rounded-l-xl">Log ID</th>
                        <th className="p-3">Actor Email</th>
                        <th className="p-3">Security Action</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Terminal IP</th>
                        <th className="p-3 rounded-r-xl">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {securityLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/20">
                          <td className="p-3 font-mono font-bold text-slate-400">{log.id}</td>
                          <td className="p-3 font-medium text-slate-200">{log.actor}</td>
                          <td className="p-3 text-slate-300">{log.action}</td>
                          <td className="p-3">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                              log.category === 'AUTH' ? 'bg-blue-500/10 text-blue-400' :
                              log.category === 'SECURITY' ? 'bg-amber-500/10 text-amber-400' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {log.category}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-[11px] text-slate-500">{log.ipAddress}</td>
                          <td className="p-3">
                            <span className={`inline-flex items-center gap-1 font-bold ${
                              log.status === 'SUCCESS' ? 'text-emerald-400' : 'text-red-400'
                            }`}>
                              ● {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DIVISIONS MANAGER (Super Admin Only) */}
          {activeTab === 'departments' && currentUser.role === 'super_admin' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-base font-bold text-white">Municipal Divisions Registry</h3>
                <p className="text-xs text-slate-400 mt-1">Standard sectors of governance currently registered on CleanState database.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                  {departments.map((d) => (
                    <div key={d} className="p-4 bg-slate-950 border border-slate-800/80 rounded-2xl flex items-center gap-3">
                      <Building className="h-5 w-5 text-blue-400" />
                      <span className="text-xs font-semibold text-white">{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: COMPLIANCE & AUDITS (Auditor Only) */}
          {activeTab === 'auditing' && currentUser.role === 'auditor' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-base font-bold text-white mb-4">Financial Budget Ledger Compliance Auditing</h3>
                <p className="text-xs text-slate-400 mb-6">Auditors have administrative rights to certify and update department ratings and scores.</p>

                <div className="space-y-6">
                  {financialAudits.map((a) => (
                    <div key={a.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold font-mono text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded">
                              {a.id}
                            </span>
                            <h4 className="text-sm font-bold text-white">{a.department}</h4>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 font-mono">Last Audited: {a.lastAudited}</p>
                        </div>

                        {/* Rating block */}
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-xs text-slate-500 block">Compliance Index</span>
                            <span className="text-sm font-bold text-white">{a.complianceScore}%</span>
                          </div>
                          <div className="h-12 w-12 rounded-full bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-lg font-bold text-blue-400">
                            {a.auditRating}
                          </div>
                        </div>
                      </div>

                      {/* Budget values */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">Allocated State Budget</span>
                          <span className="text-xs font-bold text-white">${a.allocatedBudget.toLocaleString()}</span>
                        </div>
                        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">Actual Capital Outflow</span>
                          <span className="text-xs font-bold text-white">${a.actualSpent.toLocaleString()}</span>
                        </div>
                        <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">Reserve Variance</span>
                          <span className={`text-xs font-bold ${a.allocatedBudget - a.actualSpent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            ${(a.allocatedBudget - a.actualSpent).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Auditor notes */}
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Official Audit Certification Notes</span>
                        <p className="text-xs text-slate-300 italic">"{a.auditorNotes}"</p>
                      </div>

                      {/* Interactive Audit Action */}
                      <div className="pt-4 border-t border-slate-800/60 flex items-center gap-2">
                        <button
                          onClick={() => {
                            const note = prompt("Enter updated auditor notes for this department:", a.auditorNotes);
                            const scoreStr = prompt("Enter updated Compliance Score (0-100):", String(a.complianceScore));
                            if (note !== null && scoreStr !== null) {
                              const score = parseFloat(scoreStr) || 100;
                              const rating = score >= 95 ? 'A+' : score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : 'F';
                              handleUpdateAuditScore(a.id, score, rating, note);
                            }
                          }}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer"
                        >
                          Recertify Compliance Metrics
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: OPERATIONS CENTER (Department Admin Only) */}
          {activeTab === 'operations' && currentUser.role === 'dept_admin' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <div>
                  <h3 className="text-base font-bold text-white">Operations Center</h3>
                  <p className="text-xs text-slate-400 mt-1">Assign active citizen complaint tickets of the <b>{currentUser.department}</b> department to fields officers.</p>
                </div>

                <div className="space-y-6 mt-6">
                  {complaints
                    .filter((c) => c.department === currentUser.department)
                    .map((c) => (
                      <div key={c.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded font-bold">
                              {c.id}
                            </span>
                            <h4 className="text-sm font-bold text-white mt-1.5">{c.title}</h4>
                          </div>
                          <span className="px-2 py-0.5 text-[9px] font-bold text-slate-400 border border-slate-800 bg-slate-900 uppercase">
                            {c.status}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300">{c.description}</p>

                        <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
                          <span className="text-slate-500 font-mono">Current assignee: <b className="text-slate-300">{c.assignedOfficer}</b></span>
                        </div>

                        {/* Assign form block */}
                        {c.status === 'Submitted' && (
                          <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="text-xs text-slate-400">
                              Route this complaint ticket to an active officer:
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                              <select
                                id={`assign-select-${c.id}`}
                                className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                              >
                                {allUsers
                                  .filter((u) => u.role === 'officer' && u.department === currentUser.department)
                                  .map((u) => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                  ))}
                              </select>
                              <button
                                onClick={() => {
                                  const selectEl = document.getElementById(`assign-select-${c.id}`) as HTMLSelectElement;
                                  if (selectEl) {
                                    handleAssignComplaint(c.id, selectEl.value);
                                  }
                                }}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                              >
                                Dispatch Officer
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PROJECT PLANNER (Department Admin Only) */}
          {activeTab === 'projplan' && currentUser.role === 'dept_admin' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-base font-bold text-white mb-2">Propose New Civic Infrastructure Project</h3>
                <p className="text-xs text-slate-400 mb-6">Proposals are routed dynamically to Secretary Diana Prince (Department Head) for formal budget approvals.</p>

                {projSuccess && (
                  <div className="p-4 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-semibold">
                    Proposed project submitted successfully to the departmental head board.
                  </div>
                )}

                <form onSubmit={handleCreateProjectSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                    <input
                      type="text"
                      required
                      value={projName}
                      onChange={(e) => setProjName(e.target.value)}
                      placeholder="e.g., Sector 3 Storm Drainage Extension"
                      className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Purpose & Specifications</label>
                    <textarea
                      required
                      rows={3}
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      placeholder="Provide comprehensive layout description, expected community impact and physical specifications."
                      className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Requested Budget ($ USD)</label>
                      <input
                        type="number"
                        required
                        value={projBudget}
                        onChange={(e) => setProjBudget(Number(e.target.value))}
                        className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Expected Completion Date</label>
                      <input
                        type="date"
                        required
                        value={projEndDate}
                        onChange={(e) => setProjEndDate(e.target.value)}
                        className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    id="btn-propose-project"
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                  >
                    Submit Proposal To Department Head
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 7: SIGN-OFF BOARD (Department Head Only) */}
          {activeTab === 'approvals' && currentUser.role === 'dept_head' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-base font-bold text-white mb-2">Strategic Project Sign-off Board</h3>
                <p className="text-xs text-slate-400 mb-6">Review proposed infrastructure projects and authorize funding disbursement.</p>

                <div className="space-y-6">
                  {projects
                    .filter((p) => p.department === currentUser.department && p.status === 'Proposed')
                    .map((p) => (
                      <div key={p.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                              {p.id}
                            </span>
                            <h4 className="text-sm font-bold text-white mt-1.5">{p.name}</h4>
                          </div>
                          <span className="text-xs font-semibold text-amber-400 font-mono">
                            Pending Approval
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>

                        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                          <div>
                            <span className="text-slate-500 block">Proposed Budget:</span>
                            <span className="text-white font-bold">${p.budget.toLocaleString()} USD</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Manager / Proposer:</span>
                            <span className="text-white">{p.manager}</span>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-850 flex items-center gap-3">
                          <button
                            onClick={() => handleApproveProject(p.id)}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                          >
                            Authorize Budget & Approve
                          </button>
                          <button
                            onClick={() => {
                              // Suspended / rejected
                              const updated = projects.map((proj) =>
                                proj.id === p.id ? { ...proj, status: 'Suspended' as const } : proj
                              );
                              saveProjects(updated);
                              addSecurityLog(currentUser.email, `Declined project proposal ${p.id}`, 'DATA', 'WARNING');
                              reloadDatabase();
                            }}
                            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                          >
                            Decline Proposal
                          </button>
                        </div>
                      </div>
                    ))}

                  {projects.filter((p) => p.department === currentUser.department && p.status === 'Proposed').length === 0 && (
                    <div className="text-center py-12 bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl">
                      <p className="text-xs text-slate-500">No project approval briefs currently in queue.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: TASK QUEUE (Government Officer Only) */}
          {activeTab === 'tasks' && currentUser.role === 'officer' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-base font-bold text-white mb-2">Officer Active Task Queue</h3>
                <p className="text-xs text-slate-400 mb-6">Manage complaints assigned to your field badge. Update status codes and log work notes.</p>

                <div className="space-y-6">
                  {complaints
                    .filter((c) => c.assignedOfficerEmail === currentUser.email)
                    .map((c) => (
                      <div key={c.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                              {c.id}
                            </span>
                            <h4 className="text-sm font-bold text-white mt-1.5">{c.title}</h4>
                          </div>
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                            c.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            c.status === 'In Progress' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {c.status}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{c.description}</p>

                        <div className="text-xs font-mono text-slate-500 space-y-1">
                          <div>Location: <span className="text-slate-300">{c.location}</span></div>
                          <div>Citizen: <span className="text-slate-300">{c.citizenName}</span></div>
                        </div>

                        {/* Thread of comments */}
                        <div className="space-y-2.5 pt-2">
                          <span className="text-[10px] text-slate-500 uppercase font-bold block">Case Comments History</span>
                          <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                            {c.comments.map((comment, i) => (
                              <div key={i} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                                <div className="flex justify-between text-[10px] font-bold">
                                  <span className="text-blue-400">{comment.sender} ({comment.role})</span>
                                  <span className="text-slate-600">{new Date(comment.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <p className="text-xs text-slate-300 italic">"{comment.text}"</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Interactive Officer Actions */}
                        {c.status !== 'Resolved' && (
                          <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row gap-4 items-center justify-between">
                            <input
                              id={`officer-input-${c.id}`}
                              type="text"
                              placeholder="Type resolution notes or site log entry..."
                              className="px-4 py-2 w-full sm:flex-1 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                            />
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => {
                                  const input = document.getElementById(`officer-input-${c.id}`) as HTMLInputElement;
                                  if (input && input.value.trim()) {
                                    handleAddComment(c.id, input.value, 'In Progress');
                                    input.value = '';
                                  }
                                }}
                                className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                              >
                                Log Work Detail
                              </button>
                              <button
                                onClick={() => {
                                  const input = document.getElementById(`officer-input-${c.id}`) as HTMLInputElement;
                                  const note = input ? input.value.trim() : '';
                                  handleAddComment(c.id, note || 'Field investigation complete. Issue fully resolved.', 'Resolved');
                                  if (input) input.value = '';
                                }}
                                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                              >
                                Certify Resolved
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                  {complaints.filter((c) => c.assignedOfficerEmail === currentUser.email).length === 0 && (
                    <div className="text-center py-12 bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl">
                      <p className="text-xs text-slate-500">You are not currently assigned to any pending tasks.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: CITIZEN HUB (Citizen Only) */}
          {activeTab === 'citizen-hub' && currentUser.role === 'citizen' && (
            <div className="space-y-8">
              {/* Form to submit complaint */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <h3 className="text-base font-bold text-white mb-2">Submit Official State Redress Complaint</h3>
                <p className="text-xs text-slate-400 mb-6">File a formal petition regarding roads, sanitation, or environmental concerns. Tickets are legally routed to proper departments.</p>

                {formSuccess && (
                  <div className="p-4 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-semibold">
                    Complaint filed successfully into the central routing registry.
                  </div>
                )}

                <form onSubmit={handleCitizenComplaintSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Summary Title</label>
                    <input
                      type="text"
                      required
                      value={complaintTitle}
                      onChange={(e) => setComplaintTitle(e.target.value)}
                      placeholder="e.g., Damaged sewage pipe leaking on Maple Street"
                      className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Concern Category</label>
                      <select
                        value={complaintCat}
                        onChange={(e) => setComplaintCat(e.target.value)}
                        className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs cursor-pointer"
                      >
                        <option value="Road Repair">Road Repair (Potholes, signals)</option>
                        <option value="Sanitation">Sanitation (Garbage collection)</option>
                        <option value="Water Quality">Water Quality (Odor, leaks)</option>
                        <option value="Environmental Protection">Environmental (Emission, runoff)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Geographic Location</label>
                      <input
                        type="text"
                        required
                        value={complaintLoc}
                        onChange={(e) => setComplaintLoc(e.target.value)}
                        placeholder="e.g., 405 Maple St, Sector 2"
                        className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detailed Narrative Description</label>
                    <textarea
                      required
                      rows={3}
                      value={complaintDesc}
                      onChange={(e) => setComplaintDesc(e.target.value)}
                      placeholder="Please details what you saw, duration, severity, and any hazards."
                      className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                    />
                  </div>

                  <button
                    id="btn-submit-complaint"
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                  >
                    Submit Secure Complaint File
                  </button>
                </form>
              </div>

              {/* List of my filed complaints */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <h3 className="text-base font-bold text-white mb-4">My Filed Complaint History</h3>
                <div className="space-y-4">
                  {complaints
                    .filter((c) => c.citizenEmail === currentUser.email)
                    .map((c) => (
                      <div key={c.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono text-blue-400 font-bold">{c.id} ({c.category})</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                            c.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
                          }`}>
                            {c.status}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white">{c.title}</h4>
                        <p className="text-xs text-slate-400">{c.description}</p>
                        
                        <div className="text-[10px] font-mono text-slate-500 flex justify-between items-center pt-2 border-t border-slate-900">
                          <span>Updated: {new Date(c.updatedAt).toLocaleDateString()}</span>
                          <span>Officer: {c.assignedOfficer}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: PUBLIC TRUST BOARD (Citizen Only) */}
          {activeTab === 'trust-board' && currentUser.role === 'citizen' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <h3 className="text-base font-bold text-white mb-2">Public Infrastructure Trust Board</h3>
                <p className="text-xs text-slate-400 mb-6">Transparency registry of all proposed and ongoing public works investments authorized under state audit.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((p) => (
                    <div key={p.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded font-bold">
                          {p.id}
                        </span>
                        <span className="text-xs font-bold text-slate-400 uppercase font-mono">
                          {p.status}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-white">{p.name}</h4>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{p.description}</p>
                      </div>

                      <div className="pt-2 flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-500">Allocated Budget:</span>
                        <span className="text-white font-bold">${p.budget.toLocaleString()} USD</span>
                      </div>

                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${(p.spent / p.budget) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: UNIVERSAL AI ASSISTANT CHAT MODULE */}
          {activeTab === 'ai' && (
            <div className="space-y-8">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col h-[550px]">
                <div className="border-b border-slate-800 pb-4 mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
                    <div>
                      <h3 className="text-sm font-bold text-white">CleanState Intelligence Counselor</h3>
                      <span className="text-[10px] text-slate-500 font-mono">Dynamic regulatory and audit compliance helper</span>
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono bg-slate-950 px-2.5 py-1 border border-slate-800 rounded-lg">FIPS COMPLIANT</span>
                </div>

                {/* Messages Body */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl p-4 text-xs leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-blue-600 text-white rounded-tr-none'
                            : 'bg-slate-800 text-slate-200 border border-slate-700/60 rounded-tl-none'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <span className="block mt-1.5 text-[9px] text-slate-400/80 font-mono text-right">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-800 text-slate-400 border border-slate-700/60 rounded-2xl rounded-tl-none p-4 text-xs flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Synthesizing governance ledger records...
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input Footer */}
                <div className="border-t border-slate-800 pt-4 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                    placeholder="Ask about budgets, active complaints, projects compliance, or state regulations..."
                    className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                  <button
                    onClick={handleSendMessage}
                    className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shrink-0 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-8 max-w-5xl">
              {/* Profile and Verification Overview */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 font-bold">Secure Personnel Records</span>
                    <h3 className="text-xl font-bold text-white mt-1">Official Governance Account Settings</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Manage system credentials, verify authentication logs, configure notifications, and audit location metrics.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold font-mono rounded-full uppercase">
                      Role: {currentUser.role.replace('_', ' ')}
                    </span>
                    <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold font-mono rounded-full">
                      ID: {currentUser.id.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Sub-panels Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Profile edit & Badges */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <UserIcon className="h-5 w-5 text-blue-400" />
                        <h4 className="text-sm font-bold text-white">Identity & Credentials</h4>
                      </div>

                      {profileSuccess && (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold">
                          Profile credentials successfully written to local registry.
                        </div>
                      )}

                      <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Official Name</label>
                            <input
                              type="text"
                              required
                              value={profileName}
                              onChange={(e) => setProfileName(e.target.value)}
                              className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Designated Initials (Photo Badge)</label>
                            <input
                              type="text"
                              required
                              maxLength={2}
                              value={profilePhotoStr}
                              onChange={(e) => setProfilePhotoStr(e.target.value.toUpperCase())}
                              className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none uppercase font-mono"
                              placeholder="e.g. SA, CZ"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Secure Email Address</label>
                            <input
                              type="email"
                              required
                              value={profileEmail}
                              onChange={(e) => setProfileEmail(e.target.value)}
                              className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Secure Contact Phone</label>
                            <input
                              type="text"
                              required
                              value={profilePhone}
                              onChange={(e) => setProfilePhone(e.target.value)}
                              className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none font-mono"
                            />
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                          >
                            Save Identity Record
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Role Appropriate Clearance Badge Details */}
                    <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-emerald-400" />
                        <h4 className="text-sm font-bold text-white">System Clearance Verification Matrix</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-3">
                          <Check className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-white block">Central Registry Registry</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {currentUser.role === 'citizen' && 'Certified Citizen Registry'}
                              {currentUser.role === 'government_officer' && 'Officer Registry Clearance'}
                              {currentUser.role === 'department_head' && 'Directorate Appointed Clearance'}
                              {currentUser.role === 'department_admin' && 'Lead Administrative Officer Clearance'}
                              {currentUser.role === 'auditor' && 'Audit Commissioner Commission'}
                              {currentUser.role === 'super_admin' && 'Root Chief Justice Credentials'}
                            </span>
                            <span className="text-[9px] text-emerald-400 font-mono mt-1 block">Active (Level Verified)</span>
                          </div>
                        </div>

                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-3">
                          <Check className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-white block">Two-Factor Authentication</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {currentUser.role === 'citizen' ? 'Managed by Google OAuth/SMS' : 'Enforced Officer Duo-Locking'}
                            </span>
                            <span className={`text-[9px] font-mono mt-1 block ${currentUser.role === 'citizen' ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {currentUser.role === 'citizen' ? 'External Standards' : 'Officer Secure Lock'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Mini Metadata stats & Actions */}
                  <div className="space-y-6">
                    <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <Key className="h-5 w-5 text-amber-400" />
                        <h4 className="text-sm font-bold text-white">Cryptographic Keys</h4>
                      </div>

                      <div className="p-4 bg-slate-900 border border-slate-850 rounded-xl text-[11px] font-mono text-slate-400 space-y-2">
                        <div className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>Cipher:</span>
                          <span className="text-slate-200 font-bold">SHA-256 PBKDF</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>Credential Changed:</span>
                          <span className="text-slate-200">{currentUser.securitySettings.passwordChanged ? new Date(currentUser.securitySettings.passwordChanged).toLocaleDateString() : 'Original Seed'}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span>Last Active Login:</span>
                          <span className="text-slate-200">{currentUser.securitySettings.lastLogin ? new Date(currentUser.securitySettings.lastLogin).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Entropy Level:</span>
                          <span className="text-emerald-400 font-bold">Standard Compliant</span>
                        </div>
                      </div>

                      {/* Location validation action */}
                      <button
                        onClick={handleRequestLocation}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 hover:text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        <MapPin className="h-4 w-4 text-rose-400" />
                        Verify Current GPS Terminal
                      </button>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <Building className="h-5 w-5 text-sky-400" />
                        <h4 className="text-sm font-bold text-white">Official Office Routing</h4>
                      </div>
                      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Department Node:</span>
                          <span className="text-slate-200 font-bold">{currentUser.department || 'Infrastructure Node'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Governance Level:</span>
                          <span className="text-slate-200 font-mono capitalize">{currentUser.role.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Password & MFA Panel */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white">Access Credentials & Secure Credentials</h3>
                  <p className="text-xs text-slate-400 mt-1">Change passwords, manage two-factor protocols, and enforce login constraints.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Password Form */}
                  <div className="lg:col-span-2 bg-slate-950 border border-slate-850 p-6 rounded-2xl space-y-4">
                    <div className="flex items-center gap-3">
                      <Lock className="h-5 w-5 text-blue-400" />
                      <h4 className="text-sm font-bold text-white">Update Core Cipher Password</h4>
                    </div>

                    {pwSuccess && (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold">
                        {pwSuccess}
                      </div>
                    )}

                    {pwError && (
                      <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-semibold">
                        {pwError}
                      </div>
                    )}

                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Current Password</label>
                        <input
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                          placeholder="••••••••••••"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">New Compliance Password</label>
                          <input
                            type="password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                            placeholder="Min 8 chars, letter+digit"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Confirm New Password</label>
                          <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:ring-2 focus:ring-blue-500/40 focus:outline-none"
                            placeholder="Min 8 chars, letter+digit"
                          />
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                        >
                          Commit Password Alteration
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* 2FA Controller Card */}
                  <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-emerald-400" />
                        <h4 className="text-sm font-bold text-white">Two-Factor Authentication</h4>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Secure administrative interfaces by requiring both terminal-session authentication and a secondary time-based OTP or verified phone linkage.
                      </p>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200 font-medium">Two-Factor Shield</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                          currentUser.securitySettings.twoFactorEnabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {currentUser.securitySettings.twoFactorEnabled ? 'ACTIVE' : 'OPTIONAL'}
                        </span>
                      </div>

                      {currentUser.role !== 'citizen' ? (
                        <button
                          onClick={() => {
                            const updatedUsers = allUsers.map((u) => {
                              if (u.id === currentUser.id) {
                                const nextVal = !u.securitySettings.twoFactorEnabled;
                                addSecurityLog(currentUser.email, `${nextVal ? 'Activated' : 'Deactivated'} multi-factor device lock`, 'SECURITY', 'SUCCESS');
                                return {
                                  ...u,
                                  securitySettings: {
                                    ...u.securitySettings,
                                    twoFactorEnabled: nextVal
                                  }
                                };
                              }
                              return u;
                            });
                            saveUsers(updatedUsers);
                            reloadDatabase();
                          }}
                          className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            currentUser.securitySettings.twoFactorEnabled
                              ? 'bg-rose-600 hover:bg-rose-500 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                        >
                          {currentUser.securitySettings.twoFactorEnabled ? 'Deactivate 2FA Shield' : 'Activate 2FA Shield'}
                        </button>
                      ) : (
                        <div className="p-2 bg-slate-950 rounded-lg text-center text-[10px] text-slate-500 font-mono">
                          Standard Citizen 2FA managed via Central OAuth registry.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Session Audit Trails & Location Validation */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Active Sessions & Access Terminals</h3>
                    <p className="text-xs text-slate-400 mt-1">Audit active terminals, examine past logins, and invalidate unverified terminal nodes.</p>
                  </div>
                  <button
                    onClick={handleRevokeAllOtherSessions}
                    className="px-3 py-1.5 bg-rose-600/15 border border-rose-500/30 text-rose-400 hover:bg-rose-600/35 text-xs font-semibold rounded-xl transition-all cursor-pointer self-start"
                  >
                    Revoke All Other Sessions
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Sessions table */}
                  <div className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-900/60 border-b border-slate-850 flex items-center gap-2">
                      <Laptop className="h-4 w-4 text-blue-400" />
                      <span className="text-xs font-bold text-white">Authenticated Devices (Active Sessions)</span>
                    </div>

                    <div className="divide-y divide-slate-850">
                      {activeSessions.map((sess) => (
                        <div key={sess.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white">{sess.deviceName}</span>
                              {sess.isCurrent && (
                                <span className="px-1.5 py-0.2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-mono rounded font-bold">
                                  CURRENT TERMINAL
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 space-x-2 font-mono">
                              <span>{sess.browser} • {sess.os}</span>
                              <span>• IP: {sess.ipAddress}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-rose-400" />
                              <span>{sess.location}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="text-[10px] text-slate-500 font-mono">
                              Opened: {new Date(sess.loginTime).toLocaleString()}
                            </span>
                            <button
                              onClick={() => handleRevokeSession(sess.id)}
                              className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-all cursor-pointer"
                              title="Revoke session credentials"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Login History Past Records list */}
                  <div className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-900/60 border-b border-slate-850 flex items-center gap-2">
                      <Lock className="h-4 w-4 text-amber-400" />
                      <span className="text-xs font-bold text-white">Recent Historical Authentication Attempts</span>
                    </div>

                    <div className="divide-y divide-slate-850 max-h-60 overflow-y-auto scrollbar-thin">
                      {loginHistory.map((hist) => (
                        <div key={hist.id} className="p-3.5 flex justify-between items-center text-xs">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-slate-300">{hist.deviceName}</span>
                              <span className="text-[10px] text-slate-500 font-mono">IP: {hist.ipAddress}</span>
                            </div>
                            <p className="text-[10px] text-slate-500">{hist.browser} • {hist.location}</p>
                          </div>

                          <div className="text-right">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                              hist.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                            }`}>
                              {hist.status}
                            </span>
                            <span className="block text-[9px] text-slate-500 mt-1 font-mono">
                              {new Date(hist.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Notification preferences and Linked Registries */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Notification preferences card */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-white">Notification Matrix</h3>
                    <p className="text-xs text-slate-400 mt-1">Configure formal email dispatches, SMS alerts, and browser notifications.</p>
                  </div>

                  {preferencesSuccess && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold">
                      Notification matrices successfully updated.
                    </div>
                  )}

                  <form onSubmit={handleSavePreferences} className="space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-xl">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-white block">Email Dispatch Reports</span>
                          <span className="text-[10px] text-slate-500 block leading-tight">Receive monthly budget analysis and audit trails.</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifEmail}
                            onChange={(e) => setNotifEmail(e.target.checked)}
                            className="sr-only peer cursor-pointer"
                          />
                          <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white animate-all"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-xl">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-white block">SMS Token Text Messages</span>
                          <span className="text-[10px] text-slate-500 block leading-tight">Get instant notification for verified state decisions.</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifSms}
                            onChange={(e) => setNotifSms(e.target.checked)}
                            className="sr-only peer cursor-pointer"
                          />
                          <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white animate-all"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-xl">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-white block">Browser Push Updates</span>
                          <span className="text-[10px] text-slate-500 block leading-tight">Prompt alerts when tickets are updated.</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifPush}
                            onChange={(e) => setNotifPush(e.target.checked)}
                            className="sr-only peer cursor-pointer"
                          />
                          <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white animate-all"></div>
                        </label>
                      </div>
                    </div>

                    {/* Privacy options */}
                    <div className="pt-2 border-t border-slate-800 space-y-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Privacy Constraints</span>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Profile Visibility</label>
                          <select
                            value={privacySettings.profileVisibility}
                            onChange={(e) => setPrivacySettings({ ...privacySettings, profileVisibility: e.target.value })}
                            className="block w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-[11px] cursor-pointer"
                          >
                            <option value="public">Registry Public</option>
                            <option value="department">Department Only</option>
                            <option value="private">Restricted Root</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-400 font-bold uppercase mb-1">Compliance Mode</label>
                          <select
                            value={privacySettings.accountPrivacy}
                            onChange={(e) => setPrivacySettings({ ...privacySettings, accountPrivacy: e.target.value })}
                            className="block w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-[11px] cursor-pointer"
                          >
                            <option value="standard">Standard Level</option>
                            <option value="high">High Audit Level</option>
                            <option value="strict">No Telemetry</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                      >
                        Save Configuration Preferences
                      </button>
                    </div>
                  </form>
                </div>

                {/* Linked Accounts card */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-white">Linked Authentication Registries</h3>
                    <p className="text-xs text-slate-400 mt-1">Associate identity verification registries with your primary governance session.</p>
                  </div>

                  <div className="space-y-4">
                    {linkedAccounts.map((account) => (
                      <div key={account.provider} className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {account.provider === 'google' ? (
                            <Globe className="h-5 w-5 text-blue-400" />
                          ) : (
                            <Smartphone className="h-5 w-5 text-emerald-400" />
                          )}
                          <div>
                            <span className="text-xs font-bold text-white block capitalize">
                              {account.provider === 'google' ? 'Google Registry Link' : 'Secure SMS OTP Registry'}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                              {account.active ? account.identifier : 'No registry associated'}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleLinkedAccount(account.provider)}
                          className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                            account.active
                              ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                              : 'bg-blue-600 hover:bg-blue-500 text-white'
                          }`}
                        >
                          {account.active ? 'Unlink' : 'Link Registry'}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-slate-950/40 border border-dashed border-slate-800 rounded-xl text-[10px] text-slate-500 leading-relaxed">
                    By unlinking authentication registers, your login authority is restricted strictly to root-level SHA-256 local database records.
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

    </div>
  );
}
