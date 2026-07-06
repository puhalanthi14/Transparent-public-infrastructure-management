/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// --- PASSWORD HASHING (Pure SHA-256 implementation in JavaScript) ---
export function hashPassword(ascii: string): string {
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = 'length';
  let i, j;
  let result = '';

  const words: number[] = [];
  const asciiLength = ascii[lengthProperty];
  const hash = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isPrime = (n: number) => {
    for (let factor = 2; factor * factor <= n; factor++) {
      if (n % factor === 0) return false;
    }
    return true;
  };

  while (primeCounter < 64) {
    if (isPrime(primeCounter + 2)) {
      if (primeCounter < 8) {
        hash[primeCounter] = (mathPow(primeCounter + 2, 1 / 2) * maxWord) | 0;
      }
      k[primeCounter] = (mathPow(primeCounter + 2, 1 / 3) * maxWord) | 0;
      primeCounter++;
    }
  }

  ascii += '\x80';
  while ((ascii[lengthProperty] % 64) - 56) ascii += '\x00';
  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words[lengthProperty]] = (asciiLength * 8) / maxWord;
  words[words[lengthProperty]] = asciiLength * 8;

  for (let chunkStart = 0; chunkStart < words[lengthProperty]; chunkStart += 16) {
    const w = words.slice(chunkStart, chunkStart + 16);
    const oldHash = hash.slice(0);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];

      const s0 =
        ((w15 >>> 7) | (w15 << 25)) ^
        ((w15 >>> 18) | (w15 << 14)) ^
        (w15 >>> 3);
      const s1 =
        ((w2 >>> 17) | (w2 << 15)) ^
        ((w2 >>> 19) | (w2 << 13)) ^
        (w2 >>> 10);

      w[i] =
        i < 16
          ? w[i]
          : (w[i - 16] + s0 + w[i - 7] + s1) | 0;

      const a = hash[0], e = hash[4];
      const s0_h =
        ((a >>> 2) | (a << 30)) ^
        ((a >>> 13) | (a << 19)) ^
        ((a >>> 22) | (a << 10));
      const s1_h =
        ((e >>> 6) | (e << 26)) ^
        ((e >>> 11) | (e << 21)) ^
        ((e >>> 25) | (e << 7));

      const ch = (e & hash[5]) ^ (~e & hash[6]);
      const maj = (a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]);

      const temp1 = (hash[7] + s1_h + ch + k[i] + w[i]) | 0;
      const temp2 = (s0_h + maj) | 0;

      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }

    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

// --- DATABASE TYPES ---
export type UserRole =
  | 'super_admin'
  | 'auditor'
  | 'dept_admin'
  | 'dept_head'
  | 'officer'
  | 'citizen';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  roleLabel: string;
  name: string;
  department: string;
  emailVerified: boolean;
  mobileVerified: boolean;
  activeStatus: boolean;
  accountLocked: boolean;
  profileCompleted: boolean;
  profilePhoto: string;
  phone: string;
  notificationPreferences: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  securitySettings: {
    twoFactorEnabled: boolean;
    lastLogin: string;
    passwordChanged: string;
    loginAttempts: number;
  };
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved' | 'Rejected';
  citizenName: string;
  citizenEmail: string;
  assignedOfficer: string;
  assignedOfficerEmail: string;
  department: string;
  createdAt: string;
  updatedAt: string;
  comments: {
    sender: string;
    role: string;
    text: string;
    timestamp: string;
  }[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  department: string;
  budget: number;
  spent: number;
  status: 'Proposed' | 'Approved' | 'In Progress' | 'Completed' | 'Suspended';
  startDate: string;
  endDate: string;
  manager: string;
  milestones: {
    id: string;
    title: string;
    status: 'Pending' | 'Completed';
    dueDate: string;
  }[];
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  category: 'AUTH' | 'DATA' | 'SYSTEM' | 'SECURITY';
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
  ipAddress: string;
}

export interface FinancialAudit {
  id: string;
  department: string;
  allocatedBudget: number;
  actualSpent: number;
  auditRating: 'A+' | 'A' | 'B' | 'C' | 'F';
  complianceScore: number; // 0-100
  lastAudited: string;
  auditorNotes: string;
}

// --- INITIAL STORAGE PRE-POPULATION SEEDS ---
const SEED_DEPARTMENTS = [
  'Administration',
  'Auditing & Compliance',
  'Infrastructure & Public Works',
  'Sanitation & Waste Management',
  'Environmental Protection',
  'Finance & Treasury',
  'Public Health'
];

