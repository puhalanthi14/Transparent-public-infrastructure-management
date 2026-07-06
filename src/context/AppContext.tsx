/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  UserRole,
  ProjectStatus,
  Project,
  Complaint,
  User,
  AuditLog,
  SecurityMetric,
  LocationHierarchy,
  Contractor,
  RoleChangeLog,
  UserNotification
} from "../types";
import { INDIA_HIERARCHY } from "../data/indiaData";

interface ThemeConfig {
  primaryColor: string; // e.g. blue-600
  roundedness: string; // e.g. rounded-xl
  density: "comfortable" | "compact";
  isDarkMode: boolean;
}

interface AppContextType {
  currentUser: User | null;
  allUsers: User[];
  projects: Project[];
  complaints: Complaint[];
  auditLogs: AuditLog[];
  securityMetrics: SecurityMetric;
  themeConfig: ThemeConfig;
  activeRole: UserRole;
  announcements: { id: string; title: string; category: string; date: string; content: string }[];
  setActiveRole: (role: UserRole) => void;
  registerUser: (name: string, email: string) => void;
  loginUser: (email: string, role: UserRole) => boolean;
  logoutUser: () => void;
  createComplaint: (complaint: Omit<Complaint, "id" | "citizenName" | "citizenEmail" | "status" | "timestamp" | "logs">) => Promise<any>;
  updateComplaintStatus: (id: string, status: Complaint["status"], note: string, publicSummary?: string) => Promise<any>;
  addComplaintInternalNote: (id: string, noteText: string) => Promise<any>;
  createProject: (project: Omit<Project, "id" | "complaintsCount" | "history">) => void;
  updateProjectProgress: (id: string, progress: number, status: ProjectStatus, note: string) => void;
  addProjectComment: (projectId: string, commentText: string, rating?: number) => void;
  toggleSaveProject: (projectId: string) => void;
  updateUserVerification: (userId: string, status: User["verificationStatus"]) => void;
  updateUserRole: (userId: string, newRole: UserRole, reason: string) => void;
  updateUserStatus: (userId: string, newStatus: "Active" | "Suspended" | "Pending", reason: string) => void;
  updateUserDepartment: (userId: string, newDept: string, reason: string) => void;
  deleteUser: (userId: string, reason: string) => void;
  roleChangeLogs: RoleChangeLog[];
  userNotifications: UserNotification[];
  dismissNotification: (id: string) => void;
  addNotification: (userId: string, title: string, message: string, type?: "system" | "role_change" | "security", emailSent?: boolean) => void;
  addAuditLog: (action: string, details: string, status?: AuditLog["status"]) => void;
  updateTheme: (config: Partial<ThemeConfig>) => void;
  triggerSecuritySim: (type: "XSS" | "SQLi" | "BruteForce") => void;
  clearAllData: () => void;
  // Secure Back-end APIs
  token: string | null;
  requestOtp: (target: string, method: "email" | "sms", action: "register" | "forgot") => Promise<{ success: boolean; message?: string; maskedTarget?: string; otpCode?: string; error?: string }>;
  registerUserWithOtp: (data: any) => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string; user?: any }>;
  loginWithMobile: (mobile: string, otp: string) => Promise<{ success: boolean; error?: string; user?: any }>;
  loginWithGoogle: (data: any) => Promise<{ success: boolean; error?: string; user?: any }>;
  forgotPasswordReset: (data: any) => Promise<{ success: boolean; error?: string }>;
  updateProfileOnBackend: (data: any) => Promise<{ success: boolean; error?: string }>;
  fetchSessions: () => Promise<any[]>;
  terminateSession: (sessId: string) => Promise<boolean>;
  logoutAllOtherSessions: () => Promise<boolean>;
  uploadFile: (file: File) => Promise<{ success: boolean; fileId?: string; downloadUrl?: string; error?: string }>;
  modelHistory: any[];
  retrainModel: () => Promise<any>;
  sendMessageToAssistant: (messages: any[]) => Promise<any>;
  checkDuplicate: (title: string, description: string, location: any) => Promise<any>;
  fetchComplaints: () => Promise<void>;
  fetchModelHistory: () => Promise<void>;
  isDemoMode: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to seed dynamic timestamps relative to today
const daysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split("T")[0];
};

const DEFAULT_CONTRACTORS: Contractor[] = [
  { id: "c-1", name: "Apex Infrastructure Group", licenseNumber: "LIC-77981-APEX", rating: 4.8, completedProjects: 34, activeProjects: 4 },
  { id: "c-2", name: "Vanguard Civil Works", licenseNumber: "LIC-34210-VANG", rating: 4.2, completedProjects: 19, activeProjects: 2 },
  { id: "c-3", name: "National Water & Utility Corp", licenseNumber: "LIC-09871-MWUC", rating: 4.5, completedProjects: 28, activeProjects: 3 },
  { id: "c-4", name: "Eco-Urban Construction Inc.", licenseNumber: "LIC-11223-ECOU", rating: 4.9, completedProjects: 12, activeProjects: 1 }
];

const DEFAULT_LOCATION_GOI: LocationHierarchy = {
  country: "India",
  state: "Delhi",
  district: "New Delhi",
  city: "New Delhi Municipality",
  ward: "Ward A (Connaught Place)"
};

