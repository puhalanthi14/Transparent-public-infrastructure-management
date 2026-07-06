/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Shield,
  HelpCircle,
  Mail,
  Phone,
  MapPin,
  Send,
  Cpu,
  Database,
  Search,
  BookOpen,
  CheckCircle2,
  Lock,
  ArrowRight
} from "lucide-react";

// ==========================================
// ABOUT PLATFORM COMPONENT
// ==========================================
export const AboutPlatform: React.FC = () => {
  return (
    <div className="space-y-8 text-left">
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <span className="text-[10px] font-bold text-blue-900 tracking-widest uppercase font-mono bg-blue-50 px-2.5 py-1 rounded-full">
            GatiShakti Master Framework
          </span>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-3 uppercase tracking-tight">
            About the National Transparency Platform
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Empowering 1.4 Billion citizens with cryptographic accountability, decentralized oversight, and neural-routing governance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="p-5 border border-slate-100 bg-slate-50/50 rounded-2xl space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center font-bold">
              <Database size={20} />
            </div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Blockchain Integrity Ledger</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Every project authorization, funding release, inspection timeline, and citizen grievance is securely written to an immutable permissioned ledger. This guarantees that contract terms cannot be backdated or covertly altered.
            </p>
          </div>

          <div className="p-5 border border-slate-100 bg-slate-50/50 rounded-2xl space-y-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold">
              <Cpu size={20} />
            </div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Neural Dispatch Routing</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Using state-of-the-art Gemini LLM routing pipelines, citizen complaints are automatically validated against spatial telemetry, analyzed for duplication, and immediately dispatched to the exact supervising municipal engineer.
            </p>
          </div>

          <div className="p-5 border border-slate-100 bg-slate-50/50 rounded-2xl space-y-3">
            <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-950 flex items-center justify-center font-bold">
              <Shield size={20} />
            </div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">Whistleblower Identity Vault</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              We leverage zero-knowledge credential isolation to ensure that any whistleblower reporting corruption is structurally protected. Your PII never touches the public internet, shielded under strict central guidelines.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="font-bold text-slate-950 text-sm uppercase tracking-wide mb-3">Institutional Mandate</h3>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            The State Infrastructure Compliance Bureau operates under the administrative guidance of the Ministry of Electronics and Information Technology (MeitY) and the Central Vigilance Commission (CVC). By creating a publicly accessible audit feed, this platform aims to reduce municipal project delays by 35% and completely eliminate tender fraud.
          </p>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// FAQ COMPONENT
// ==========================================
export const FAQ: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "How does the platform ensure that contractor ratings are unbiased?",
      a: "Contractor scores are dynamically computed using mathematical audits: completed work timelines, quality index scores logged by authorized regional officers, public complaint density, and blockchain contract compliance. Ratings cannot be manually tweaked by officers.",
      category: "Audit Score"
    },
    {
      q: "What is the Whistleblower Identity Vault?",
      a: "The vault is a zero-knowledge database which stores complainant PII (such as mobile numbers, names, and exact device IPs) in isolated, dual-encrypted shards on local government databases. Even PWD officers investigating the complaints only see a masked alphanumeric code.",
      category: "Privacy"
    },
    {
      q: "What happens when Gemini AI detects a duplicate complaint?",
      a: "If the spatial coordinates and descriptive text of a new complaint match an active ticket within a 150-meter radius, the system flags it as a duplicate, linking your account to the original ticket so you receive real-time updates as it gets resolved.",
      category: "Swarajya AI"
    },
    {
      q: "Can contractors bid on tenders if their active score is below 60%?",
      a: "No. The system's automated smart-contracts lock out any bidder whose cumulative audit score drops below 60%. This ensures national assets are only managed by reliable, tested organizations.",
      category: "Tenders"
    },
    {
      q: "How does the blockchain audit viewer operate?",
      a: "Every transaction, from tender publishing to officer progress signs, creates a cryptographically signed block with SHA-256 hashes linked to preceding actions. Under our compliance guidelines, the ledger viewer permits the public to audit the exact chain of execution.",
      category: "Ledger"
    }
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.a.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 text-left">
      {/* Help Center Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] font-bold text-blue-900 tracking-widest uppercase font-mono">
            Platform Help Desk
          </span>
          <h3 className="font-black text-slate-900 text-sm md:text-base mt-1 uppercase tracking-tight">
            Frequently Asked Questions & Help Desk
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Search our central knowledge repository for guidelines on audits, whistleblower status, and ledger validations.
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search size={15} />
          </span>
          <input
            type="text"
            placeholder="Type your question (e.g. whistleblower, duplicate detection, score)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-blue-500 text-xs font-medium"
          />
        </div>
      </div>

      {/* FAQ items list */}
      <div className="space-y-3">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200/80 overflow-hidden transition-all shadow-sm"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full text-left p-4 flex justify-between items-center hover:bg-slate-50"
              >
                <div className="flex gap-2.5 items-start">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[8px] font-extrabold uppercase font-mono mt-0.5">
                    {faq.category}
                  </span>
                  <span className="font-bold text-slate-800 text-[11px] md:text-xs leading-snug">
                    {faq.q}
                  </span>
                </div>
                <span className="font-bold text-slate-400 text-sm shrink-0 ml-2">
                  {activeFaq === idx ? "−" : "+"}
                </span>
              </button>

              {activeFaq === idx && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-100 bg-slate-50/50 text-[11px] text-slate-600 leading-relaxed font-medium">
                  {faq.a}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-400 italic text-xs">
            No FAQ articles match your search parameters. Please try another search term or message our desk.
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// CONTACT COMPONENT
// ==========================================
export const ContactHelp: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "Highways Department",
    subject: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({
        name: "",
        email: "",
        department: "Highways Department",
        subject: "",
        message: ""
      });
      alert("Your official support ticket is registered. Support staff response time: < 4 hours.");
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
        <div>
          <span className="text-[10px] font-bold text-blue-900 tracking-widest uppercase font-mono">
            Support Ticket Bureau
          </span>
          <h3 className="font-black text-slate-900 text-sm md:text-base mt-1 uppercase tracking-tight">
            Initiate Official Support Ticket
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            For technical anomalies, registration errors, or system compliance inquiries, contact our tech desk.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium text-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label>Your Name</label>
              <input
                type="text"
                required
                className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                placeholder="e.g. Ramesh Kumar"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label>Registered Email</label>
              <input
                type="email"
                required
                className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                placeholder="ramesh@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label>Assigned Department</label>
              <select
                className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                <option value="Highways Department">Highways Department</option>
                <option value="Public Works Department (PWD)">Public Works Department (PWD)</option>
                <option value="Water Resources Department">Water Resources Department</option>
                <option value="Municipal Administration">Municipal Administration</option>
                <option value="General Tech Help">General System Support</option>
              </select>
            </div>
            <div className="space-y-1">
              <label>Subject Topic</label>
              <input
                type="text"
                required
                className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                placeholder="Tender block audit error / user verification delay"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label>Message / Core Inquiry Context</label>
            <textarea
              rows={4}
              required
              className="w-full border border-slate-200 p-2 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
              placeholder="Provide exact project IDs, grievance ticket numbers, and any context so our team can resolve the ticket in record time."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="bg-blue-950 text-white font-bold px-4 py-2.5 rounded-lg hover:bg-blue-900 transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Send size={13} />
            <span>{submitted ? "Filing Ticket..." : "Register Support Ticket"}</span>
          </button>
        </form>
      </div>

      {/* Side Address / Contact Block */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
        <h4 className="font-extrabold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
          Central Bureau Registry
        </h4>

        <div className="space-y-3 font-medium text-slate-600">
          <div className="flex gap-2 items-start">
            <MapPin size={16} className="text-blue-900 shrink-0" />
            <p>
              <strong>Central Office Address:</strong>
              <br />
              Electronics Niketan, 6, CGO Complex, Lodhi Road, New Delhi, Delhi 110003, India
            </p>
          </div>

          <div className="flex gap-2 items-start">
            <Phone size={16} className="text-blue-900 shrink-0" />
            <p>
              <strong>National Helpline Desk:</strong>
              <br />
              +91-11-24301700 / +91-11-24364757
            </p>
          </div>

          <div className="flex gap-2 items-start">
            <Mail size={16} className="text-blue-900 shrink-0" />
            <p>
              <strong>Official Registry Support Email:</strong>
              <br />
              platform.support@nic.in
            </p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 p-3.5 rounded-xl space-y-1 mt-4">
          <h5 className="font-bold text-blue-950 uppercase tracking-wider text-[9px]">
            🕒 SLA Response Guidelines
          </h5>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            All tickets logged through this secure panel generate a tracking cryptographic SHA index. Under CVC directives, replies are guaranteed within 4 standard hours.
          </p>
        </div>
      </div>
    </div>
  );
};