const PRE_POPULATED_ACCOUNTS: User[] = [
  {
    id: 'user_super_admin',
    email: 'superadmin@cleanstate.local',
    passwordHash: hashPassword('GovRoot@2026!'),
    role: 'super_admin',
    roleLabel: 'Super Admin',
    name: 'Chief Justice Alexander Vance',
    department: 'Administration',
    emailVerified: true,
    mobileVerified: true,
    activeStatus: true,
    accountLocked: false,
    profileCompleted: true,
    phone: '+1 (555) 901-2026',
    profilePhoto: 'SA',
    notificationPreferences: { email: true, sms: true, push: true },
    securitySettings: {
      twoFactorEnabled: false,
      lastLogin: '2026-07-05T06:12:00-07:00',
      passwordChanged: '2026-01-10T09:00:00-07:00',
      loginAttempts: 0
    }
  },
  {
    id: 'user_auditor',
    email: 'auditor@cleanstate.local',
    passwordHash: hashPassword('Audit@2026!'),
    role: 'auditor',
    roleLabel: 'Auditor',
    name: 'Auditor General Elena Rostova',
    department: 'Auditing & Compliance',
    emailVerified: true,
    mobileVerified: true,
    activeStatus: true,
    accountLocked: false,
    profileCompleted: true,
    phone: '+1 (555) 342-8811',
    profilePhoto: 'AU',
    notificationPreferences: { email: true, sms: false, push: true },
    securitySettings: {
      twoFactorEnabled: false,
      lastLogin: '2026-07-04T15:20:00-07:00',
      passwordChanged: '2026-02-15T11:30:00-07:00',
      loginAttempts: 0
    }
  },
  {
    id: 'user_dept_admin',
    email: 'deptadmin@cleanstate.local',
    passwordHash: hashPassword('DeptAdmin@2026!'),
    role: 'dept_admin',
    roleLabel: 'Department Admin',
    name: 'Director Marcus Aurel',
    department: 'Infrastructure & Public Works',
    emailVerified: true,
    mobileVerified: true,
    activeStatus: true,
    accountLocked: false,
    profileCompleted: true,
    phone: '+1 (555) 890-4422',
    profilePhoto: 'DA',
    notificationPreferences: { email: true, sms: true, push: false },
    securitySettings: {
      twoFactorEnabled: false,
      lastLogin: '2026-07-05T01:10:00-07:00',
      passwordChanged: '2026-03-01T14:15:00-07:00',
      loginAttempts: 0
    }
  },
  {
    id: 'user_dept_head',
    email: 'depthead@cleanstate.local',
    passwordHash: hashPassword('DeptHead@2026!'),
    role: 'dept_head',
    roleLabel: 'Department Head',
    name: 'Secretary Diana Prince',
    department: 'Infrastructure & Public Works',
    emailVerified: true,
    mobileVerified: true,
    activeStatus: true,
    accountLocked: false,
    profileCompleted: true,
    phone: '+1 (555) 123-4567',
    profilePhoto: 'DH',
    notificationPreferences: { email: true, sms: true, push: true },
    securitySettings: {
      twoFactorEnabled: false,
      lastLogin: '2026-07-04T10:45:00-07:00',
      passwordChanged: '2026-04-12T10:00:00-07:00',
      loginAttempts: 0
    }
  },
  {
    id: 'user_officer',
    email: 'officer@cleanstate.local',
    passwordHash: hashPassword('Officer@2026!'),
    role: 'officer',
    roleLabel: 'Government Officer',
    name: 'Inspector Ryan Reynolds',
    department: 'Infrastructure & Public Works',
    emailVerified: true,
    mobileVerified: true,
    activeStatus: true,
    accountLocked: false,
    profileCompleted: true,
    phone: '+1 (555) 987-6543',
    profilePhoto: 'GO',
    notificationPreferences: { email: false, sms: true, push: true },
    securitySettings: {
      twoFactorEnabled: false,
      lastLogin: '2026-07-05T05:30:00-07:00',
      passwordChanged: '2026-05-20T16:40:00-07:00',
      loginAttempts: 0
    }
  },
  {
    id: 'user_citizen',
    email: 'citizen@cleanstate.local',
    passwordHash: hashPassword('Citizen@2026!'),
    role: 'citizen',
    roleLabel: 'Citizen',
    name: 'Arthur Dent',
    department: 'None',
    emailVerified: true,
    mobileVerified: true,
    activeStatus: true,
    accountLocked: false,
    profileCompleted: true,
    phone: '+1 (555) 234-5678',
    profilePhoto: 'CZ',
    notificationPreferences: { email: true, sms: true, push: false },
    securitySettings: {
      twoFactorEnabled: false,
      lastLogin: '2026-07-05T06:00:00-07:00',
      passwordChanged: '2026-06-01T12:00:00-07:00',
      loginAttempts: 0
    }
  }
];

