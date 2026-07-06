/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  GUEST = "Guest",
  CITIZEN = "Citizen",
  VERIFIED_CITIZEN = "Verified Citizen",
  OFFICER = "Government Officer",
  DEPT_HEAD = "Department Head",
  DEPT_ADMIN = "Department Admin",
  AUDITOR = "Auditor",
  SUPER_ADMIN = "Super Admin"
}

export enum ProjectStatus {
  PLANNING = "Planning",
  AWAITING_APPROVAL = "Awaiting Approval",
  TENDER_PUBLISHED = "Tender Published",
  TENDER_AWARDED = "Tender Awarded",
  WORK_STARTED = "Work Started",
  IN_PROGRESS = "In Progress",
  QUALITY_INSPECTION = "Quality Inspection",
  COMPLETED = "Completed",
  UNDER_MAINTENANCE = "Under Maintenance",
  DELAYED = "Delayed",
  ON_HOLD = "On Hold",
  CANCELLED = "Cancelled",
  ARCHIVED = "Archived"
}

export interface LocationHierarchy {
  country: string;
  state: string;
  district: string;
  city: string;
  ward: string;
}

export interface Contractor {
  id: string;
  name: string;
  licenseNumber: string;
  rating: number;
  completedProjects: number;
  activeProjects: number;
}

export interface TenderDetails {
  tenderNumber: string;
  publishedDate: string;
  bidOpeningDate: string;
  allocatedBudget: number;
  minimumQualification: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  type: string; // PDF, XLS, ZIP
  fileSize: string;
  uploadedAt: string;
}

export interface ProjectComment {
  id: string;
  userName: string;
  role: UserRole;
  text: string;
  timestamp: string;
  rating?: number;
}

export interface ImageState {
  beforeUrl: string;
  duringUrl: string;
  afterUrl: string;
}

export interface ProjectHistoryItem {
  id: string;
  status: ProjectStatus;
  title: string;
  description: string;
  timestamp: string;
  updatedBy: string;
}

export interface Project {
  id: string;
  name: string;
  department: string;
  budget: number; // Approved Budget
  releasedAmount: number;
  utilizedAmount: number;
  category: string;
  description: string;
  consultant: string;
  fundingSource: string;
  estimatedCost: number;
  priority: "Low" | "Medium" | "High" | "Critical";
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  contractor: Contractor;
  tender: TenderDetails;
  startDate: string;
  endDate: string; // Expected Completion Date
  gpsLocation: { lat: number; lng: number; address: string };
  progress: number; // 0 to 100
  documents: ProjectDocument[];
  images: ImageState;
  comments: ProjectComment[];
  complaintsCount: number;
  history: ProjectHistoryItem[];
  transparencyScore: number; // 0 to 100
  location: LocationHierarchy;
  status: ProjectStatus;
  cancelledReason?: string;
  cancelledApprovingAuthority?: string;
  cancelledDate?: string;
  archivedDate?: string;
  archivedReason?: string;
}

export interface Complaint {
  id: string;
  citizenName: string;
  citizenEmail: string;
  citizenMobile?: string;
  citizenId?: string; // CTZ-8F4A92
  title: string;
  description: string;
  category: string; // e.g. Highways Department, Public Works Department (PWD)
  projectId?: string; // linked project
  location: LocationHierarchy;
  photoUrl?: string;
  status: "Submitted" | "Verified" | "Assigned" | "Investigation" | "Resolved" | "Closed" | "Pending" | "Approved" | "In Progress" | "Rejected";
  timestamp: string;
  logs: { status: string; note: string; timestamp: string; author?: string }[];
  internalNotes?: { id: string; note: string; timestamp: string; author: string; department: string }[];
  publicResolutionSummary?: string;
  resolutionDate?: string;
  isArchived?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  verificationStatus: "Unverified" | "Pending" | "Verified";
  department?: string;
  savedProjectIds: string[];
  citizenId?: string;
  mobile?: string;
  state?: string;
  district?: string;
  city?: string;
  photoUrl?: string;
  accountStatus?: "Active" | "Suspended" | "Pending";
  lastLogin?: string;
  registrationDate?: string;
}

export interface RoleChangeLog {
  id: string;
  userId: string;
  userName: string;
  previousRole: UserRole;
  newRole: UserRole;
  superAdminId: string;
  superAdminName: string;
  timestamp: string;
  reason: string;
  ipAddress: string;
}

export interface UserNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: "role_change" | "system" | "security";
  emailSent?: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string | UserRole;
  action: string;
  ip: string;
  status: "Success" | "Failed" | "Suspicious";
  details: string;
  endpoint?: string;
  method?: string;
  attackType?: string;
  riskLevel?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

export interface SecurityMetric {
  loginAttempts: number;
  blockedUsersCount: number;
  attackCount: number;
  suspiciousIps: string[];
  systemHealth: number; // percentage
}
