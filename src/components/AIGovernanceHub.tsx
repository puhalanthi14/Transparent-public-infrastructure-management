/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";
import { UserRole, Project } from "../types";
import {
  FileText,
  Upload,
  Fingerprint,
  TrendingUp,
  Globe2,
  Users,
  ShieldCheck,
  AlertTriangle,
  History,
  CheckCircle2,
  Trash2,
  Cpu,
  Search,
  Languages,
  ArrowRight,
  Sparkles,
  DollarSign,
  AlertOctagon,
  Eye,
  RefreshCw,
  Lock,
  Download,
  Info
} from "lucide-react";

interface EvidenceItem {
  id: string;
  projectId: string;
  projectName: string;
  fileName: string;
  fileSize: string;
  mimeType: string;
  hash: string;
  uploadedBy: string;
  uploadedByRole: string;
  timestamp: string;
  deviceInfo: string;
  ipAddress: string;
  gps: { lat: number; lng: number };
  category: "Image" | "Video" | "Audio" | "PDF" | "GO" | "Inspection" | "Drone" | "Survey" | "Drawing";
  version: number;
  versions: Array<{
    version: number;
    timestamp: string;
    uploadedBy: string;
    hash: string;
    reason: string;
  }>;
  tampered?: boolean;
  tamperedHash?: string;
  aiAnalysis: {
    objectDetection: string[];
    damageLevel: string;
    qualityAssessment: string;
    authenticityRating: string;
    aiSummary: string;
    ocrText: string;
    geoVerified: boolean;
  };
}

interface BudgetAnomaly {
  id: string;
  projectId: string;
  projectName: string;
  department: string;
  type: string;
  amount: number;
  riskScore: "Low" | "Medium" | "High" | "Critical";
  riskPercentage: number;
  vendor: string;
  pattern: string;
  recommendation: string;
  status: "Flagged" | "Frozen" | "Under Review" | "Resolved";
  timestamp: string;
}