const SEED_COMPLAINTS: Complaint[] = [
  {
    id: 'COMP-2026-001',
    title: 'Severe Potholes on Main Avenue Intersection',
    description: 'There are major potholes at the intersection of Main Avenue and 4th Street. They are damaging vehicle tires and forcing cars to swerve unpredictably. Urgent repair is requested before it causes a major accident.',
    category: 'Road Repair',
    location: 'Main Avenue & 4th Street',
    status: 'In Progress',
    citizenName: 'Arthur Dent',
    citizenEmail: 'citizen@cleanstate.local',
    assignedOfficer: 'Inspector Ryan Reynolds',
    assignedOfficerEmail: 'officer@cleanstate.local',
    department: 'Infrastructure & Public Works',
    createdAt: '2026-07-01T10:30:00-07:00',
    updatedAt: '2026-07-05T05:45:00-07:00',
    comments: [
      {
        sender: 'Arthur Dent',
        role: 'Citizen',
        text: 'Filed complaint with photos of the deep cracks. This is near a school zone.',
        timestamp: '2026-07-01T10:30:00-07:00'
      },
      {
        sender: 'Director Marcus Aurel',
        role: 'Department Admin',
        text: 'Complaint routed to Infrastructure & Public Works. Assigned Inspector Ryan Reynolds.',
        timestamp: '2026-07-02T11:15:00-07:00'
      },
      {
        sender: 'Inspector Ryan Reynolds',
        role: 'Government Officer',
        text: 'Inspected site. Confirmed road damage requires immediate cold-mix patch. Scheduled asphalt truck dispatch for July 6.',
        timestamp: '2026-07-05T05:45:00-07:00'
      }
    ]
  },
  {
    id: 'COMP-2026-002',
    title: 'Missed Waste Collection in Sector 7-B',
    description: 'The green organic waste collection was missed entirely this week on Oakwood Lane. Smells are accumulating and drawing pests. Please dispatch a sanitation vehicle.',
    category: 'Sanitation',
    location: '12-34 Oakwood Lane, Sector 7-B',
    status: 'Assigned',
    citizenName: 'Sarah Jenkins',
    citizenEmail: 'sarah.j@gmail.com',
    assignedOfficer: 'Unassigned',
    assignedOfficerEmail: '',
    department: 'Sanitation & Waste Management',
    createdAt: '2026-07-04T08:00:00-07:00',
    updatedAt: '2026-07-04T14:30:00-07:00',
    comments: [
      {
        sender: 'Sarah Jenkins',
        role: 'Citizen',
        text: 'Entire block was missed. Normal trash was picked up, but organics was left.',
        timestamp: '2026-07-04T08:00:00-07:00'
      },
      {
        sender: 'System Router',
        role: 'System',
        text: 'Auto-assigned to Sanitation & Waste Management Department.',
        timestamp: '2026-07-04T14:30:00-07:00'
      }
    ]
  },
  {
    id: 'COMP-2026-003',
    title: 'Illegal Chemical Runoff in River Creek',
    description: 'Observed cloudy grey effluent discharge from the light industrial estate directly into the northern creek channel. Strong solvent-like chemical odor present.',
    category: 'Environmental Protection',
    location: 'North Creek Bridge Behind Industrial Park',
    status: 'Submitted',
    citizenName: 'Arthur Dent',
    citizenEmail: 'citizen@cleanstate.local',
    assignedOfficer: 'Unassigned',
    assignedOfficerEmail: '',
    department: 'Environmental Protection',
    createdAt: '2026-07-05T06:10:00-07:00',
    updatedAt: '2026-07-05T06:10:00-07:00',
    comments: [
      {
        sender: 'Arthur Dent',
        role: 'Citizen',
        text: 'Extremely strong odor. Took water samples.',
        timestamp: '2026-07-05T06:10:00-07:00'
      }
    ]
  }
];