const generateProjectsAndComplaints = () => {
  const projects: Project[] = [];
  const complaints: Complaint[] = [];

  const sectors = [
    {
      name: "Roads",
      dept: "Highways Department",
      titleSuffix: "National Highway Expansion Phase-II",
      budget: 85000000,
      status: ProjectStatus.IN_PROGRESS,
      progress: 65,
      score: 94,
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=600&auto=format&fit=crop"
    },
    {
      name: "Water Supply",
      dept: "Water Resources Department",
      titleSuffix: "Har Ghar Jal Drinking Water Project",
      budget: 18500000,
      status: ProjectStatus.UNDER_MAINTENANCE,
      progress: 100,
      score: 96,
      image: "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?q=80&w=600&auto=format&fit=crop"
    },
    {
      name: "Schools",
      dept: "Education Department",
      titleSuffix: "Model Smart Classrooms Development",
      budget: 7500000,
      status: ProjectStatus.COMPLETED,
      progress: 100,
      score: 98,
      image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=600&auto=format&fit=crop"
    },
    {
      name: "Hospitals",
      dept: "Health Department",
      titleSuffix: "AIIMS Level Super Speciality Wing",
      budget: 145000000,
      status: ProjectStatus.TENDER_PUBLISHED,
      progress: 0,
      score: 90,
      image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=600&auto=format&fit=crop"
    },
    {
      name: "Parks & Urban",
      dept: "Public Works Department (PWD)",
      titleSuffix: "Amrut Mission Eco-Park Development",
      budget: 4500000,
      status: ProjectStatus.PLANNING,
      progress: 0,
      score: 87,
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=600&auto=format&fit=crop"
    },
    {
      name: "Power & Grid",
      dept: "Electricity Board",
      titleSuffix: "Smart Solar Grid Integration Network",
      budget: 32000000,
      status: ProjectStatus.PLANNING,
      progress: 15,
      score: 89,
      image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=600&auto=format&fit=crop"
    }
  ];

  const regions = [
    { state: "Delhi", district: "New Delhi", city: "New Delhi Municipality", ward: "Ward A (Connaught Place)", lat: 28.6139, lng: 77.2090 },
    { state: "Maharashtra", district: "Pune", city: "Pune City", ward: "Ward 12 (Shivajinagar)", lat: 18.5204, lng: 73.8567 },
    { state: "Tamil Nadu", district: "Chennai", city: "Chennai Hub", ward: "Ward 5 (Mylapore)", lat: 13.0827, lng: 80.2707 },
    { state: "Karnataka", district: "Bengaluru Urban", city: "Bengaluru Metro", ward: "Ward 150 (Bellandur)", lat: 12.9716, lng: 77.5946 },
    { state: "Uttar Pradesh", district: "Lucknow", city: "Lucknow City", ward: "Ward B (Gomti Nagar)", lat: 26.8467, lng: 80.9462 },
    { state: "Jammu and Kashmir", district: "Srinagar", city: "Srinagar City", ward: "Ward 1 (Lal Chowk)", lat: 34.0837, lng: 74.7973 },
    { state: "West Bengal", district: "Kolkata", city: "Kolkata City", ward: "Ward 5 (Salt Lake)", lat: 22.5726, lng: 88.3639 },
    { state: "Assam", district: "Kamrup Metropolitan", city: "Guwahati", ward: "Ward 5 (Dispur)", lat: 26.1445, lng: 91.7362 },
    { state: "Gujarat", district: "Ahmedabad", city: "Ahmedabad City", ward: "Ward 15 (Navrangpura)", lat: 23.0225, lng: 72.5714 },
    { state: "Kerala", district: "Ernakulam", city: "Kochi Hub", ward: "Ward 2 (Fort Kochi)", lat: 9.9312, lng: 76.2673 }
  ];

  regions.forEach((reg, rIdx) => {
    // Generate 4 distinct projects per region
    for (let pIdx = 0; pIdx < 4; pIdx++) {
      const sec = sectors[(rIdx + pIdx) % sectors.length];
      const projId = `p-${reg.state.toLowerCase().replace(/[^a-z0-9]/g, "")}-${reg.district.toLowerCase().replace(/[^a-z0-9]/g, "")}-${pIdx}`;
      const name = `${reg.city} ${sec.titleSuffix}`;
      
      const proj: Project = {
        id: projId,
        name,
        department: sec.dept,
        budget: sec.budget,
        releasedAmount: Math.round(sec.budget * 0.8),
        utilizedAmount: Math.round(sec.budget * 0.8 * (sec.progress / 100)),
        category: sec.name,
        description: `Under National Infrastructure Initiative, this project deploys high-grade materials and certified staff to build resilient facilities for ${reg.city}.`,
        consultant: "TATA Consulting Engineers Ltd.",
        fundingSource: "Central Government (70%), State Government (30%)",
        estimatedCost: sec.budget + 200000,
        priority: pIdx === 3 ? "Critical" : pIdx === 2 ? "High" : "Medium",
        riskLevel: pIdx === 3 ? "High" : "Medium",
        contractor: DEFAULT_CONTRACTORS[(rIdx + pIdx) % DEFAULT_CONTRACTORS.length],
        tender: {
          tenderNumber: `TND-2026-GOI-${reg.state.substring(0,3).toUpperCase()}-${100 + pIdx}`,
          publishedDate: daysAgo(120),
          bidOpeningDate: daysAgo(90),
          allocatedBudget: sec.budget + 500000,
          minimumQualification: "Grade A National PWD Registered Contractor with valid financial solvency"
        },
        startDate: daysAgo(60),
        endDate: daysAgo(-300),
        gpsLocation: {
          lat: reg.lat + (pIdx * 0.005),
          lng: reg.lng + (pIdx * 0.005),
          address: `${sec.name} Site Office, ${reg.ward}, ${reg.city}, ${reg.state}, India`
        },
        progress: sec.progress,
        status: sec.status,
        documents: [
          { id: `doc-${projId}-1`, name: "Approved Project Proposal & Layout.pdf", type: "PDF", fileSize: "3.2 MB", uploadedAt: daysAgo(85) },
          { id: `doc-${projId}-2`, name: "National PWD Technical Clearance.pdf", type: "PDF", fileSize: "1.8 MB", uploadedAt: daysAgo(80) }
        ],
        images: {
          beforeUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=600&auto=format&fit=crop",
          duringUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop",
          afterUrl: sec.image
        },
        comments: [
          { id: `com-${projId}-1`, userName: "A. K. Sharma", role: UserRole.VERIFIED_CITIZEN, text: "Extremely pleased with the speed of construction and absolute transparency of the audit logs here.", timestamp: daysAgo(10), rating: 5 }
        ],
        complaintsCount: 0,
        transparencyScore: sec.score,
        location: {
          country: "India",
          state: reg.state,
          district: reg.district,
          city: reg.city,
          ward: reg.ward
        },
        history: [
          { id: `h-${projId}-1`, status: ProjectStatus.PLANNING, title: "Feasibility Survey Completed", description: "Soil tests and environmental clearance signed off by Central Pollution Control Board.", timestamp: daysAgo(110), updatedBy: "Chief Engineer, PWD" },
          { id: `h-${projId}-2`, status: sec.status, title: "Project Initialized", description: "Registered on National Infrastructure Transparency Portal ledger.", timestamp: daysAgo(60), updatedBy: "Director, Ministry of Housing & Urban Affairs" }
        ]
      };
      
      projects.push(proj);

      // Seed complaints for some projects
      if (pIdx === 1) {
        const compId = `c-${projId}-comp`;
        const complaint: Complaint = {
          id: compId,
          citizenName: "Rohan Mehra",
          citizenEmail: "rohan@gmail.com",
          citizenMobile: "9876543210",
          citizenId: "CTZ-8F4A92",
          title: `Infrastructure Transit Issue near ${reg.city}`,
          description: `Grievance registered due to temporary blockage and water stagnation at the construction zone of ${sec.titleSuffix}. Requesting immediate bypass routing.`,
          category: sec.dept,
          projectId: projId,
          location: {
            country: "India",
            state: reg.state,
            district: reg.district,
            city: reg.city,
            ward: reg.ward
          },
          photoUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=600&auto=format&fit=crop",
          status: "Investigation",
          timestamp: daysAgo(4),
          logs: [
            { status: "Submitted", note: "Incident registered on national whistleblower citizen grievance ledger.", timestamp: daysAgo(4) },
            { status: "Verified", note: "Central database verified. National ID check passed.", timestamp: daysAgo(3) },
            { status: "Assigned", note: "Assigned to department officer for field investigation.", timestamp: daysAgo(2) },
            { status: "Investigation", note: "Field supervisor investigating site detour parameters.", timestamp: daysAgo(1) }
          ],
          internalNotes: [
            { id: `note-${compId}-1`, note: "Internal review: Contractor seems to be lacking bypass signboards. Fine proposed.", timestamp: daysAgo(2), author: "Supervisor V. Kumar", department: sec.dept }
          ]
        };
        complaints.push(complaint);
        proj.complaintsCount = 1;
      } else if (pIdx === 2 && rIdx === 0) {
        // Seed a Closed / Archived complaint to test secure vault
        const compId = `c-${projId}-closed-comp`;
        const complaint: Complaint = {
          id: compId,
          citizenName: "Rajesh Kumar",
          citizenEmail: "rajesh@outlook.com",
          citizenMobile: "9988776655",
          citizenId: "CTZ-7D1E8C",
          title: `Blocked stormwater drains at Connaught Place Sector B`,
          description: `Severe silt accumulation blocking the sub-surface drainage network of the Model Smart Classrooms zone. High risk of immediate inundation during monsoons.`,
          category: "Water Resources Department",
          projectId: projId,
          location: {
            country: "India",
            state: reg.state,
            district: reg.district,
            city: reg.city,
            ward: reg.ward
          },
          photoUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=600&auto=format&fit=crop",
          status: "Closed",
          timestamp: daysAgo(15),
          logs: [
            { status: "Submitted", note: "Grievance filed on the ledger.", timestamp: daysAgo(15) },
            { status: "Verified", note: "Aadhaar validation check approved.", timestamp: daysAgo(14) },
            { status: "Assigned", note: "Assigned to municipal engineers.", timestamp: daysAgo(12) },
            { status: "Investigation", note: "Sub-surface jetting machine deployed to clear silt blockages.", timestamp: daysAgo(10) },
            { status: "Resolved", note: "Drainage blockages cleared. Geotagged water flow tests successful.", timestamp: daysAgo(5) },
            { status: "Closed", note: "Complainant verified the resolution. Incident archived.", timestamp: daysAgo(2) }
          ],
          internalNotes: [
            { id: `note-${compId}-1`, note: "Resolved using fast-track machine clearance. Silt levels were above 90%.", timestamp: daysAgo(10), author: "Officer V. Kumar", department: "Water Resources Department" }
          ],
          publicResolutionSummary: "Stormwater drains cleared of municipal silt. Water runoff restored to maximum capacity.",
          resolutionDate: daysAgo(5),
          isArchived: true
        };
        complaints.push(complaint);
        proj.complaintsCount = 1;
      }
    }
  });

  return { projects, complaints };
};