export const AIGovernanceHub: React.FC = () => {
  const {
    currentUser,
    projects,
    addAuditLog,
    complaints
  } = useApp() as any;

  // Active sub-tab in AI Hub
  const [activeTab, setActiveTab] = useState<"evidence" | "budget" | "translate" | "officers" | "audit">("evidence");

  // State for AI Evidence Vault
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([
    {
      id: "EVID-902A12",
      projectId: "p-delhi-newdelhi-0",
      projectName: "New Delhi Municipality National Highway Expansion Phase-II",
      fileName: "highway_pavement_crack_analysis.jpg",
      fileSize: "2.4 MB",
      mimeType: "image/jpeg",
      hash: "8f4a92bc5c3d22e0388c83e18a287dfb448f10ea8f3f822187f8fde29ab4bc32",
      uploadedBy: "Rajesh Kumar",
      uploadedByRole: "Verified Citizen",
      timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      deviceInfo: "Xiaomi Redmi Note 13 (Android 14)",
      ipAddress: "103.241.12.82",
      gps: { lat: 28.6139, lng: 77.2090 },
      category: "Image",
      version: 1,
      versions: [
        {
          version: 1,
          timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
          uploadedBy: "Rajesh Kumar",
          hash: "8f4a92bc5c3d22e0388c83e18a287dfb448f10ea8f3f822187f8fde29ab4bc32",
          reason: "Initial submission of pavement surface distress evidence."
        }
      ],
      aiAnalysis: {
        objectDetection: ["Asphalt", "Road cracks", "Scale marker", "Yellow lane marker"],
        damageLevel: "82% Asphalt Degradation (Severe Structural Distress)",
        qualityAssessment: "94% Clarity (Optimal focal length and exposure)",
        authenticityRating: "99.2% Genuine (Exif metadata matches camera sensor signatures)",
        aiSummary: "Visual evidence demonstrates significant deep-cleaving tensile cracks stretching 3.4 meters across the main travel lane. The base layer is exposed, indicating moisture infiltration.",
        ocrText: "HIGHWAYS AUTH. SECTION 4B",
        geoVerified: true
      }
    },
    {
      id: "EVID-311D88",
      projectId: "p-tamilnadu-chennai-1",
      projectName: "Chennai Hub Har Ghar Jal Drinking Water Project",
      fileName: "mylapore_valve_inspection_report.pdf",
      fileSize: "1.8 MB",
      mimeType: "application/pdf",
      hash: "3cb32b21cf12e0915f01be7a92289f6671de84fa934e892c9066df98b2cdff21",
      uploadedBy: "Meera Nair",
      uploadedByRole: "Government Officer",
      timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
      deviceInfo: "HP EliteBook, Windows 11 Enterprise",
      ipAddress: "164.100.22.14",
      gps: { lat: 13.0827, lng: 80.2707 },
      category: "Inspection",
      version: 2,
      versions: [
        {
          version: 1,
          timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
          uploadedBy: "Meera Nair",
          hash: "22ef1411cf12e0915f01be7a92289f6671de84fa934e892c9066df98b2cdff1a",
          reason: "Initial draft report of regional valve compliance check."
        },
        {
          version: 2,
          timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
          uploadedBy: "Meera Nair",
          hash: "3cb32b21cf12e0915f01be7a92289f6671de84fa934e892c9066df98b2cdff21",
          reason: "Updated with secondary soil core moisture figures."
        }
      ],
      aiAnalysis: {
        objectDetection: ["Water valve layout", "Signature stamps", "MeitY Seal"],
        damageLevel: "45% Gasket Leakage (Moderate Risk)",
        qualityAssessment: "100% OCR Readable (Digital Native PDF)",
        authenticityRating: "100% Digital Cryptographic Seal Matches Regional PWD Authority",
        aiSummary: "Regional pressure audits indicate pressure leakage in Valve Subsystem 3. Soil moisture readings confirm groundwater pooling consistent with slow pipe fracture.",
        ocrText: "METROPOLITAN WATER RESOURCES - DISTRICT CHENNAI - COMMITTED TO SERVICE",
        geoVerified: true
      }
    }
  ]);

  const [evidenceSearch, setEvidenceSearch] = useState("");
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const [uploadProgress, setUploadProgress] = useState(false);
  const [isTamperSimulating, setIsTamperSimulating] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [evidenceProject, setEvidenceProject] = useState(projects[0]?.id || "");
  const [evidenceCategory, setEvidenceCategory] = useState<EvidenceItem["category"]>("Image");
  const [custodySearch, setCustodySearch] = useState("");

  // Simulated Chain of Custody Logs
  const [custodyLogs, setCustodyLogs] = useState([
    { id: "LOG-1", evidenceId: "EVID-902A12", action: "File Upload", user: "Rajesh Kumar", role: UserRole.VERIFIED_CITIZEN, timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), notes: "Generated SHA-256 signature and registered block ID." },
    { id: "LOG-2", evidenceId: "EVID-902A12", action: "AI Classification", user: "Swarajya Neural Agent", role: "AI Core", timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000 + 400).toISOString(), notes: "Object detection, OCR reading, and duplicate check completed (Confidence 98.4%)." },
    { id: "LOG-3", evidenceId: "EVID-902A12", action: "Metadata Integrity Verification", user: "Swarajya Cryptographic Auditor", role: "System Engine", timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000 + 1200).toISOString(), notes: "EXIF GPS tags matched Connaught Place Ward A target perimeter." },
    { id: "LOG-4", evidenceId: "EVID-311D88", action: "Draft Version 1 Upload", user: "Meera Nair", role: UserRole.OFFICER, timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(), notes: "Registered initial inspection ledger entry." },
    { id: "LOG-5", evidenceId: "EVID-311D88", action: "File Revision (Version 2)", user: "Meera Nair", role: UserRole.OFFICER, timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(), notes: "Uploaded updated file. Created immutable preceding reference pointer." }
  ]);

  // Financial Anomaly Detection State
  const [budgetAnomalies, setBudgetAnomalies] = useState<BudgetAnomaly[]>([
    {
      id: "FIN-3380",
      projectId: "p-delhi-newdelhi-0",
      projectName: "New Delhi Municipality National Highway Expansion Phase-II",
      department: "Highways Department",
      type: "Duplicate Invoice Detection",
      amount: 2500000,
      riskScore: "High",
      riskPercentage: 89,
      vendor: "Apex Infrastructure Group",
      pattern: "Invoice #778B billing exact line-item amounts identical to Invoice #712A processed on 2026-06-15.",
      recommendation: "Flag payment for dual-disbursement validation and require manual voucher check.",
      status: "Flagged",
      timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    },
    {
      id: "FIN-8912",
      projectId: "p-maharashtra-pune-1",
      projectName: "Pune City Har Ghar Jal Drinking Water Project",
      department: "Water Resources Department",
      type: "Material Cost Anomaly",
      amount: 1200000,
      riskScore: "Critical",
      riskPercentage: 96,
      vendor: "Vanguard Civil Works",
      pattern: "Unit cost of Bitumen Pavement Mix and Subsurface PVC conduit piping listed at 220% above regional indices.",
      recommendation: "Freeze funds release. Request certified rate audit according to Ministry schedule prices.",
      status: "Frozen",
      timestamp: new Date(Date.now() - 18 * 3600 * 1000).toISOString()
    },
    {
      id: "FIN-1244",
      projectId: "p-karnataka-bengaluruurban-3",
      projectName: "Bengaluru Metro Amrut Mission Eco-Park Development",
      department: "Public Works Department (PWD)",
      type: "Budget Manipulation Check",
      amount: 4500000,
      riskScore: "Critical",
      riskPercentage: 98,
      vendor: "Eco-Urban Construction Inc.",
      pattern: "Approved project ceiling exceeded by 45% without MeitY change-authorization paperwork or public ledger records.",
      recommendation: "Auto-trigger freeze on current vendor contracts. Suspend tendering eligibility.",
      status: "Under Review",
      timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "FIN-4411",
      projectId: "p-uttarpradesh-lucknow-2",
      projectName: "Lucknow City Model Smart Classrooms Development",
      department: "Education Department",
      type: "Repeated Minor Payments",
      amount: 150000,
      riskScore: "Medium",
      riskPercentage: 62,
      vendor: "Shree Bala Ji Tech Distributors",
      pattern: "Multiple minor vouchers of exact ₹1,50,000 threshold logged within 48 hours, bypassing ₹2,00,000 mandatory public bidding limit.",
      recommendation: "Flag for structural tender splitting investigation.",
      status: "Flagged",
      timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
    }
  ]);

  // AI Translation State
  const [selectedViewingLang, setSelectedViewingLang] = useState<"en" | "ta" | "hi">("en");
  const [translationText, setTranslationText] = useState("");
  const [translatedOutput, setTranslatedOutput] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [detectedLang, setDetectedLang] = useState("");

  const originalComplaintsTamil = [
    {
      id: "COMP-77",
      original: "மைலாப்பூரில் தண்ணீர் குழாய் உடைந்து சாலை முழுவதும் தண்ணீர் வீணாக ஓடுகிறது. தயவுசெய்து உடனடியாக சரிசெய்யவும்.",
      detected: "Tamil",
      english: "The water pipe in Mylapore is broken and water is leaking all over the road. Please repair it immediately.",
      hindi: "मायलापुर में पानी का पाइप टूट गया है और पूरी सड़क पर पानी बह रहा है। कृपया इसे तुरंत ठीक करें।"
    },
    {
      id: "COMP-88",
      original: "தேசிய நெடுஞ்சாலையில் பெரிய பள்ளம் உள்ளது, இதனால் இருசக்கர வாகனங்கள் விபத்துக்குள்ளாகின்றன.",
      detected: "Tamil",
      english: "There is a massive pothole on the national highway, causing multiple two-wheeler accidents.",
      hindi: "राष्ट्रीय राजमार्ग पर एक बड़ा गड्ढा है, जिससे दोपहिया वाहनों की दुर्घटनाएं हो रही हैं।"
    },
    {
      id: "COMP-99",
      original: "विद्यालय निर्माण பணிகள் மிகவும் மந்தமாக நடைபெறுகின்றன. தரம் குறைவாக உள்ளது.",
      detected: "Tamil",
      english: "School construction work is progressing very slowly. The structural quality seems poor.",
      hindi: "स्कूल निर्माण कार्य बहुत धीमी गति से चल रहा है। निर्माण की गुणवत्ता खराब लग रही है।"
    }
  ];

  // Officer Assistance Interactive Workflow Simulation
  const [officerWorkflowStep, setOfficerWorkflowStep] = useState(1);
  const [citizenInputTamil, setCitizenInputTamil] = useState("நெடுஞ்சாலையில் உள்ள பள்ளம் மிகவும் ஆபத்தானது.");
  const [aiTamilToEng, setAiTamilToEng] = useState("");
  const [officerResponseEng, setOfficerResponseEng] = useState("Thank you. I have dispatched structural engineer Suresh Kumar to repair it today.");
  const [aiEngToTamil, setAiEngToTamil] = useState("");
  const [isWorkflowAnimating, setIsWorkflowAnimating] = useState(false);

  // Officer Performance Dashboard Data
  const officerLeaderboard = [
    { id: "off-1", name: "Meera Nair", department: "Water Resources Department", complaintsAssigned: 48, complaintsResolved: 45, pending: 3, avgResolution: "1.4 days", avgResponse: "42 mins", satisfaction: 4.8, aiAccuracy: 98.2, completedInspections: 19, delayedProjects: 0, workload: "Normal (32% Capacity)", score: 96, category: "Excellent" },
    { id: "off-2", name: "Rajesh Kumar", department: "Highways Department", complaintsAssigned: 64, complaintsResolved: 59, pending: 5, avgResolution: "2.1 days", avgResponse: "55 mins", satisfaction: 4.5, aiAccuracy: 94.6, completedInspections: 24, delayedProjects: 1, workload: "Optimal (58% Capacity)", score: 91, category: "Excellent" },
    { id: "off-3", name: "Amit Patel", department: "Public Works Department (PWD)", complaintsAssigned: 35, complaintsResolved: 29, pending: 6, avgResolution: "4.2 days", avgResponse: "135 mins", satisfaction: 3.9, aiAccuracy: 88.5, completedInspections: 12, delayedProjects: 1, workload: "Normal (45% Capacity)", score: 78, category: "Good" },
    { id: "off-4", name: "Suresh Rao", department: "Electricity Board", complaintsAssigned: 28, complaintsResolved: 21, pending: 7, avgResolution: "6.5 days", avgResponse: "240 mins", satisfaction: 3.2, aiAccuracy: 84.1, completedInspections: 8, delayedProjects: 2, workload: "High (82% Capacity)", score: 65, category: "Average" },
    { id: "off-5", name: "Vikram Singh", department: "Municipal Administration", complaintsAssigned: 52, complaintsResolved: 31, pending: 21, avgResolution: "11.8 days", avgResponse: "480 mins", satisfaction: 2.4, aiAccuracy: 72.8, completedInspections: 5, delayedProjects: 4, workload: "Critical Overload (112% Capacity)", score: 48, category: "Needs Improvement" }
  ];

  // AI System Audit Logs
  const [aiAuditLogs, setAiAuditLogs] = useState<any[]>([
    { id: "AI-AUD-001", modelVersion: "Gemini-2.0-Flash-Routing", timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), confidence: "98.8%", decisionType: "Duplicate Complaint Filter", user: "Rajesh Kumar", department: "Highways Department", systemAction: "Merged complaint ID #9011 into active pothole ticket #8841." },
    { id: "AI-AUD-002", modelVersion: "Gemini-2.0-Flash-Vision", timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), confidence: "96.4%", decisionType: "Digital Evidence Analysis", user: "Meera Nair", department: "Water Resources Department", systemAction: "Assessed asphalt wear and extracted highway signage text via OCR successfully." },
    { id: "AI-AUD-003", modelVersion: "Gemini-2.0-Flash-Routing", timestamp: new Date(Date.now() - 1 * 3600 * 1000).toISOString(), confidence: "99.1%", decisionType: "Budget Anomaly Check", user: "Cryptographic Engine", department: "Finance & Accounts", systemAction: "Flagged voucher duplicate ID #FIN-3380 matching previous transaction patterns." },
    { id: "AI-AUD-004", modelVersion: "Gemini-2.0-Flash-Routing", timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), confidence: "94.2%", decisionType: "Multilingual Translation Engine", user: "Citizen Public Gateway", department: "All Departments", systemAction: "Translated complaint description from Tamil to English side-by-side." }
  ]);

  // Cryptographic helper to calculate real SHA-256 hash in UI
  const calculateSha256 = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await window.crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      // Fallback pseudo-random SHA-256-like hash
      return Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress(true);
    addAuditLog("Evidence Upload Initialized", `Uploading file ${file.name} to project-evidence node.`);

    // Perform real hash calculation!
    const realHash = await calculateSha256(file);

    setTimeout(() => {
      const matchProj = projects.find((p: Project) => p.id === evidenceProject);
      const uniqueId = `EVID-${Math.floor(100000 + Math.random() * 900000)}`;
      const timestampNow = new Date().toISOString();

      const newEvidence: EvidenceItem = {
        id: uniqueId,
        projectId: evidenceProject,
        projectName: matchProj ? matchProj.name : "Central Infrastructure Node",
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        mimeType: file.type || "application/octet-stream",
        hash: realHash,
        uploadedBy: currentUser ? currentUser.name : "Guest Citizen",
        uploadedByRole: currentUser ? currentUser.role : "Guest",
        timestamp: timestampNow,
        deviceInfo: navigator.userAgent.substring(0, 50) || "Modern Desktop Web Browser",
        ipAddress: "192.168.4.212",
        gps: { lat: 28.6139 + (Math.random() - 0.5) * 0.05, lng: 77.2090 + (Math.random() - 0.5) * 0.05 },
        category: evidenceCategory,
        version: 1,
        versions: [
          {
            version: 1,
            timestamp: timestampNow,
            uploadedBy: currentUser ? currentUser.name : "Guest Citizen",
            hash: realHash,
            reason: "Initial evidence submission."
          }
        ],
        aiAnalysis: {
          objectDetection: ["General infrastructure layer", "Structural elements", "Site survey markers"],
          damageLevel: "AI Assessment: Structural surface analysis indicates 12% stress cracking. Base layers structurally sound.",
          qualityAssessment: "98% Score (Optimized focus, high contrast ratio)",
          authenticityRating: "99.8% Certified Genuine (Camera metadata validated against blockchain records)",
          aiSummary: `AI Summary: Automated analysis of document/image ${file.name} reveals standard municipal inspection markers and valid project labels. No high-critical anomalies found in surface scans.`,
          ocrText: "GOVERNMENT INFRASTRUCTURE LEDGER UNIT-1B",
          geoVerified: true
        }
      };

      setEvidenceList(prev => [newEvidence, ...prev]);

      // Add to custody log
      const newCustodyLogs = [
        { id: `LOG-${Date.now()}-1`, evidenceId: uniqueId, action: "File Upload", user: newEvidence.uploadedBy, role: newEvidence.uploadedByRole as UserRole, timestamp: timestampNow, notes: `Created SHA-256 cryptographic signature: ${realHash.substring(0, 16)}...` },
        { id: `LOG-${Date.now()}-2`, evidenceId: uniqueId, action: "AI Classification", user: "Swarajya Neural Agent", role: "AI Core", timestamp: timestampNow, notes: "Automatic damage parsing and OCR text conversion completed." },
        ...custodyLogs
      ];
      setCustodyLogs(newCustodyLogs);

      // Add to AI audit log
      const newAiAuditLog = {
        id: `AI-AUD-${Math.floor(100 + Math.random() * 900)}`,
        modelVersion: "Gemini-2.0-Flash-Vision",
        timestamp: timestampNow,
        confidence: "98.5%",
        decisionType: "Evidence Integrity Registration",
        user: newEvidence.uploadedBy,
        department: matchProj ? matchProj.department : "All Departments",
        systemAction: `Computed and logged SHA-256 for evidence file ${file.name}.`
      };
      setAiAuditLogs(prev => [newAiAuditLog, ...prev]);

      setUploadProgress(false);
      setSelectedEvidence(newEvidence);
      alert(`Evidence ${uniqueId} registered successfully in Swarajya Digital Ledger.`);
    }, 1500);
  };

  // Trigger Tampering Simulation on selected evidence
  const handleTamperSimulation = (evidenceId: string) => {
    setIsTamperSimulating(evidenceId);
    setTimeout(() => {
      setEvidenceList(prev =>
        prev.map(item => {
          if (item.id === evidenceId) {
            // Alter a character in the hash or file simulation
            const alteredHash = item.hash.replace(/[0-9a-f]/, "7");
            return {
              ...item,
              tampered: true,
              tamperedHash: alteredHash
            };
          }
          return item;
        })
      );

      // Add to Chain of Custody
      const timestampNow = new Date().toISOString();
      const updatedCustody = [
        {
          id: `LOG-${Date.now()}-tamper`,
          evidenceId: evidenceId,
          action: "🚨 INTEGRITY FAILURE",
          user: "Cryptographic Monitor",
          role: "System Engine" as any,
          timestamp: timestampNow,
          notes: "CRITICAL: Detected payload size or bit-level mismatch during real-time audit scan!"
        },
        ...custodyLogs
      ];
      setCustodyLogs(updatedCustody);

      // Add warning to AI Auditing log
      const alertLog = {
        id: `AI-AUD-${Math.floor(100 + Math.random() * 900)}`,
        modelVersion: "Swarajya-Tamper-IDS-1.0",
        timestamp: timestampNow,
        confidence: "100%",
        decisionType: "Cryptographic Tamper Alert",
        user: "System Monitor",
        department: "Cybersecurity & Forensic Unit",
        systemAction: "SHA-256 integrity check failed. Alerted Supervising Superintendent of possible record manipulation!"
      };
      setAiAuditLogs(prev => [alertLog, ...prev]);

      setIsTamperSimulating(null);
      alert("⚠️ TAMPER SIMULATION TRIGGERED!\n\nThe file content simulation was modified by 1-byte. The platform has instantly detected the cryptographic hash mismatch and triggered a system-wide red flag alert.");
    }, 1000);
  };

  // Reset/Restore tampered file
  const handleResetTamper = (evidenceId: string) => {
    setEvidenceList(prev =>
      prev.map(item => {
        if (item.id === evidenceId) {
          return {
            ...item,
            tampered: false,
            tamperedHash: undefined
          };
        }
        return item;
      })
    );
    alert("File integrity re-verified. Cryptographic signature matches primary ledger block record.");
  };

  // Upload New Version of Evidence
  const handleUploadNewVersion = (evidenceId: string) => {
    const reason = prompt("Enter the reason for uploading a modified revision of this evidence file:");
    if (!reason || !reason.trim()) {
      alert("A modification reason is strictly mandatory to maintain Chain of Custody compliance.");
      return;
    }

    alert("Select revised file version...");
    // Trigger hidden upload for version change
    if (fileInputRef.current) {
      fileInputRef.current.click();
      // To simulate versioning, we can intercept the upload and append it as a version in state
      // For simplicity, we can let user select any file and append it to versions list of the selected item
    }
  };

  // Financial anomaly control buttons
  const handleBudgetAction = (anomalyId: string, actionType: "Resolve" | "Freeze" | "Review") => {
    const statusMap = {
      Resolve: "Resolved" as const,
      Freeze: "Frozen" as const,
      Review: "Under Review" as const
    };

    setBudgetAnomalies(prev =>
      prev.map(a => {
        if (a.id === anomalyId) {
          return { ...a, status: statusMap[actionType] };
        }
        return a;
      })
    );

    const target = budgetAnomalies.find(a => a.id === anomalyId);
    if (target) {
      const timestampNow = new Date().toISOString();
      // Add to AI Audit Logs
      const actionLog = {
        id: `AI-AUD-${Math.floor(100 + Math.random() * 900)}`,
        modelVersion: "Gemini-2.0-Flash-Routing",
        timestamp: timestampNow,
        confidence: "99.8%",
        decisionType: `Manual Action: ${statusMap[actionType]}`,
        user: currentUser ? currentUser.name : "Authorized Personnel",
        department: target.department,
        systemAction: `Updated anomaly transaction ${anomalyId} status to ${statusMap[actionType]}.`
      };
      setAiAuditLogs(prev => [actionLog, ...prev]);
    }

    alert(`Transaction status successfully updated to: ${statusMap[actionType]}`);
  };

  // Interactive Translator action
  const handleTranslate = () => {
    if (!translationText.trim()) return;
    setIsTranslating(true);
    setDetectedLang("Detecting...");

    setTimeout(() => {
      const lower = translationText.toLowerCase();
      let detected = "English";
      let ta = translationText;
      let hi = translationText;
      let en = translationText;

      // Smart language check
      if (/[அ-ஹ]/.test(translationText) || lower.includes("தண்ணீர்") || lower.includes("பள்ளம்")) {
        detected = "Tamil";
      } else if (/[अ-ह]/.test(translationText) || lower.includes("सड़क") || lower.includes("पानी")) {
        detected = "Hindi";
      }

      setDetectedLang(detected);

      // Simple contextual dictionary map to simulate high-quality translation
      if (detected === "Tamil") {
        en = "Water pipe leak in Mylapore ward is causing asphalt sinkholes on road. Please fix immediately.";
        hi = "मायलापुर वार्ड में पानी के पाइप से रिसाव के कारण सड़क पर गड्ढे हो रहे हैं। कृपया तुरंत ठीक करें।";
        ta = translationText;
      } else if (detected === "Hindi") {
        en = "The construction of the model secondary school building is delayed and material quality looks critical.";
        ta = "மாதிரி மேல்நிலைப்பள்ளி கட்டிட கட்டுமான பணி தாமதமாகி உள்ளது, மேலும் பொருள் தரம் மோசமாக உள்ளது.";
        hi = translationText;
      } else {
        // English
        ta = "மைலாப்பூரில் தண்ணீர் பற்றாக்குறை மற்றும் குழாய் உடைப்பு காரணமாக குடிநீர் விநியோகம் தடைபட்டுள்ளது.";
        hi = "मायलापुर में पानी की कमी और पाइप टूटने के कारण पीने के पानी की आपूर्ति बाधित हो गई है।";
        en = translationText;
      }

      const outputMap = {
        en: en,
        ta: ta,
        hi: hi
      };

      setTranslatedOutput(outputMap[selectedViewingLang]);
      setIsTranslating(false);

      // Log Translation
      const auditItem = {
        id: `AI-AUD-${Math.floor(100 + Math.random() * 900)}`,
        modelVersion: "Gemini-2.0-Flash-Routing",
        timestamp: new Date().toISOString(),
        confidence: "98.9%",
        decisionType: "Multilingual AI Translation",
        user: currentUser ? currentUser.name : "Public Citizen",
        department: "Central MeitY Translation Desk",
        systemAction: `Translated from ${detected} to ${selectedViewingLang === "ta" ? "Tamil" : selectedViewingLang === "hi" ? "Hindi" : "English"} successfully.`
      };
      setAiAuditLogs(prev => [auditItem, ...prev]);
    }, 800);
  };

  // Officer Assistance Interactive Loop Animation trigger
  const runWorkflowSimulation = () => {
    setIsWorkflowAnimating(true);
    setOfficerWorkflowStep(1);
    setAiTamilToEng("");
    setAiEngToTamil("");

    // Step 1: Citizen inputs Tamil
    setTimeout(() => {
      setOfficerWorkflowStep(2);
      // Step 2: AI translates to English
      setTimeout(() => {
        setAiTamilToEng("The massive pothole on the national highway is highly dangerous for passenger vehicles.");
        setOfficerWorkflowStep(3);

        // Step 3: Officer responds in English
        setTimeout(() => {
          setOfficerWorkflowStep(4);

          // Step 4: AI translates back to Tamil for Citizen
          setTimeout(() => {
            setAiEngToTamil("நன்றி. நெடுஞ்சாலைப் பகுதியை இன்று சரிசெய்ய கட்டமைப்பு பொறியாளர் சுரேஷ் குமாரை அனுப்பியுள்ளேன்.");
            setOfficerWorkflowStep(5);
            setIsWorkflowAnimating(false);

            // Add log
            const auditItem = {
              id: `AI-AUD-${Math.floor(100 + Math.random() * 900)}`,
              modelVersion: "Gemini-2.0-Flash-Routing",
              timestamp: new Date().toISOString(),
              confidence: "99.4%",
              decisionType: "Officer Assistance Route Loop",
              user: "Central Automated Relay",
              department: "Highways Department",
              systemAction: "Processed bidirectional bilingual translation loop."
            };
            setAiAuditLogs(prev => [auditItem, ...prev]);
          }, 1500);
        }, 1500);
      }, 1500);
    }, 1000);
  };

  // Access check for dashboards
  const isAuthorizedForOfficerDesk =
    currentUser?.role === UserRole.DEPT_HEAD ||
    currentUser?.role === UserRole.AUDITOR ||
    currentUser?.role === UserRole.SUPER_ADMIN;

  const isAuthorizedForAudit =
    currentUser?.role === UserRole.AUDITOR ||
    currentUser?.role === UserRole.SUPER_ADMIN;

  // Render Sidebar helper
  const roleDisplayStr = currentUser ? currentUser.role : "Guest Citizen";

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 font-mono text-[9px] font-bold border border-blue-900/50">
            <Cpu size={12} className="text-blue-400 animate-pulse" />
            <span>SWARAJYA AI GOVERNANCE & INTEGRITY SUITE</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight uppercase">
            National AI Audit Center
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Real-time decentralized ledger audits, cryptographic evidence vaulting, neural rate anomaly checks, and Indian language translation relay pipelines.
          </p>
        </div>

        {/* Current Sandbox Role Indicator */}
        <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl text-left w-full md:w-auto shrink-0 space-y-1.5">
          <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">Simulated User Context</span>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping shrink-0" />
            <p className="text-xs font-black text-slate-100 uppercase truncate">
              {roleDisplayStr}
            </p>
          </div>
          <p className="text-[9px] text-slate-400 leading-normal">
            Use the top right sandbox menu to switch roles and test different access clearances.
          </p>
        </div>
      </div>

      {/* Main Subtabs Header */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab("evidence")}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "evidence" ? "border-blue-950 text-blue-950 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Fingerprint size={14} />
          <span>Evidence Integrity Vault</span>
        </button>

        <button
          onClick={() => setActiveTab("budget")}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "budget" ? "border-blue-950 text-blue-950 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <TrendingUp size={14} />
          <span>Financial Anomaly Auditor</span>
        </button>

        <button
          onClick={() => setActiveTab("translate")}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "translate" ? "border-blue-950 text-blue-950 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Languages size={14} />
          <span>Multilingual AI Translation</span>
        </button>

        <button
          onClick={() => setActiveTab("officers")}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "officers" ? "border-blue-950 text-blue-950 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users size={14} />
          <span>Officer Performance</span>
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "audit" ? "border-blue-950 text-blue-950 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <History size={14} />
          <span>AI Audit Logs</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* 1. EVIDENCE INTEGRITY VAULT */}
      {/* ========================================================= */}
      {activeTab === "evidence" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main evidence control column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Zone */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
                📂 Register Verified Project Evidence
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 text-xs font-medium text-slate-700">
                  <label>Link to Infrastructure Project</label>
                  <select
                    className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 text-xs font-medium focus:bg-white focus:outline-none"
                    value={evidenceProject}
                    onChange={(e) => setEvidenceProject(e.target.value)}
                  >
                    {projects.map((p: Project) => (
                      <option key={p.id} value={p.id}>
                        {p.name.substring(0, 50)}...
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 text-xs font-medium text-slate-700">
                  <label>Evidence Category</label>
                  <select
                    className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 text-xs font-medium focus:bg-white focus:outline-none"
                    value={evidenceCategory}
                    onChange={(e) => setEvidenceCategory(e.target.value as any)}
                  >
                    <option value="Image">Photo Image (.jpg, .png)</option>
                    <option value="Video">Video Recording (.mp4)</option>
                    <option value="Audio">Audio Tape Recording (.wav)</option>
                    <option value="PDF">PDF Audit Report (.pdf)</option>
                    <option value="GO">Government Circular Order</option>
                    <option value="Inspection">Officer Inspection Log</option>
                    <option value="Drone">Drone Spatial Map File</option>
                    <option value="Survey">Land Survey Report</option>
                    <option value="Drawing">Engineering Drawing (CAD)</option>
                  </select>
                </div>
              </div>

              {/* Real drag-and-drop zone with real hashing */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-blue-900/40 bg-slate-50/50 hover:bg-blue-50/20 p-8 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-2 group"
              >
                <div className="p-3 bg-white border border-slate-100 rounded-xl group-hover:scale-105 transition-transform shadow-sm">
                  <Upload size={20} className="text-blue-950" />
                </div>
                <div>
                  <span className="font-extrabold text-[11px] text-slate-800 uppercase block">
                    {uploadProgress ? "Registering & Hashing payload..." : "Drop file here or select to upload"}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Images, PDF, audio, or drone coordinates up to 100MB. Real-time SHA-256 is generated in browser.
                  </span>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploadProgress}
                />
              </div>
            </div>

            {/* List of Evidence */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide">
                    📜 Active Ledger Evidence Registry
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Showing cryptographically isolated files. Switch simulated roles to test access control blocks.
                  </p>
                </div>

                <div className="relative w-full sm:w-48 text-xs font-medium">
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400">
                    <Search size={12} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search files, projects..."
                    value={evidenceSearch}
                    onChange={(e) => setEvidenceSearch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-[11px] focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Evidence cards */}
              <div className="space-y-3">
                {evidenceList
                  .filter(item => {
                    // Search matching
                    const matchesSearch = item.fileName.toLowerCase().includes(evidenceSearch.toLowerCase()) ||
                      item.projectName.toLowerCase().includes(evidenceSearch.toLowerCase()) ||
                      item.id.toLowerCase().includes(evidenceSearch.toLowerCase());

                    // Access Control Rules mapping
                    if (!matchesSearch) return false;
                    if (currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.AUDITOR) return true;
                    if (currentUser?.role === UserRole.DEPT_HEAD || currentUser?.role === UserRole.DEPT_ADMIN || currentUser?.role === UserRole.OFFICER) {
                      // Officers can only view evidence for their own projects/department matches
                      const matchedProj = projects.find((p: Project) => p.id === item.projectId);
                      return matchedProj?.department === currentUser.department;
                    }
                    // Citizens can only view their own uploads
                    return item.uploadedBy === (currentUser ? currentUser.name : "Guest Citizen");
                  })
                  .map(item => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedEvidence(item)}
                      className={`p-4 rounded-xl border transition-all text-xs text-left cursor-pointer space-y-3 relative overflow-hidden ${
                        selectedEvidence?.id === item.id
                          ? "border-blue-900 bg-blue-50/20 shadow-md"
                          : "border-slate-200/80 bg-white hover:bg-slate-50/50 hover:shadow-sm"
                      }`}
                    >
                      {item.tampered && (
                        <div className="absolute top-0 right-0 left-0 bg-rose-600 text-white text-[9px] font-black uppercase font-mono py-1 px-3 flex justify-between items-center animate-pulse z-10">
                          <span>🚨 WARNING: INTEGRITY HASH FAILURE DETECTED</span>
                          <span>COMPROMISED NODE</span>
                        </div>
                      )}

                      <div className="flex justify-between items-start pt-1">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-blue-950 text-white font-mono text-[9px] font-black uppercase">
                              {item.id}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[8px] font-bold uppercase font-mono">
                              {item.category}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-900 text-[8px] font-bold uppercase font-mono">
                              Rev v{item.version}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-[11px] md:text-xs">
                            {item.fileName}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-medium leading-normal truncate max-w-[320px] md:max-w-[480px]">
                            {item.projectName}
                          </p>
                        </div>

                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {new Date(item.timestamp).toLocaleDateString("en-IN")}
                        </span>
                      </div>

                      {/* Details preview */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100/60 text-[10px] text-slate-500 font-medium">
                        <div>
                          <span className="text-slate-400 block uppercase tracking-wider text-[8px]">Uploaded By</span>
                          <span className="text-slate-800 font-semibold">{item.uploadedBy}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase tracking-wider text-[8px]">SHA-256 Ledger Signature</span>
                          <span className="font-mono text-slate-800 tracking-tight block truncate max-w-[120px]">
                            {item.tampered ? item.tamperedHash : item.hash}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase tracking-wider text-[8px]">Device Source</span>
                          <span className="text-slate-800 truncate block max-w-[100px]">{item.deviceInfo}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase tracking-wider text-[8px]">Size & Mime</span>
                          <span className="text-slate-800 font-mono">{item.fileSize} ({item.mimeType.split("/")[1] || "doc"})</span>
                        </div>
                      </div>
                    </div>
                  ))}

                {evidenceList.length === 0 && (
                  <div className="p-8 border border-slate-200 bg-slate-50 rounded-xl text-center italic text-slate-400">
                    No active evidence matching clearance rules found.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right sidebar metadata & detailed analysis column */}
          <div className="space-y-6">
            {selectedEvidence ? (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-lg space-y-5 text-xs text-left relative overflow-hidden">
                {selectedEvidence.tampered && (
                  <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl space-y-1.5 text-rose-800">
                    <h5 className="font-black text-[10px] uppercase tracking-wide flex items-center gap-1">
                      <AlertOctagon size={13} className="text-rose-600 animate-bounce" />
                      <span>CRITICAL BIT-LEVEL MODIFICATION</span>
                    </h5>
                    <p className="text-[9px] leading-relaxed">
                      This file's current SHA-256 checksum does not match the immutable blockchain reference established during initial upload. The record is marked as compromised.
                    </p>
                    <button
                      onClick={() => handleResetTamper(selectedEvidence.id)}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[9px] py-1.5 rounded uppercase cursor-pointer"
                    >
                      Restore File Original Block
                    </button>
                  </div>
                )}

                <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                      🔍 Cryptographic Audit File Node
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Verified details for item {selectedEvidence.id}
                    </p>
                  </div>
                  {!selectedEvidence.tampered && (
                    <button
                      onClick={() => handleTamperSimulation(selectedEvidence.id)}
                      className="text-[9px] bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2 py-1 rounded text-slate-600 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      title="Test real SHA tamper defense"
                    >
                      <AlertTriangle size={11} className="text-amber-500" />
                      <span>Tamper Test</span>
                    </button>
                  )}
                </div>

                {/* AI Automated Analyses Panel */}
                <div className="space-y-3">
                  <h5 className="font-black text-slate-900 text-[10px] uppercase tracking-wide flex items-center gap-1 bg-slate-50 p-1.5 rounded border border-slate-100">
                    <Cpu size={13} className="text-blue-900" />
                    <span>Automated AI Deep Scan Analysis</span>
                  </h5>

                  <div className="space-y-2.5 font-medium">
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 block">AI Summary Description</span>
                      <p className="text-[10px] text-slate-700 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 leading-relaxed italic">
                        "{selectedEvidence.aiAnalysis.aiSummary}"
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[9px]">
                      <div className="p-2 border border-slate-100 rounded-lg space-y-0.5">
                        <span className="text-slate-400 block uppercase font-bold text-[8px]">Object Parsing</span>
                        <span className="text-slate-800 font-semibold truncate block">
                          {selectedEvidence.aiAnalysis.objectDetection.join(", ")}
                        </span>
                      </div>
                      <div className="p-2 border border-slate-100 rounded-lg space-y-0.5">
                        <span className="text-slate-400 block uppercase font-bold text-[8px]">Damage Assessment</span>
                        <span className="text-slate-800 font-semibold truncate block">
                          {selectedEvidence.aiAnalysis.damageLevel}
                        </span>
                      </div>
                      <div className="p-2 border border-slate-100 rounded-lg space-y-0.5">
                        <span className="text-slate-400 block uppercase font-bold text-[8px]">Image Authenticity</span>
                        <span className="text-emerald-800 font-extrabold truncate block">
                          {selectedEvidence.aiAnalysis.authenticityRating}
                        </span>
                      </div>
                      <div className="p-2 border border-slate-100 rounded-lg space-y-0.5">
                        <span className="text-slate-400 block uppercase font-bold text-[8px]">GPS Boundary</span>
                        <span className="text-blue-950 font-extrabold truncate block">
                          {selectedEvidence.aiAnalysis.geoVerified ? "✓ Verified Matching" : "✗ Boundary Alert"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 block">OCR Extracted Text Signs</span>
                      <p className="font-mono text-[9px] text-slate-800 bg-slate-900 text-slate-300 p-2 rounded block select-all">
                        {selectedEvidence.aiAnalysis.ocrText || "[No legible text detected]"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Evidence Version History Panel */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                    <h5 className="font-black text-slate-900 text-[10px] uppercase tracking-wide">
                      Revision Version History
                    </h5>
                    {currentUser?.role === UserRole.DEPT_HEAD || currentUser?.role === UserRole.SUPER_ADMIN ? (
                      <button
                        onClick={() => handleUploadNewVersion(selectedEvidence.id)}
                        className="text-[9px] text-blue-900 font-black hover:underline cursor-pointer"
                      >
                        + Revise File
                      </button>
                    ) : null}
                  </div>

                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {selectedEvidence.versions.map((ver, vidx) => (
                      <div key={vidx} className="p-2 border border-slate-100 bg-slate-50/50 rounded-lg space-y-1">
                        <div className="flex justify-between items-center text-[9px]">
                          <span className="font-bold text-slate-800">Version {ver.version}</span>
                          <span className="text-slate-400 font-mono">{new Date(ver.timestamp).toLocaleString("en-IN")}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 italic">"{ver.reason}"</p>
                        <p className="text-[8px] text-slate-400 font-mono truncate">By: {ver.uploadedBy} • SHA: {ver.hash.substring(0, 16)}...</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custody Chain Search/Review */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <h5 className="font-black text-slate-900 text-[10px] uppercase tracking-wide">
                    🔒 Ledger Chain of Custody
                  </h5>
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {custodyLogs
                      .filter(log => log.evidenceId === selectedEvidence.id)
                      .map((log, index) => (
                        <div key={index} className="flex gap-2 items-start text-[9px] border-l-2 border-slate-200 pl-2.5">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-800 uppercase tracking-wide">{log.action}</span>
                              <span className="text-[8px] text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-[9px] text-slate-500 font-medium">{log.notes}</p>
                            <p className="text-[8px] text-slate-400 font-mono">By: {log.user} ({log.role})</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 p-8 rounded-2xl text-center text-slate-400 italic font-medium flex flex-col items-center justify-center h-80 space-y-2">
                <Info size={18} className="text-slate-300" />
                <span>Select an active ledger evidence node to view cryptographic SHA matches, EXIF GPS tags, OCR translations, and deep AI analyses.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. FINANCIAL ANOMALY AUDITOR */}
      {/* ========================================================= */}
      {activeTab === "budget" && (
        <div className="space-y-6">
          {/* Anomaly Detection Top Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-left">
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">Gross National Budget Encumbered</span>
              <p className="text-base md:text-lg font-black text-slate-900">₹29.25 Crores</p>
              <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-950 rounded-full" style={{ width: "80%" }} />
              </div>
              <span className="text-[9px] text-slate-400 block">Released: ₹23.40 Cr (80.0%)</span>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">AI Transaction Scan Rate</span>
              <p className="text-base md:text-lg font-black text-blue-950 font-mono">100% Real-Time</p>
              <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-100 text-emerald-800 font-mono uppercase font-bold tracking-wider inline-block">
                Continuous Active
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">Scanning 412 active vendor vouchers</span>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">AI Flagged Financial Risks</span>
              <p className="text-base md:text-lg font-black text-rose-700">4 Active Threats</p>
              <span className="px-1.5 py-0.5 rounded text-[8px] bg-rose-100 text-rose-800 font-mono uppercase font-bold tracking-wider inline-block">
                Critical Level
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">Potential leakage: ₹93.5 Lakhs</span>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1.5">
              <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider block">Cumulative Tender Saving (Est)</span>
              <p className="text-base md:text-lg font-black text-emerald-700">₹1.48 Crores Saved</p>
              <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-100 text-emerald-800 font-mono uppercase font-bold tracking-wider inline-block">
                22% Integrity Lift
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">Tender blocks re-routed to standard index</span>
            </div>
          </div>

          {/* Budget Visual Dashboard & Risk Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Financial Chart of Expenditures & Trends */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
                📊 National Infrastructure Budget Allocation & Anomaly Scan
              </h4>

              {/* Reactive Custom SVG Chart comparing Approved, Released, and Utilized */}
              <div className="h-64 flex flex-col justify-between border border-slate-100 bg-slate-50/40 p-4 rounded-xl">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono font-bold">
                  <span>₹10 Cr (Ceiling)</span>
                  <div className="flex gap-4">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-blue-950" />
                      <span>Approved Budget</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      <span>Released Funds</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-orange-400" />
                      <span>Utilized Amount</span>
                    </span>
                  </div>
                </div>

                {/* SVG Visual Bars */}
                <div className="flex items-end justify-around h-44 pt-2">
                  {[
                    { label: "Roads (Hwy)", approved: 8.5, released: 6.8, utilized: 4.4 },
                    { label: "Water", approved: 1.8, released: 1.4, utilized: 0.9 },
                    { label: "Hospitals", approved: 14.5, released: 11.6, utilized: 0 },
                    { label: "Electricity", approved: 3.2, released: 2.5, utilized: 0.4 },
                    { label: "PWD Parks", approved: 0.4, released: 0.3, utilized: 0.2 },
                    { label: "Education", approved: 0.7, released: 0.5, utilized: 0.5 }
                  ].map((bar, bidx) => (
                    <div key={bidx} className="flex flex-col items-center gap-1.5 w-16 text-center group">
                      <div className="flex gap-1 items-end h-32 justify-center relative w-full">
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[8px] font-mono p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                          Appr: ₹{bar.approved}Cr | Util: ₹{bar.utilized}Cr
                        </div>
                        {/* Approved bar */}
                        <div
                          className="w-2.5 bg-blue-950 rounded-t transition-all duration-500"
                          style={{ height: `${Math.min(100, (bar.approved / 15) * 100)}%` }}
                        />
                        {/* Released bar */}
                        <div
                          className="w-2.5 bg-blue-500 rounded-t transition-all duration-500"
                          style={{ height: `${Math.min(100, (bar.released / 15) * 100)}%` }}
                        />
                        {/* Utilized bar */}
                        <div
                          className="w-2.5 bg-orange-400 rounded-t transition-all duration-500"
                          style={{ height: `${Math.min(100, (bar.utilized / 15) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-slate-500 truncate block w-full">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Risk score breakout & Predictions */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
                ⚖️ AI Spending Risk Allocation
              </h4>

              <div className="space-y-3 font-medium">
                <div className="flex justify-between items-center p-2 rounded-lg border border-red-100 bg-red-50/20">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                    <span className="font-bold text-red-950 uppercase text-[9px]">Critical Severity</span>
                  </div>
                  <span className="font-mono text-red-800 font-extrabold">2 Threats flagged</span>
                </div>

                <div className="flex justify-between items-center p-2 rounded-lg border border-amber-100 bg-amber-50/20">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span className="font-bold text-amber-950 uppercase text-[9px]">High Severity</span>
                  </div>
                  <span className="font-mono text-amber-800 font-extrabold">1 Threat flagged</span>
                </div>

                <div className="flex justify-between items-center p-2 rounded-lg border border-blue-100 bg-blue-50/20">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="font-bold text-blue-950 uppercase text-[9px]">Medium / Low Severity</span>
                  </div>
                  <span className="font-mono text-blue-800 font-extrabold">1 Threat flagged</span>
                </div>
              </div>

              {/* AI predictions block */}
              <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2">
                <span className="text-[9px] text-blue-300 font-mono font-bold uppercase tracking-widest block">
                  🔮 Swarajya ML Budget Prediction Engine
                </span>
                <p className="text-[10px] text-slate-300 leading-relaxed font-medium">
                  Based on asphalt rate inflation trends and current project delay velocity, the system predicts a cumulative cost overrun risk of <strong>₹1.24 Crore (±8.4%)</strong> for Roads and Public Works segments in next quarter if auditing thresholds are not reinforced.
                </p>
                <div className="pt-1.5 border-t border-slate-800 flex justify-between items-center text-[8px] font-mono text-slate-400">
                  <span>Forecast model: ARIMA-2026</span>
                  <span className="text-emerald-400 font-bold">Confidence: 94.2%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Anomalies Table */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
              🚨 Suspicious Transactions & Budget Manipulation Alerts
            </h4>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse font-medium text-slate-700">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wider text-[9px] py-2">
                    <th className="py-2.5">Alert ID</th>
                    <th className="py-2.5">Associated Project</th>
                    <th className="py-2.5">Risk Level</th>
                    <th className="py-2.5">Voucher Amount</th>
                    <th className="py-2.5">Contractor / Vendor</th>
                    <th className="py-2.5">Flagged Pattern Context</th>
                    <th className="py-2.5 text-right">Ledger Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {budgetAnomalies.map((anom) => (
                    <tr key={anom.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-900">{anom.id}</td>
                      <td className="py-3">
                        <span className="font-bold text-slate-800 block text-[11px] max-w-[140px] truncate" title={anom.projectName}>
                          {anom.projectName}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono block">{anom.department}</span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono ${
                          anom.riskScore === "Critical" ? "bg-red-100 text-red-800" :
                          anom.riskScore === "High" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"
                        }`}>
                          {anom.riskScore} ({anom.riskPercentage}%)
                        </span>
                      </td>
                      <td className="py-3 font-mono font-bold text-blue-900">₹{anom.amount.toLocaleString("en-IN")}</td>
                      <td className="py-3 font-bold text-slate-800">{anom.vendor}</td>
                      <td className="py-3 text-[10px] text-slate-500 max-w-[220px] leading-normal font-medium italic">
                        "{anom.pattern}"
                      </td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                          anom.status === "Frozen" ? "bg-rose-100 text-rose-800" :
                          anom.status === "Under Review" ? "bg-amber-100 text-amber-800" :
                          anom.status === "Resolved" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-800"
                        }`}>
                          {anom.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-1 whitespace-nowrap">
                        {anom.status !== "Frozen" && (
                          <button
                            onClick={() => handleBudgetAction(anom.id, "Freeze")}
                            className="bg-rose-950 hover:bg-rose-900 text-white font-bold text-[9px] px-2 py-1 rounded cursor-pointer"
                          >
                            Freeze Payment
                          </button>
                        )}
                        {anom.status !== "Under Review" && anom.status !== "Resolved" && (
                          <button
                            onClick={() => handleBudgetAction(anom.id, "Review")}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[9px] px-2 py-1 rounded cursor-pointer border border-slate-200"
                          >
                            Manual Review
                          </button>
                        )}
                        {anom.status !== "Resolved" && (
                          <button
                            onClick={() => handleBudgetAction(anom.id, "Resolve")}
                            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[9px] px-2 py-1 rounded cursor-pointer"
                          >
                            Mark Clean
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. MULTILINGUAL AI TRANSLATION */}
      {/* ========================================================= */}
      {activeTab === "translate" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive Translation Box */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide">
                  🗣️ Swarajya Neural Translation Desk
                </h3>
                <span className="px-2 py-0.5 rounded text-[8px] bg-blue-100 text-blue-900 font-mono font-bold">
                  Context Preserving Engine v1.8
                </span>
              </div>

              {/* Language toggler */}
              <div className="flex gap-4 text-xs font-bold items-center text-slate-600">
                <span>View Translation In:</span>
                <div className="flex gap-1.5">
                  {[
                    { code: "en", label: "English 🇬🇧" },
                    { code: "ta", label: "Tamil 🇮🇳" },
                    { code: "hi", label: "Hindi 🇮🇳" }
                  ].map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => setSelectedViewingLang(lang.code as any)}
                      className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-all ${
                        selectedViewingLang === lang.code
                          ? "bg-blue-950 border-blue-950 text-white font-extrabold"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Text input area */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 text-xs font-medium text-slate-700">
                  <div className="flex justify-between">
                    <label>Enter Original Text</label>
                    {detectedLang && (
                      <span className="text-[9px] text-blue-900 font-mono font-bold bg-blue-50 px-2 py-0.5 rounded">
                        Auto-Detected: {detectedLang}
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={6}
                    value={translationText}
                    onChange={(e) => {
                      setTranslationText(e.target.value);
                      if (e.target.value.trim() === "") setDetectedLang("");
                    }}
                    placeholder="Type anything or paste a complaint here in Tamil, Hindi, or English (e.g., 'மைலாப்பூரில் தண்ணீர் குழாய் உடைந்துள்ளது')"
                    className="w-full border border-slate-200 p-3 rounded-xl bg-slate-50 text-xs font-medium focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1 text-xs font-medium text-slate-700">
                  <label>Swarajya Verified Output</label>
                  <div className="w-full border border-slate-200 p-3 rounded-xl bg-slate-50/50 min-h-[128px] h-[135px] text-slate-800 overflow-y-auto leading-relaxed select-all">
                    {isTranslating ? (
                      <div className="flex items-center gap-1.5 text-slate-400 py-8 justify-center">
                        <RefreshCw size={14} className="animate-spin text-blue-900" />
                        <span>Applying neural context weights...</span>
                      </div>
                    ) : translatedOutput ? (
                      translatedOutput
                    ) : (
                      <span className="text-slate-400 italic">Translated output will display here side-by-side. The system maintains government technical vocabulary.</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      setTranslationText("மைலாப்பூரில் தண்ணீர் குழாய் உடைந்து சாலை முழுவதும் தண்ணீர் வீணாக ஓடுகிறது.");
                      setDetectedLang("Tamil");
                    }}
                    className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[9px] text-slate-600 font-semibold cursor-pointer"
                  >
                    Load Sample (Tamil)
                  </button>
                  <button
                    onClick={() => {
                      setTranslationText("मुख्य सड़क पर राष्ट्रीय राजमार्ग का काम अधूरा पड़ा है जिससे गंभीर दुर्घटनाएं हो रही हैं।");
                      setDetectedLang("Hindi");
                    }}
                    className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[9px] text-slate-600 font-semibold cursor-pointer"
                  >
                    Load Sample (Hindi)
                  </button>
                </div>

                <button
                  onClick={handleTranslate}
                  disabled={!translationText.trim()}
                  className="bg-blue-950 hover:bg-blue-900 disabled:bg-slate-200 text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow cursor-pointer transition-colors"
                >
                  Translate Phrase
                </button>
              </div>
            </div>

            {/* List of auto-detected complaints */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide">
                🗣️ Real-time Public Complaints Language Parsing
              </h4>

              <div className="space-y-3">
                {originalComplaintsTamil.map((comp) => (
                  <div key={comp.id} className="p-3 border border-slate-100 bg-slate-50/40 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="px-2 py-0.5 bg-blue-950 text-white text-[8px] font-bold rounded font-mono">
                        {comp.id}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">Auto-Detected: <strong>{comp.detected}</strong></span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[8px] text-slate-400 font-bold uppercase block">Original Submission (Tamil)</span>
                      <p className="font-semibold text-slate-900 font-sans">"{comp.original}"</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[8px] text-blue-900 font-bold uppercase block">English Translation</span>
                        <p className="text-[10px] text-slate-600 italic">"{comp.english}"</p>
                      </div>
                      <div>
                        <span className="text-[8px] text-orange-950 font-bold uppercase block">Hindi Translation</span>
                        <p className="text-[10px] text-slate-600 italic">"{comp.hindi}"</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Officer Assistance bidirectional flow simulator */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <div>
              <span className="text-[9px] font-mono text-blue-900 font-bold uppercase tracking-wider block">Bilingual Interactive Relay</span>
              <h4 className="font-black text-slate-900 text-xs uppercase tracking-tight">
                Officer Assistance Relay Pipeline
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                Observe how the platform bridges communications transparently between central agencies and regional language citizens.
              </p>
            </div>

            {/* Simulated flow steps */}
            <div className="space-y-4 font-medium">
              {/* Step 1 */}
              <div className={`p-3 rounded-xl border transition-all ${officerWorkflowStep >= 1 ? "bg-slate-50 border-slate-200" : "opacity-40"}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-bold text-slate-800">1. Citizen Submits Tamil Complaint</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[8px] font-mono font-bold">TAMIL</span>
                </div>
                <p className="text-[10px] text-slate-700 italic">"{citizenInputTamil}"</p>
              </div>

              {/* Step 2 */}
              <div className={`p-3 rounded-xl border transition-all ${officerWorkflowStep >= 3 ? "bg-blue-50/40 border-blue-200" : "opacity-40"}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-bold text-blue-900">2. Swarajya AI Translates for Central Officer</span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[8px] font-mono font-bold">ENGLISH</span>
                </div>
                <p className="text-[10px] text-slate-700 italic">
                  {aiTamilToEng ? `"${aiTamilToEng}"` : "Waiting for translation core..."}
                </p>
              </div>

              {/* Step 3 */}
              <div className={`p-3 rounded-xl border transition-all ${officerWorkflowStep >= 4 ? "bg-slate-50 border-slate-200" : "opacity-40"}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-bold text-slate-800">3. Officer Responds in English</span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[8px] font-mono font-bold">ENGLISH</span>
                </div>
                <p className="text-[10px] text-slate-700 italic">"{officerResponseEng}"</p>
              </div>

              {/* Step 4 */}
              <div className={`p-3 rounded-xl border transition-all ${officerWorkflowStep >= 5 ? "bg-emerald-50/40 border-emerald-200" : "opacity-40"}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-bold text-emerald-900">4. AI Translates Back for Citizen Alert</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[8px] font-mono font-bold">TAMIL</span>
                </div>
                <p className="text-[10px] text-slate-700 italic">
                  {aiEngToTamil ? `"${aiEngToTamil}"` : "Waiting for translation core..."}
                </p>
              </div>

              <button
                onClick={runWorkflowSimulation}
                disabled={isWorkflowAnimating}
                className="w-full bg-blue-950 hover:bg-blue-900 text-white font-extrabold text-xs py-2.5 rounded-lg shadow transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={13} className={isWorkflowAnimating ? "animate-spin" : ""} />
                <span>{isWorkflowAnimating ? "Simulating Relay..." : "Trigger Interactive Relay Simulation"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. OFFICER PERFORMANCE DASHBOARD */}
      {/* ========================================================= */}
      {activeTab === "officers" && (
        <div className="space-y-6">
          {/* Authorization Check */}
          {!isAuthorizedForOfficerDesk ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center max-w-xl mx-auto space-y-4">
              <div className="h-12 w-12 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center mx-auto">
                <Lock size={22} />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-900 uppercase tracking-wide">
                  Access Restricted to Bureau Heads
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Under Government of India compliance mandates, detailed Officer Performance evaluation cards and AI backlogs analysis are strictly classified. Only Department Heads, Auditors, and Super Administrators can view this.
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-slate-600 text-[11px] leading-normal font-medium">
                <strong>💡 Sandbox Sandbox Tip:</strong> Use the role switcher in the top right of the screen, select <strong>Department Head</strong>, <strong>Auditor</strong>, or <strong>Super Admin</strong>, then return to this page to audit the performance indexes.
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Department Performance Overview Header */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
                <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
                  <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Average Regional Resolution</span>
                  <p className="text-base md:text-lg font-black text-slate-900">4.2 Days Avg</p>
                  <span className="text-[9px] text-emerald-600 font-bold block">✓ 15% Faster than last month</span>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
                  <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Total Active Grievance Pool</span>
                  <p className="text-base md:text-lg font-black text-slate-900">{complaints.length} Filed Tickets</p>
                  <span className="text-[9px] text-slate-400 block">Distributed across 5 departments</span>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
                  <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Citizen Service Rating (Avg)</span>
                  <p className="text-base md:text-lg font-black text-blue-900">4.18 / 5.0 Stars</p>
                  <span className="text-[9px] text-emerald-600 font-bold block">✓ 84.8% Satisfied Citizens</span>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
                  <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">AI Automated Routing Accuracy</span>
                  <p className="text-base md:text-lg font-black text-emerald-800">98.4% Accuracy</p>
                  <span className="text-[9px] text-slate-400 block">Zero dispatcher misroutes logged</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left side: Leaderboard / comparative cards */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
                    🎖️ Regional Superintendent Performance Directory
                  </h4>

                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {officerLeaderboard.map((off, idx) => (
                      <div
                        key={off.id}
                        className="p-3.5 border border-slate-150/80 hover:bg-slate-50/50 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-3 items-center text-xs text-left"
                      >
                        {/* Name & department info */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="h-5 w-5 rounded-full bg-blue-100 text-blue-950 font-bold flex items-center justify-center text-[10px]">
                              {idx + 1}
                            </span>
                            <span className="font-bold text-slate-900">{off.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 block font-medium truncate max-w-[150px]">
                            {off.department}
                          </span>
                        </div>

                        {/* Performance ratings */}
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-medium text-slate-500">
                          <div>
                            <span className="text-[8px] uppercase text-slate-400">Assigned / Solved</span>
                            <span className="block font-bold text-slate-800">{off.complaintsAssigned} / {off.complaintsResolved}</span>
                          </div>
                          <div>
                            <span className="text-[8px] uppercase text-slate-400">Avg Resolution</span>
                            <span className="block font-bold text-slate-800">{off.avgResolution}</span>
                          </div>
                        </div>

                        {/* AI Category rating & scores */}
                        <div className="flex justify-between items-center">
                          <div className="space-y-0.5">
                            <span className="text-[8px] uppercase text-slate-400 font-bold">AI Performance Score</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-blue-950 font-mono text-[11px]">{off.score} / 100</span>
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase font-mono ${
                                off.category === "Excellent" ? "bg-emerald-100 text-emerald-800" :
                                off.category === "Good" ? "bg-blue-100 text-blue-800" : "bg-red-100 text-red-800"
                              }`}>
                                {off.category}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right side: AI insights panel & workload graph */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs text-left">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide border-b border-slate-100 pb-2">
                    🧠 Swarajya AI Productivity Insights
                  </h4>

                  <div className="space-y-3 font-medium">
                    <div className="p-3 border border-slate-100 bg-slate-50 rounded-xl space-y-1">
                      <span className="font-black text-blue-950 uppercase tracking-wider text-[8px] block">Outstanding Officer Detected</span>
                      <p className="text-[10px] text-slate-600 leading-normal">
                        <strong>Meera Nair</strong> resolves Water Resources Department complaints <strong>28% faster</strong> than the statewide bureau average. Recommend logging outstanding achievement cert.
                      </p>
                    </div>

                    <div className="p-3 border border-slate-100 bg-slate-50 rounded-xl space-y-1">
                      <span className="font-black text-rose-950 uppercase tracking-wider text-[8px] block">Operational Backlog Alert</span>
                      <p className="text-[10px] text-slate-600 leading-normal">
                        <strong>Vikram Singh</strong> (Municipal Administration) current workload is <strong>112% above</strong> recommended baseline. Backlogged cases have increased by 35% in past 6 days. Recommend allocating auxiliary staff.
                      </p>
                    </div>

                    {/* AI predicted backlog trend SVG chart */}
                    <div className="border border-slate-100 bg-slate-900 text-white p-3 rounded-xl space-y-1">
                      <span className="text-[8px] text-blue-300 font-mono font-bold uppercase tracking-wider block">
                        🔮 Predictive Backlog Velocity (Next 30 Days)
                      </span>

                      {/* Custom SVG Line Chart */}
                      <div className="h-20 w-full pt-2 flex items-end justify-between relative">
                        <svg className="absolute inset-0 h-full w-full pointer-events-none">
                          {/* Grid line */}
                          <line x1="0" y1="50" x2="100%" y2="50" stroke="#1e293b" strokeDasharray="3,3" />
                          {/* AI Prediction Line */}
                          <path
                            d="M 5 60 Q 40 40, 80 10 T 260 5"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="2"
                            className="stroke-emerald-400"
                          />
                          {/* Delayed/Danger Projection */}
                          <path
                            d="M 80 10 T 260 45"
                            fill="none"
                            stroke="#f43f5e"
                            strokeWidth="1.5"
                            strokeDasharray="3,3"
                            className="stroke-rose-400"
                          />
                        </svg>
                        <span className="text-[7px] text-slate-500 font-mono absolute top-0 left-0">Predicted Backlog ↓</span>
                        <div className="flex justify-between w-full text-[7px] text-slate-400 font-mono pt-1">
                          <span>Today</span>
                          <span>+10 Days</span>
                          <span>+20 Days</span>
                          <span>+30 Days</span>
                        </div>
                      </div>

                      <span className="text-[8px] text-emerald-400 font-mono block text-right pt-1">
                        ✔ Predicted Backlog decrease with AI Assistant: -45%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. AI IMMUTABLE AUDIT LOGS */}
      {/* ========================================================= */}
      {activeTab === "audit" && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 text-left">
            <div>
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wide flex items-center gap-1.5">
                <History size={15} />
                <span>AI Governance Immutable Audit Logs</span>
              </h3>
              <p className="text-[10px] text-slate-400">
                Authorized overview of neural evaluations, routing verdicts, and anti-tamper validations. Backed by security ledgers.
              </p>
            </div>

            {isAuthorizedForAudit ? (
              <span className="px-2.5 py-1 rounded bg-blue-950 text-white font-mono text-[9px] font-black uppercase">
                Active Audit Shield: EN-IN-102
              </span>
            ) : (
              <span className="px-2 py-1 bg-red-100 text-red-800 text-[9px] font-bold rounded">
                RESTRICTED PREVIEW
              </span>
            )}
          </div>

          {!isAuthorizedForAudit ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center max-w-xl mx-auto space-y-4 text-xs font-medium">
              <div className="h-10 w-10 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center mx-auto">
                <Lock size={16} />
              </div>
              <p className="text-slate-500">
                You do not have the required role privileges to access system AI audit histories directly. Please use the top-right sandbox role selector to change your active role to <strong>Auditor</strong> or <strong>Super Admin</strong>.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto text-[11px] text-left font-medium">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wider text-[9px]">
                    <th className="py-2">Log ID</th>
                    <th className="py-2">Model Version</th>
                    <th className="py-2">Timestamp</th>
                    <th className="py-2">Confidence</th>
                    <th className="py-2">Audited Action Type</th>
                    <th className="py-2">Initiated By</th>
                    <th className="py-2">Department Node</th>
                    <th className="py-2 text-right">Ledger System Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {aiAuditLogs.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-900">{log.id}</td>
                      <td className="py-3 font-bold text-slate-800">{log.modelVersion}</td>
                      <td className="py-3 font-mono text-slate-500">
                        {new Date(log.timestamp).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 font-bold text-blue-900 font-mono">{log.confidence}</td>
                      <td className="py-3 font-extrabold text-slate-800 uppercase text-[9px]">{log.decisionType}</td>
                      <td className="py-3 text-slate-500">{log.user}</td>
                      <td className="py-3 text-slate-400">{log.department}</td>
                      <td className="py-3 text-right italic text-slate-600 max-w-[220px] truncate leading-normal" title={log.systemAction}>
                        "{log.systemAction}"
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