const SEED_PROJECTS: Project[] = [
  {
    id: 'PROJ-2026-A1',
    name: 'Metropolitan Clean Water Initiative',
    description: 'Upgrading the municipal wastewater treatment facilities and pipeline infrastructure to ensure 100% compliant discharge and state-of-the-art biological treatment.',
    department: 'Infrastructure & Public Works',
    budget: 4500000,
    spent: 3100000,
    status: 'In Progress',
    startDate: '2025-06-01',
    endDate: '2026-12-31',
    manager: 'Director Marcus Aurel',
    milestones: [
      { id: 'M1', title: 'Phase 1: Civil foundations & layout', status: 'Completed', dueDate: '2025-11-01' },
      { id: 'M2', title: 'Phase 2: Installing high-capacity bio-reactors', status: 'Completed', dueDate: '2026-04-15' },
      { id: 'M3', title: 'Phase 3: Grid integration and final telemetry', status: 'Pending', dueDate: '2026-09-30' }
    ]
  },
  {
    id: 'PROJ-2026-A2',
    name: 'Sector 4 Green Canopy & Air-Purifying Park',
    description: 'Transforming 12 acres of decommissioned industrial yard into a bio-diverse urban forest and park, featuring local drought-resistant flora.',
    department: 'Environmental Protection',
    budget: 850000,
    spent: 820000,
    status: 'Completed',
    startDate: '2025-09-15',
    endDate: '2026-06-20',
    manager: 'Advisor Helen Thorne',
    milestones: [
      { id: 'PM1', title: 'Soil decontamination & contouring', status: 'Completed', dueDate: '2025-12-10' },
      { id: 'PM2', title: 'Tree planting & irrigation setup', status: 'Completed', dueDate: '2026-04-01' },
      { id: 'PM3', title: 'Pedestrian walks & ribbon cutting', status: 'Completed', dueDate: '2026-06-20' }
    ]
  },
  {
    id: 'PROJ-2026-A3',
    name: 'Central Avenue Smart Congestion Overpass',
    description: 'Designing and engineering an elevated smart overpass at the bottleneck highway connection to relieve heavy container truck traffic during peak morning periods.',
    department: 'Infrastructure & Public Works',
    budget: 7200000,
    spent: 250000,
    status: 'Proposed',
    startDate: '2026-10-01',
    endDate: '2028-03-15',
    manager: 'Director Marcus Aurel',
    milestones: [
      { id: 'OM1', title: 'EIA Environmental approval and layout blueprints', status: 'Pending', dueDate: '2026-11-30' },
      { id: 'OM2', title: 'Foundation piling work start', status: 'Pending', dueDate: '2027-04-01' }
    ]
  }
];

const SEED_SECURITY_LOGS: SecurityLog[] = [
  {
    id: 'LOG-7721',
    timestamp: '2026-07-05T06:30:12-07:00',
    actor: 'system@cleanstate.local',
    action: 'Nightly backups completed successfully',
    category: 'SYSTEM',
    status: 'SUCCESS',
    ipAddress: '127.0.0.1'
  },
  {
    id: 'LOG-7722',
    timestamp: '2026-07-05T06:12:00-07:00',
    actor: 'superadmin@cleanstate.local',
    action: 'Super Admin login successful',
    category: 'AUTH',
    status: 'SUCCESS',
    ipAddress: '192.168.10.45'
  },
  {
    id: 'LOG-7723',
    timestamp: '2026-07-05T06:08:44-07:00',
    actor: 'unauthorized_guest',
    action: 'Failed login attempt: Incorrect password',
    category: 'AUTH',
    status: 'FAILED',
    ipAddress: '203.0.113.88'
  },
  {
    id: 'LOG-7724',
    timestamp: '2026-07-05T05:30:00-07:00',
    actor: 'officer@cleanstate.local',
    action: 'Government Officer session restored',
    category: 'AUTH',
    status: 'SUCCESS',
    ipAddress: '192.168.10.12'
  },
  {
    id: 'LOG-7725',
    timestamp: '2026-07-04T18:15:33-07:00',
    actor: 'auditor@cleanstate.local',
    action: 'Exported Financial Audit Ledger: FY2026-Q2',
    category: 'DATA',
    status: 'SUCCESS',
    ipAddress: '192.168.10.51'
  }
];

const SEED_FINANCIAL_AUDITS: FinancialAudit[] = [
  {
    id: 'AUD-2026-01',
    department: 'Infrastructure & Public Works',
    allocatedBudget: 15500000,
    actualSpent: 11200000,
    auditRating: 'A',
    complianceScore: 94.5,
    lastAudited: '2026-06-15',
    auditorNotes: 'Excellent allocation of reserves. Main overpass project spending is tracked accurately within 2.5% of proposed milestone costs. Documentation standards met.'
  },
  {
    id: 'AUD-2026-02',
    department: 'Sanitation & Waste Management',
    allocatedBudget: 3800000,
    actualSpent: 3950000,
    auditRating: 'B',
    complianceScore: 83.2,
    lastAudited: '2026-06-22',
    auditorNotes: 'Slight deficit due to emergency equipment upgrades. Maintenance logs are somewhat behind, but capital procurement receipts are completely accounted for.'
  },
  {
    id: 'AUD-2026-03',
    department: 'Environmental Protection',
    allocatedBudget: 1900000,
    actualSpent: 1650000,
    auditRating: 'A+',
    complianceScore: 98.8,
    lastAudited: '2026-06-28',
    auditorNotes: 'Pristine bookkeeping. Digital ledger captures exact soil decontamination bids. Carbon credits verified and matched to central records perfectly.'
  }
];