const { projects: INITIAL_PROJECTS, complaints: INITIAL_COMPLAINTS } = generateProjectsAndComplaints();

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: "log-1", timestamp: "2026-07-04T01:02:11-07:00", user: "system_firewall", role: UserRole.SUPER_ADMIN, action: "Blocked Suspicious Payload", ip: "198.51.100.42", status: "Suspicious", details: "Blocked SQL Injection payload detected on projects endpoint. IP blacklisted for 30 mins." },
  { id: "log-2", timestamp: "2026-07-04T00:54:19-07:00", user: "dept_head_tn@gov.in", role: UserRole.DEPT_ADMIN, action: "Approved Tender Bid", ip: "103.24.11.19", status: "Success", details: "Approved Vanguard bid for solar park infrastructure." },
  { id: "log-3", timestamp: "2026-07-03T23:45:01-07:00", user: "unknown_client", role: UserRole.GUEST, action: "Failed Login", ip: "45.22.188.9", status: "Failed", details: "Failed login attempt on super_admin console. Username inputted: 'admin' - incorrect password format." },
  { id: "log-4", timestamp: "2026-07-03T21:10:33-07:00", user: "inspector_chennai@gov.in", role: UserRole.OFFICER, action: "Updated Progress Map", ip: "115.82.90.144", status: "Success", details: "Updated Chennai Smart Water Reservoir progress metric and uploaded progress photo." },
  { id: "log-5", timestamp: "2026-07-03T18:02:15-07:00", user: "senthil@gmail.com", role: UserRole.CITIZEN, action: "Created Complaint", ip: "157.44.20.92", status: "Success", details: "Lodged complaint regarding detour zone water pipeline leakage." }
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    title: "FY 2026-2027 Government of India National Infrastructure Budget Released",
    category: "Finance",
    date: "2026-07-01",
    content: "The Ministry of Finance has released the national allocations under the PM GatiShakti Master Plan, focusing on state-level sustainability grids, smart municipal water lines, and direct citizen grievance priority blocks."
  },
  {
    id: "ann-2",
    title: "Mandatory Real-Time Photo Auditing System Active",
    category: "Compliance",
    date: "2026-06-25",
    content: "All central and state government contractors must now upload geotagged high-definition before/during/after photographs of active construction sites directly onto the National Ledger to guarantee auditing standards."
  },
  {
    id: "ann-3",
    title: "Citizen Account Linking via Aadhaar & DigiLocker",
    category: "Security",
    date: "2026-06-18",
    content: "To foster authentic feedback and fast-track municipal action, citizens can link accounts via Aadhaar to instantly gain 'Verified Citizen' status, prioritizing their local complaints."
  }
];