// --- INITIALIZER ---
export function initializeCleanStateDB() {
  if (typeof window === 'undefined') return;

  // Initialize Users
  const existingUsersStr = localStorage.getItem('cleanstate_users');
  if (!existingUsersStr) {
    localStorage.setItem('cleanstate_users', JSON.stringify(PRE_POPULATED_ACCOUNTS));
  } else {
    // Make sure all 6 pre-populated accounts exist in the current DB, if not, add them (do not overwrite)
    try {
      const currentUsers: User[] = JSON.parse(existingUsersStr);
      let modified = false;
      PRE_POPULATED_ACCOUNTS.forEach((seedUser) => {
        const found = currentUsers.find((cu) => cu.email === seedUser.email);
        if (!found) {
          currentUsers.push(seedUser);
          modified = true;
        }
      });
      if (modified) {
        localStorage.setItem('cleanstate_users', JSON.stringify(currentUsers));
      }
    } catch (e) {
      localStorage.setItem('cleanstate_users', JSON.stringify(PRE_POPULATED_ACCOUNTS));
    }
  }

  // Initialize Complaints
  if (!localStorage.getItem('cleanstate_complaints')) {
    localStorage.setItem('cleanstate_complaints', JSON.stringify(SEED_COMPLAINTS));
  }

  // Initialize Projects
  if (!localStorage.getItem('cleanstate_projects')) {
    localStorage.setItem('cleanstate_projects', JSON.stringify(SEED_PROJECTS));
  }

  // Initialize Security Logs
  if (!localStorage.getItem('cleanstate_security_logs')) {
    localStorage.setItem('cleanstate_security_logs', JSON.stringify(SEED_SECURITY_LOGS));
  }

  // Initialize Financial Audits
  if (!localStorage.getItem('cleanstate_financial_audits')) {
    localStorage.setItem('cleanstate_financial_audits', JSON.stringify(SEED_FINANCIAL_AUDITS));
  }

  // Initialize Departments
  if (!localStorage.getItem('cleanstate_departments')) {
    localStorage.setItem('cleanstate_departments', JSON.stringify(SEED_DEPARTMENTS));
  }
}

// --- ACCESS HELPERS ---
export function getUsers(): User[] {
  try {
    return JSON.parse(localStorage.getItem('cleanstate_users') || '[]');
  } catch {
    return [];
  }
}

export function saveUsers(users: User[]) {
  localStorage.setItem('cleanstate_users', JSON.stringify(users));
}

export function getComplaints(): Complaint[] {
  try {
    return JSON.parse(localStorage.getItem('cleanstate_complaints') || '[]');
  } catch {
    return [];
  }
}

export function saveComplaints(complaints: Complaint[]) {
  localStorage.setItem('cleanstate_complaints', JSON.stringify(complaints));
}

export function getProjects(): Project[] {
  try {
    return JSON.parse(localStorage.getItem('cleanstate_projects') || '[]');
  } catch {
    return [];
  }
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem('cleanstate_projects', JSON.stringify(projects));
}

export function getSecurityLogs(): SecurityLog[] {
  try {
    return JSON.parse(localStorage.getItem('cleanstate_security_logs') || '[]');
  } catch {
    return [];
  }
}

export function addSecurityLog(actor: string, action: string, category: SecurityLog['category'], status: SecurityLog['status']) {
  const logs = getSecurityLogs();
  const newLog: SecurityLog = {
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    category,
    status,
    ipAddress: '192.168.10.' + Math.floor(2 + Math.random() * 250)
  };
  logs.unshift(newLog);
  localStorage.setItem('cleanstate_security_logs', JSON.stringify(logs.slice(0, 100))); // Keep last 100 logs
}

export function getFinancialAudits(): FinancialAudit[] {
  try {
    return JSON.parse(localStorage.getItem('cleanstate_financial_audits') || '[]');
  } catch {
    return [];
  }
}

export function saveFinancialAudits(audits: FinancialAudit[]) {
  localStorage.setItem('cleanstate_financial_audits', JSON.stringify(audits));
}

export function getDepartments(): string[] {
  try {
    return JSON.parse(localStorage.getItem('cleanstate_departments') || '[]');
  } catch {
    return [];
  }
}