const INITIAL_USERS: User[] = [
  {
    id: "u-1",
    name: "Guest User",
    email: "guest@transparent.gov",
    role: UserRole.GUEST,
    verificationStatus: "Unverified",
    savedProjectIds: [],
    citizenId: "CTZ-GUEST1",
    mobile: "9000000001",
    state: "Delhi",
    district: "Central Delhi",
    city: "Delhi",
    photoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-04 07:45",
    registrationDate: "2026-01-10"
  },
  {
    id: "u-2",
    name: "Ananya Sharma",
    email: "ananya@gmail.com",
    role: UserRole.CITIZEN,
    verificationStatus: "Unverified",
    savedProjectIds: ["p-delhi-newdelhi-0"],
    citizenId: "CTZ-3B9F2A",
    mobile: "9876543210",
    state: "Delhi",
    district: "New Delhi",
    city: "New Delhi Municipality",
    photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-04 06:12",
    registrationDate: "2026-02-15"
  },
  {
    id: "u-3",
    name: "Rajesh Kumar",
    email: "rajesh@outlook.com",
    role: UserRole.VERIFIED_CITIZEN,
    verificationStatus: "Verified",
    savedProjectIds: ["p-delhi-newdelhi-0", "p-maharashtra-pune-1"],
    citizenId: "CTZ-7D1E8C",
    mobile: "9988776655",
    state: "Maharashtra",
    district: "Pune",
    city: "Pune City",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-03 14:22",
    registrationDate: "2026-03-01"
  },
  {
    id: "u-4",
    name: "Inspector V. Jayakumar",
    email: "inspector_jayakumar@gov.in",
    role: UserRole.OFFICER,
    verificationStatus: "Verified",
    department: "Water Resources Department",
    savedProjectIds: ["p-delhi-newdelhi-0"],
    citizenId: "CTZ-OFF04",
    mobile: "9944332211",
    state: "Tamil Nadu",
    district: "Chennai",
    city: "Chennai Metro",
    photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-04 08:00",
    registrationDate: "2024-11-12"
  },
  {
    id: "u-5",
    name: "Director K. Saravanan",
    email: "dept_head_tn@gov.in",
    role: UserRole.DEPT_ADMIN,
    verificationStatus: "Verified",
    department: "Highways Department",
    savedProjectIds: [],
    citizenId: "CTZ-ADM05",
    mobile: "9888777666",
    state: "Tamil Nadu",
    district: "Chennai",
    city: "Chennai Metro",
    photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-03 18:30",
    registrationDate: "2024-05-20"
  },
  {
    id: "u-6",
    name: "Superintendent Admin",
    email: "admin@transparent.gov",
    role: UserRole.SUPER_ADMIN,
    verificationStatus: "Verified",
    savedProjectIds: [],
    citizenId: "CTZ-SUP01",
    mobile: "9999999999",
    state: "Delhi",
    district: "New Delhi",
    city: "Central Secretariate",
    photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-04 08:01",
    registrationDate: "2023-01-01"
  },
  {
    id: "u-7",
    name: "Commissioner S. Raghavan",
    email: "raghavan@gov.in",
    role: UserRole.DEPT_HEAD,
    verificationStatus: "Verified",
    department: "Public Works Department (PWD)",
    savedProjectIds: [],
    citizenId: "CTZ-HEAD07",
    mobile: "9123456789",
    state: "Tamil Nadu",
    district: "Chennai",
    city: "Chennai Metro",
    photoUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-04 07:15",
    registrationDate: "2024-02-10"
  },
  {
    id: "u-8",
    name: "Pranav Mehta",
    email: "pranav.mehta@cag.gov.in",
    role: UserRole.AUDITOR,
    verificationStatus: "Verified",
    savedProjectIds: [],
    citizenId: "CTZ-AUD08",
    mobile: "9444333222",
    state: "Maharashtra",
    district: "Mumbai",
    city: "Mumbai City",
    photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200&auto=format&fit=crop",
    accountStatus: "Active",
    lastLogin: "2026-07-04 06:45",
    registrationDate: "2025-01-15"
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("tims_token"));
  const [activeRole, setActiveRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem("tims_active_role");
    return (saved as UserRole) || UserRole.GUEST;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem("tims_users");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0 && parsed.some((u: any) => u.email === "kavitha@gmail.com")) {
        localStorage.removeItem("tims_users");
        localStorage.removeItem("tims_projects");
        localStorage.removeItem("tims_complaints");
        localStorage.removeItem("tims_audit_logs");
        return INITIAL_USERS;
      }
      return parsed;
    }
    return INITIAL_USERS;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem("tims_projects");
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migrate if old single-state or outdated data is found
      if (parsed.length > 0 && !parsed.some((p: any) => p.location?.state === "Delhi")) {
        localStorage.removeItem("tims_users");
        localStorage.removeItem("tims_projects");
        localStorage.removeItem("tims_complaints");
        localStorage.removeItem("tims_audit_logs");
        return INITIAL_PROJECTS;
      }
      return parsed;
    }
    return INITIAL_PROJECTS;
  });

  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem("tims_complaints");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0 && !parsed.some((c: any) => c.location?.state === "Delhi")) {
        return INITIAL_COMPLAINTS;
      }
      return parsed;
    }
    return INITIAL_COMPLAINTS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem("tims_audit_logs");
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [securityMetrics, setSecurityMetrics] = useState<SecurityMetric>(() => {
    const saved = localStorage.getItem("tims_security_metrics");
    return saved ? JSON.parse(saved) : {
      loginAttempts: 412,
      blockedUsersCount: 14,
      attackCount: 8,
      suspiciousIps: ["198.51.100.42", "45.22.188.9", "185.220.101.5", "89.248.165.11"],
      systemHealth: 99.4
    };
  });

  const [roleChangeLogs, setRoleChangeLogs] = useState<RoleChangeLog[]>(() => {
    const saved = localStorage.getItem("tims_role_change_logs");
    return saved ? JSON.parse(saved) : [
      {
        id: "rcl-1",
        userId: "u-3",
        userName: "Rajesh Kumar",
        previousRole: UserRole.CITIZEN,
        newRole: UserRole.VERIFIED_CITIZEN,
        superAdminId: "u-6",
        superAdminName: "Superintendent Admin",
        timestamp: "2026-07-01T10:14:22Z",
        reason: "Citizen completed Aadhaar biometrics validation checks at district secretariate.",
        ipAddress: "127.0.0.1"
      }
    ];
  });

  const [userNotifications, setUserNotifications] = useState<UserNotification[]>(() => {
    const saved = localStorage.getItem("tims_user_notifications");
    return saved ? JSON.parse(saved) : [
      {
        id: "nt-1",
        userId: "u-3",
        title: "🛡️ National Ledger Identity Cleared",
        message: "Your profile has been upgraded to Verified Citizen following biometric authentication. Your complaints are now prioritized.",
        timestamp: "2026-07-01T10:14:22Z",
        isRead: false,
        type: "role_change",
        emailSent: true
      }
    ];
  });

  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    const saved = localStorage.getItem("tims_theme");
    return saved ? JSON.parse(saved) : {
      primaryColor: "blue", // Options: blue, emerald, slate, indigo
      roundedness: "rounded-xl",
      density: "comfortable",
      isDarkMode: false
    };
  });

  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);

  useEffect(() => {
    fetch("/api/system/mode")
      .then(res => {
        if (res.ok) return res.json();
        throw new Error("Failed to load mode");
      })
      .then(data => {
        setIsDemoMode(data.isDemoMode);
      })
      .catch(err => {
        console.error("Error loading system mode", err);
      });
  }, []);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem("tims_active_role", activeRole);
    if (!token) {
      // Find corresponding user
      const matchingUser = allUsers.find(u => u.role === activeRole);
      setCurrentUser(matchingUser || null);
    }
  }, [activeRole, allUsers, token]);

  // Sync token and load profile
  useEffect(() => {
    if (token) {
      localStorage.setItem("tims_token", token);
      fetch("/api/auth/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error("Token expired");
      })
      .then(data => {
        setCurrentUser({
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role as UserRole,
          verificationStatus: data.verificationStatus,
          savedProjectIds: [],
          // Keep other properties inside currentUser if we want to store detailed profile in state!
          mobile: data.mobile,
          state: data.state,
          district: data.district,
          city: data.city,
          accountStatus: data.accountStatus,
          dateJoined: data.dateJoined,
          lastLogin: data.lastLogin,
          profilePhoto: data.profilePhoto
        } as any);
        setActiveRoleState(data.role as UserRole);
      })
      .catch(err => {
        console.error("Session auto-load failed, clearing token", err);
        setToken(null);
        localStorage.removeItem("tims_token");
      });
    } else {
      localStorage.removeItem("tims_token");
    }
  }, [token]);

  // Sync admin telemetry if Super Admin is active
  useEffect(() => {
    if (token && activeRole === UserRole.SUPER_ADMIN) {
      const fetchLogsAndMetrics = () => {
        fetch("/api/admin/audit-logs", {
          headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => res.ok ? res.json() : null)
        .then(logs => {
          if (logs) setAuditLogs(logs);
        });

        fetch("/api/admin/metrics", {
          headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => res.ok ? res.json() : null)
        .then(metrics => {
          if (metrics) setSecurityMetrics(metrics);
        });
      };
      fetchLogsAndMetrics();
      const interval = setInterval(fetchLogsAndMetrics, 3000); // refresh logs every 3 seconds for active simulation look
      return () => clearInterval(interval);
    }
  }, [token, activeRole]);

  useEffect(() => {
    localStorage.setItem("tims_users", JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem("tims_projects", JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem("tims_complaints", JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem("tims_audit_logs", JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem("tims_security_metrics", JSON.stringify(securityMetrics));
  }, [securityMetrics]);

  useEffect(() => {
    localStorage.setItem("tims_theme", JSON.stringify(themeConfig));
  }, [themeConfig]);

  useEffect(() => {
    localStorage.setItem("tims_role_change_logs", JSON.stringify(roleChangeLogs));
  }, [roleChangeLogs]);

  useEffect(() => {
    localStorage.setItem("tims_user_notifications", JSON.stringify(userNotifications));
  }, [userNotifications]);

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    addAuditLog("Switch Role Interface", `Switched dynamic interface to ${role} context.`, "Success");
  };

  const addAuditLog = (action: string, details: string, status: AuditLog["status"] = "Success") => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      user: currentUser ? currentUser.email : "unauthenticated_guest",
      role: activeRole,
      action,
      ip: currentUser?.id === "u-6" ? "127.0.0.1" : `157.48.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      status,
      details
    };
    setAuditLogs(prev => [newLog, ...prev].slice(0, 500)); // keep last 500
  };

  const registerUser = (name: string, email: string) => {
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      email,
      role: UserRole.CITIZEN,
      verificationStatus: "Unverified",
      savedProjectIds: []
    };
    setAllUsers(prev => [...prev, newUser]);
    setActiveRoleState(UserRole.CITIZEN);
    addAuditLog("Citizen Registered", `User ${name} registered with email ${email}.`, "Success");
  };

  const loginUser = (email: string, role: UserRole): boolean => {
    // Attempt login
    const found = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setActiveRoleState(found.role);
      addAuditLog("Secure Login Success", `User ${email} authenticated successfully.`, "Success");
      return true;
    } else {
      // Simulate failed login
      setSecurityMetrics(prev => ({
        ...prev,
        loginAttempts: prev.loginAttempts + 1,
        systemHealth: Math.max(80, prev.systemHealth - 0.2)
      }));
      addAuditLog("Failed Login Attempt", `Failed login for credentials ${email} on role ${role}`, "Failed");
      return false;
    }
  };

  const logoutUser = () => {
    if (token) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      }).catch(() => {});
    }
    setToken(null);
    setCurrentUser(null);
    setActiveRoleState(UserRole.GUEST);
    addAuditLog("Secure Logout", "User session explicitly terminated.", "Success");
  };

  const [modelHistory, setModelHistory] = useState<any[]>([]);

  const fetchComplaints = async () => {
    try {
      const res = await fetch("/api/complaints");
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setComplaints(data);
        }
      }
    } catch (e) {
      console.error("Failed to fetch complaints from server", e);
    }
  };

  const fetchModelHistory = async () => {
    try {
      const res = await fetch("/api/ai/model-history");
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setModelHistory(data);
        }
      }
    } catch (e) {
      console.error("Failed to fetch model history", e);
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchModelHistory();
  }, [token]);

  const createComplaint = async (complaintData: Omit<Complaint, "id" | "citizenName" | "citizenEmail" | "status" | "timestamp" | "logs">) => {
    try {
      const headers: any = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers,
        body: JSON.stringify(complaintData)
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.complaint) {
          setComplaints(prev => [result.complaint, ...prev]);
          if (complaintData.projectId) {
            setProjects(prevProjects =>
              prevProjects.map(proj =>
                proj.id === complaintData.projectId
                  ? { ...proj, complaintsCount: proj.complaintsCount + 1 }
                  : proj
              )
            );
          }
          return { success: true, complaint: result.complaint };
        }
      }
      return { success: false, error: "Failed to submit complaint to National Ledger" };
    } catch (e: any) {
      console.error("Failed to submit complaint", e);
      return { success: false, error: e.message || "Network Error" };
    }
  };

  const updateComplaintStatus = async (id: string, status: Complaint["status"], note: string, publicSummary?: string) => {
    try {
      if (!token) return { success: false, error: "Access token missing" };
      const res = await fetch(`/api/complaints/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status, note, publicSummary })
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.complaint) {
          setComplaints(prev => prev.map(c => c.id === id ? result.complaint : c));
          return { success: true, complaint: result.complaint };
        }
      }
      return { success: false, error: "Failed to update status on server" };
    } catch (e: any) {
      console.error(e);
      return { success: false, error: e.message || "Network error" };
    }
  };

  const addComplaintInternalNote = async (id: string, noteText: string) => {
    try {
      if (!token) return { success: false, error: "Access token missing" };
      const res = await fetch(`/api/complaints/${id}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ noteText })
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.complaint) {
          setComplaints(prev => prev.map(c => c.id === id ? result.complaint : c));
          return { success: true, complaint: result.complaint };
        }
      }
      return { success: false, error: "Failed to add internal note" };
    } catch (e: any) {
      console.error(e);
      return { success: false, error: e.message || "Network error" };
    }
  };

  const checkDuplicate = async (title: string, description: string, location: any) => {
    try {
      const res = await fetch("/api/complaints/check-duplicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, location })
      });
      if (res.ok) {
        return await res.json();
      }
      return { isDuplicate: false };
    } catch (e) {
      console.error("Duplicate check error", e);
      return { isDuplicate: false };
    }
  };

  const retrainModel = async () => {
    try {
      if (!token) return { success: false, error: "Access token missing" };
      const res = await fetch("/api/ai/retrain", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success) {
          await fetchModelHistory();
          return result;
        }
      }
      return { success: false, error: "Retraining pipeline failed" };
    } catch (e: any) {
      console.error(e);
      return { success: false, error: e.message || "Network error" };
    }
  };

  const sendMessageToAssistant = async (messages: any[]) => {
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages })
      });
      if (res.ok) {
        return await res.json();
      }
      throw new Error("Chat assistant unavailable");
    } catch (e: any) {
      console.error(e);
      return { role: "model", content: "I apologize, but Swarajya AI is experiencing some technical connection issues right now. Please try again in a moment." };
    }
  };

  const createProject = (projectData: Omit<Project, "id" | "complaintsCount" | "history">) => {
    const newProject: Project = {
      ...projectData,
      id: `p-${Date.now()}`,
      complaintsCount: 0,
      history: [
        { id: `h-${Date.now()}`, status: projectData.status, title: "Project Created", description: "Project registered with state transparent framework.", timestamp: new Date().toISOString().split("T")[0], updatedBy: currentUser?.name || "Dept Admin" }
      ]
    };
    setProjects(prev => [newProject, ...prev]);
    addAuditLog("Project Spawned", `Created new infrastructure project: ${projectData.name}.`, "Success");
  };

  const updateProjectProgress = (id: string, progress: number, status: ProjectStatus, note: string) => {
    setProjects(prev =>
      prev.map(proj => {
        if (proj.id === id) {
          const statusChanged = proj.status !== status;
          const newHistoryItem = {
            id: `h-${Date.now()}-${Math.floor(Math.random() * 100)}`,
            status,
            title: statusChanged ? `Status transitioned to ${status}` : "Progress Metrics Updated",
            description: note || `Progress updated to ${progress}% under standard department supervision.`,
            timestamp: new Date().toISOString().split("T")[0],
            updatedBy: currentUser?.name || "Official Supervisor"
          };
          return {
            ...proj,
            progress,
            status,
            history: [newHistoryItem, ...proj.history]
          };
        }
        return proj;
      })
    );
    addAuditLog("Project Metrics Updated", `Updated project ID ${id}: progress ${progress}%, status ${status}.`, "Success");
  };

  const addProjectComment = (projectId: string, commentText: string, rating?: number) => {
    const newComment = {
      id: `com-${Date.now()}`,
      userName: currentUser ? currentUser.name : "Anonymous Guest",
      role: activeRole,
      text: commentText,
      timestamp: new Date().toISOString().split("T")[0],
      rating
    };

    setProjects(prev =>
      prev.map(proj => {
        if (proj.id === projectId) {
          // Recalculate transparency rating if citizen feedback is rated
          const updatedComments = [newComment, ...proj.comments];
          const hasRatings = updatedComments.filter(c => c.rating !== undefined);
          const averageRating = hasRatings.length > 0 
            ? hasRatings.reduce((sum, c) => sum + (c.rating || 0), 0) / hasRatings.length 
            : 5;
          const calcTransparency = Math.min(100, Math.max(60, Math.round(90 + (averageRating - 4) * 5)));
          return {
            ...proj,
            comments: updatedComments,
            transparencyScore: calcTransparency
          };
        }
        return proj;
      })
    );
    addAuditLog("Project Comment Contributed", `User left rating/comment on project ID ${projectId}.`, "Success");
  };

  const toggleSaveProject = (projectId: string) => {
    if (!currentUser) return;
    setAllUsers(prev =>
      prev.map(u => {
        if (u.id === currentUser.id) {
          const isSaved = u.savedProjectIds.includes(projectId);
          return {
            ...u,
            savedProjectIds: isSaved
              ? u.savedProjectIds.filter(id => id !== projectId)
              : [...u.savedProjectIds, projectId]
          };
        }
        return u;
      })
    );
  };

  const updateUserVerification = (userId: string, status: User["verificationStatus"]) => {
    setAllUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return { ...u, verificationStatus: status };
        }
        return u;
      })
    );
    addAuditLog("Citizen Verification State Adjusted", `User ID ${userId} moved to verification state: ${status}.`, "Success");
  };

  const updateUserRole = (userId: string, newRole: UserRole, reason: string) => {
    if (activeRole !== UserRole.SUPER_ADMIN) {
      addAuditLog("Accidental Escalation Prevention", `Blocked role change attempt for User ID ${userId} to ${newRole}. Citizen or unauthorized role tried updating privileges.`, "Suspicious");
      return;
    }
    const targetUser = allUsers.find(u => u.id === userId);
    if (!targetUser) return;
    const prevRole = targetUser.role;

    setAllUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return { ...u, role: newRole };
        }
        return u;
      })
    );

    const newChangeLog: RoleChangeLog = {
      id: `rcl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      userName: targetUser.name,
      previousRole: prevRole,
      newRole,
      superAdminId: currentUser?.id || "u-6",
      superAdminName: currentUser?.name || "Superintendent Admin",
      timestamp: new Date().toISOString(),
      reason,
      ipAddress: `127.0.0.1`
    };
    setRoleChangeLogs(prev => [newChangeLog, ...prev]);

    const timestampStr = new Date().toLocaleString();
    const newNotification: UserNotification = {
      id: `nt-${Date.now()}`,
      userId,
      title: "🛡️ Official Role Status Updated",
      message: `Your account role has been administratively updated from ${prevRole} to ${newRole} by the Office of Superintendent Admin. Effective: ${timestampStr}. Reason: ${reason}.`,
      timestamp: new Date().toISOString(),
      isRead: false,
      type: "role_change",
      emailSent: true
    };
    setUserNotifications(prev => [newNotification, ...prev]);

    addAuditLog(
      "Role Change Completed",
      `Super Admin successfully modified User Role for ${targetUser.name} (ID: ${userId}) from ${prevRole} to ${newRole}. Reason: ${reason}`,
      "Success"
    );
  };

  const updateUserStatus = (userId: string, newStatus: "Active" | "Suspended" | "Pending", reason: string) => {
    if (activeRole !== UserRole.SUPER_ADMIN) {
      addAuditLog("Unauthorized State Modification Blocked", `Attempt to modify user state to ${newStatus} for User ID ${userId} was blocked.`, "Suspicious");
      return;
    }
    const targetUser = allUsers.find(u => u.id === userId);
    if (!targetUser) return;
    const prevStatus = targetUser.accountStatus || "Active";

    setAllUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return { ...u, accountStatus: newStatus };
        }
        return u;
      })
    );

    addAuditLog(
      `Account ${newStatus}`,
      `Super Admin modified account status for ${targetUser.name} (ID: ${userId}) from ${prevStatus} to ${newStatus}. Reason: ${reason}`,
      "Success"
    );

    if (newStatus === "Suspended" && currentUser?.id === userId) {
      logoutUser();
    }
  };

  const updateUserDepartment = (userId: string, newDept: string, reason: string) => {
    if (activeRole !== UserRole.SUPER_ADMIN) {
      return;
    }
    const targetUser = allUsers.find(u => u.id === userId);
    if (!targetUser) return;
    const prevDept = targetUser.department || "No Department Assigned";

    setAllUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return { ...u, department: newDept };
        }
        return u;
      })
    );

    addAuditLog(
      "Department Reassigned",
      `Super Admin reassigned department for ${targetUser.name} (ID: ${userId}) from '${prevDept}' to '${newDept}'. Reason: ${reason}`,
      "Success"
    );
  };

  const deleteUser = (userId: string, reason: string) => {
    if (activeRole !== UserRole.SUPER_ADMIN) {
      return;
    }
    const targetUser = allUsers.find(u => u.id === userId);
    if (!targetUser) return;

    setAllUsers(prev => prev.filter(u => u.id !== userId));

    addAuditLog(
      "User Deletion Recorded",
      `Super Admin deleted user record: ${targetUser.name} (ID: ${userId}, Email: ${targetUser.email}). Reason: ${reason}`,
      "Success"
    );
  };

  const dismissNotification = (id: string) => {
    setUserNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  const addNotification = (userId: string, title: string, message: string, type: "system" | "role_change" | "security" = "system", emailSent: boolean = false) => {
    const newNotification: UserNotification = {
      id: `nt-${Date.now()}`,
      userId,
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false,
      type,
      emailSent
    };
    setUserNotifications(prev => [newNotification, ...prev]);
  };

  const updateTheme = (config: Partial<ThemeConfig>) => {
    setThemeConfig(prev => ({ ...prev, ...config }));
  };

  const triggerSecuritySim = (type: "XSS" | "SQLi" | "BruteForce") => {
    if (token && activeRole === UserRole.SUPER_ADMIN) {
      fetch("/api/admin/trigger-simulation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ type })
      }).catch(() => {});
    }

    const randomIp = `198.51.100.${Math.floor(Math.random() * 254) + 1}`;
    let alertMsg = "";
    let actionStr = "";
    
    if (type === "XSS") {
      alertMsg = "XSS Injection script block `<script>alert('malicious')</script>` on complaint input.";
      actionStr = "XSS Cross-Site Script Block";
    } else if (type === "SQLi") {
      alertMsg = "SQL Injection payload `SELECT * FROM users WHERE '1'='1` blocked on project search field.";
      actionStr = "SQL Injection Mitigated";
    } else if (type === "BruteForce") {
      alertMsg = "Brute-force attack detection: 25 attempts in 10 seconds from Single IP.";
      actionStr = "Brute Force Threshold Triggered";
    }

    setSecurityMetrics(prev => ({
      ...prev,
      attackCount: prev.attackCount + 1,
      blockedUsersCount: prev.blockedUsersCount + 1,
      suspiciousIps: Array.from(new Set([randomIp, ...prev.suspiciousIps])),
      systemHealth: Math.max(90, prev.systemHealth - 1.5)
    }));

    const alertLog: AuditLog = {
      id: `log-sec-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: "WAF_IPS_SHIELD",
      role: UserRole.SUPER_ADMIN,
      action: actionStr,
      ip: randomIp,
      status: "Suspicious",
      details: alertMsg
    };

    setAuditLogs(prev => [alertLog, ...prev]);
  };

  const requestOtp = async (target: string, method: "email" | "sms", action: "register" | "forgot") => {
    try {
      const res = await fetch("/api/auth/otp-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, method, action })
      });
      const data = await res.json();
      if (res.ok) {
        return { success: true, message: data.message, maskedTarget: data.maskedTarget, otpCode: data.otpCode };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "Network gateway failure. Government mainframes unreachable." };
    }
  };

  const registerUserWithOtp = async (registerData: any) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData)
      });
      const data = await res.json();
      if (res.ok) {
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "Registration gateway offline." };
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password: pass,
          deviceName: navigator.userAgent.includes("Mobile") ? "Mobile Device" : "Workstation Terminal",
          browser: navigator.userAgent.split(" ").slice(-2)[0] || "Chrome",
          os: navigator.platform || "Linux",
          location: "New Delhi Municipality, India"
        })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setCurrentUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role as UserRole,
          verificationStatus: data.user.verificationStatus,
          savedProjectIds: [],
          ...data.user
        } as any);
        setActiveRoleState(data.user.role as UserRole);
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "Authentication system firewall timeout." };
    }
  };

  const loginWithMobile = async (mobile: string, otp: string) => {
    try {
      const res = await fetch("/api/auth/login-mobile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile,
          otpCode: otp,
          deviceName: navigator.userAgent.includes("Mobile") ? "Mobile Device" : "Workstation Terminal",
          browser: navigator.userAgent.split(" ").slice(-2)[0] || "Chrome",
          os: navigator.platform || "Linux",
          location: "New Delhi Municipality, India"
        })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setCurrentUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role as UserRole,
          verificationStatus: data.user.verificationStatus,
          savedProjectIds: [],
          ...data.user
        } as any);
        setActiveRoleState(data.user.role as UserRole);
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "SMS network service failure." };
    }
  };

  const loginWithGoogle = async (googleData: any) => {
    try {
      const res = await fetch("/api/auth/login-google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...googleData,
          deviceName: "Google Sign-In Session",
          browser: "Chrome Sandbox",
          os: "Cloud OS",
          location: "New Delhi, India"
        })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        setCurrentUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role as UserRole,
          verificationStatus: data.user.verificationStatus,
          savedProjectIds: [],
          ...data.user
        } as any);
        setActiveRoleState(data.user.role as UserRole);
        return { success: true, user: data.user };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "Google OAuth handshake refused by portal." };
    }
  };

  const forgotPasswordReset = async (resetData: any) => {
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resetData)
      });
      const data = await res.json();
      if (res.ok) {
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e) {
      return { success: false, error: "Authorization credentials resetting failed." };
    }
  };

  const updateProfileOnBackend = async (profileData: any) => {
    if (!token) return { success: false, error: "Unauthorized session." };
    try {
      const res = await fetch("/api/auth/profile-update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      const data = await res.json();
      if (res.ok) {
        // Refetch profile to update local state
        const resProf = await fetch("/api/auth/profile", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const prof = await resProf.json();
        setCurrentUser({
          id: prof.id,
          name: prof.name,
          email: prof.email,
          role: prof.role as UserRole,
          verificationStatus: prof.verificationStatus,
          savedProjectIds: [],
          ...prof
        } as any);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "Registry modification failed." };
    }
  };

  const fetchSessions = async () => {
    if (!token) return [];
    try {
      const res = await fetch("/api/auth/sessions", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      return res.ok ? await res.json() : [];
    } catch (e) {
      return [];
    }
  };

  const terminateSession = async (sessId: string) => {
    if (!token) return false;
    try {
      const res = await fetch("/api/auth/terminate-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ sessionId: sessId })
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  };

  const logoutAllOtherSessions = async () => {
    if (!token) return false;
    try {
      const res = await fetch("/api/auth/logout-all", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  };

  const uploadFile = async (file: File) => {
    if (!token) return { success: false, error: "Access token missing from session." };
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = (e) => reject(e);
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/files/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          originalName: file.name,
          mimeType: file.type,
          fileSize: file.size,
          data: base64
        })
      });
      const data = await res.json();
      if (res.ok) {
        return { success: true, fileId: data.fileId, downloadUrl: data.downloadUrl };
      }
      return { success: false, error: data.error };
    } catch (e: any) {
      return { success: false, error: "Sandbox file upload failed." };
    }
  };

  const clearAllData = () => {
    localStorage.removeItem("tims_active_role");
    localStorage.removeItem("tims_users");
    localStorage.removeItem("tims_projects");
    localStorage.removeItem("tims_complaints");
    localStorage.removeItem("tims_audit_logs");
    localStorage.removeItem("tims_security_metrics");
    localStorage.removeItem("tims_theme");
    localStorage.removeItem("tims_token");
    localStorage.removeItem("tims_role_change_logs");
    localStorage.removeItem("tims_user_notifications");
    
    setToken(null);
    setActiveRoleState(UserRole.SUPER_ADMIN);
    setAllUsers(INITIAL_USERS);
    setProjects(INITIAL_PROJECTS);
    setComplaints(INITIAL_COMPLAINTS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setRoleChangeLogs([
      {
        id: "rcl-1",
        userId: "u-3",
        userName: "Rajesh Kumar",
        previousRole: UserRole.CITIZEN,
        newRole: UserRole.VERIFIED_CITIZEN,
        superAdminId: "u-6",
        superAdminName: "Superintendent Admin",
        timestamp: "2026-07-01T10:14:22Z",
        reason: "Citizen completed Aadhaar biometrics validation checks at district secretariate.",
        ipAddress: "127.0.0.1"
      }
    ]);
    setUserNotifications([
      {
        id: "nt-1",
        userId: "u-3",
        title: "🛡️ National Ledger Identity Cleared",
        message: "Your profile has been upgraded to Verified Citizen following biometric authentication. Your complaints are now prioritized.",
        timestamp: "2026-07-01T10:14:22Z",
        isRead: false,
        type: "role_change",
        emailSent: true
      }
    ]);
    setSecurityMetrics({
      loginAttempts: 412,
      blockedUsersCount: 14,
      attackCount: 8,
      suspiciousIps: ["198.51.100.42", "45.22.188.9", "185.220.101.5", "89.248.165.11"],
      systemHealth: 99.4
    });
    setThemeConfig({
      primaryColor: "blue",
      roundedness: "rounded-xl",
      density: "comfortable",
      isDarkMode: false
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        projects,
        complaints,
        auditLogs,
        securityMetrics,
        themeConfig,
        activeRole,
        announcements: INITIAL_ANNOUNCEMENTS,
        setActiveRole,
        registerUser,
        loginUser,
        logoutUser,
        createComplaint,
        updateComplaintStatus,
        addComplaintInternalNote,
        createProject,
        updateProjectProgress,
        addProjectComment,
        toggleSaveProject,
        updateUserVerification,
        updateUserRole,
        updateUserStatus,
        updateUserDepartment,
        deleteUser,
        roleChangeLogs,
        userNotifications,
        dismissNotification,
        addNotification,
        addAuditLog,
        updateTheme,
        triggerSecuritySim,
        clearAllData,
        // Backend bindings
        token,
        requestOtp,
        registerUserWithOtp,
        loginWithEmail,
        loginWithMobile,
        loginWithGoogle,
        forgotPasswordReset,
        updateProfileOnBackend,
        fetchSessions,
        terminateSession,
        logoutAllOtherSessions,
        uploadFile,
        modelHistory,
        retrainModel,
        sendMessageToAssistant,
        checkDuplicate,
        fetchComplaints,
        fetchModelHistory,
        isDemoMode
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
