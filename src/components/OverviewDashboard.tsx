/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useApp } from "../context/AppContext";
import { ProjectStatus } from "../types";
import { motion } from "motion/react";
import {
  TrendingUp,
  Award,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building,
  CheckCircle2,
  Users,
  Briefcase,
  HelpCircle,
  FileText
} from "lucide-react";

interface OverviewDashboardProps {
  onNavigateToView: (view: string) => void;
  onSelectProject: (projectId: string) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  onNavigateToView,
  onSelectProject
}) => {
  const { projects, complaints, announcements } = useApp();

  // Aggregate Metrics
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const activeProjectsCount = projects.filter(
    (p) => p.status === ProjectStatus.IN_PROGRESS || p.status === ProjectStatus.QUALITY_INSPECTION || p.status === ProjectStatus.PLANNING || p.status === ProjectStatus.WORK_STARTED
  ).length;
  
  const completedProjectsCount = projects.filter((p) => p.status === ProjectStatus.COMPLETED).length;
  
  const totalComplaints = complaints.length;
  const resolvedComplaints = complaints.filter((c) => c.status === "Resolved").length;
  const complaintResolutionRate = totalComplaints > 0 
    ? Math.round((resolvedComplaints / totalComplaints) * 100) 
    : 100;

  // Custom formatting
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Department Aggregates for custom SVG chart
  const depts = ["Roads & Bridges", "Water Resources & Sanitation", "Power & Energy"];
  const deptData = depts.map((d) => {
    const deptProjects = projects.filter((p) => p.department === d);
    const sumBudget = deptProjects.reduce((sum, p) => sum + p.budget, 0);
    return { name: d, budget: sumBudget, count: deptProjects.length };
  });

  const maxBudget = Math.max(...deptData.map((d) => d.budget), 1);

  // Completed Showcase
  const completedShowcase = projects.filter((p) => p.status === ProjectStatus.COMPLETED).slice(0, 2);

  // Recent updates across all projects
  const recentUpdates = projects
    .flatMap((p) => p.history.map((h) => ({ ...h, projectName: p.name, projectId: p.id })))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-blue-950 to-blue-900 text-white p-6 md:p-8 rounded-2xl shadow-md border border-blue-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-2xl -ml-20 -mb-20 pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-800/60 border border-blue-700/50 text-[10px] uppercase font-mono tracking-wider font-semibold text-blue-300">
            <ShieldCheck size={12} className="text-blue-400" />
            <span>National Infrastructure Transparency Ledger v3.4</span>
          </div>
          <h2 className="text-xl md:text-3xl font-extrabold tracking-tight">
            Transparent Public Infrastructure Management System (GoI)
          </h2>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Welcome to the official, real-time national transparency ledger for public works in India. Under the GatiShakti National Master Plan, citizens can track municipal projects, review contractor licenses, inspect geotagged live updates, and log direct grievances across all 36 States and Union Territories.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigateToView("projects")}
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs px-4 py-2 rounded-lg transition-all flex items-center gap-1 shadow-md shadow-blue-900/30"
            >
              <span>Explore Projects Directory</span>
              <ArrowRight size={14} />
            </button>
            <button
              onClick={() => onNavigateToView("citizen-portal")}
              className="bg-white/10 hover:bg-white/15 text-white font-medium text-xs px-4 py-2 rounded-lg transition-all border border-white/10"
            >
              Report Local Incident
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Budget */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="p-3.5 rounded-xl bg-blue-50 text-blue-700">
            <TrendingUp size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Aggregated Budget
            </span>
            <span className="text-lg md:text-xl font-bold text-slate-900 block mt-0.5 leading-none">
              {formatCurrency(totalBudget)}
            </span>
            <span className="text-[9px] text-emerald-600 font-mono mt-1 block font-semibold">
              100% AUDITED FUNDS
            </span>
          </div>
        </div>

        {/* Card 2: Active Projects */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="p-3.5 rounded-xl bg-amber-50 text-amber-700">
            <Clock size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Active Contracts
            </span>
            <span className="text-lg md:text-xl font-bold text-slate-900 block mt-0.5 leading-none">
              {activeProjectsCount} Projects
            </span>
            <span className="text-[9px] text-slate-400 font-mono mt-1 block">
              Planning & Construction stages
            </span>
          </div>
        </div>

        {/* Card 3: Completed Projects */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Completed Projects
            </span>
            <span className="text-lg md:text-xl font-bold text-slate-900 block mt-0.5 leading-none">
              {completedProjectsCount} Handed Over
            </span>
            <span className="text-[9px] text-emerald-600 font-mono mt-1 block font-semibold">
              LIFETIME ARCHIVED VIEW
            </span>
          </div>
        </div>

        {/* Card 4: Complaint Resolution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="p-3.5 rounded-xl bg-indigo-50 text-indigo-700">
            <AlertCircle size={22} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Complaint Resolution
            </span>
            <span className="text-lg md:text-xl font-bold text-slate-900 block mt-0.5 leading-none">
              {complaintResolutionRate}% Rate
            </span>
            <span className="text-[9px] text-slate-500 font-mono mt-1 block font-semibold">
              {resolvedComplaints} of {totalComplaints} complaints solved
            </span>
          </div>
        </div>
      </div>

      {/* Analytics Visualization Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Custom SVG Budget Chart Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Department Funding Allocations
              </h3>
              <p className="text-[10px] text-slate-500">Live budget distribution metrics</p>
            </div>
            <span className="text-[9px] font-mono text-blue-700 px-2 py-0.5 bg-blue-50 rounded font-semibold">
              SECURE LEDGER
            </span>
          </div>

          <div className="space-y-4 py-2">
            {deptData.map((dept, index) => {
              const pct = Math.round((dept.budget / maxBudget) * 100);
              return (
                <div key={dept.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${index === 0 ? "bg-blue-600" : index === 1 ? "bg-emerald-600" : "bg-purple-600"}`} />
                      {dept.name}
                    </span>
                    <span className="font-mono text-slate-900">{formatCurrency(dept.budget)}</span>
                  </div>
                  {/* Progress bar container */}
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: 0.1 }}
                      className={`h-full rounded-full ${index === 0 ? "bg-blue-600" : index === 1 ? "bg-emerald-600" : "bg-purple-600"}`}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>{dept.count} contracts total</span>
                    <span>{pct}% of maximum sector allocation</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Simple Donut Metric Summary */}
          <div className="pt-2 flex justify-around gap-2 text-center border-t border-slate-100 bg-slate-50 p-3 rounded-xl">
            <div>
              <span className="text-[11px] font-bold text-slate-700 block">Roads & Bridges</span>
              <span className="text-[10px] text-slate-400 font-mono">Avg Score: 94%</span>
            </div>
            <div className="border-r border-slate-200" />
            <div>
              <span className="text-[11px] font-bold text-slate-700 block">Water Sanitation</span>
              <span className="text-[10px] text-slate-400 font-mono">Avg Score: 91%</span>
            </div>
            <div className="border-r border-slate-200" />
            <div>
              <span className="text-[11px] font-bold text-slate-700 block">Clean Energy</span>
              <span className="text-[10px] text-slate-400 font-mono">Avg Score: 88%</span>
            </div>
          </div>
        </div>

        {/* Security / System Bulletins and Live Audit Sidebar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Recent Ledger Audits
              </h3>
              <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
            </div>

            <div className="space-y-3.5">
              {recentUpdates.map((item) => (
                <div key={item.id} className="relative pl-5 border-l-2 border-slate-200 py-0.5">
                  <div className="absolute left-[-5px] top-[5px] h-2 w-2 rounded-full bg-blue-600" />
                  <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                    <span>{item.timestamp}</span>
                    <span className="text-slate-500 font-bold uppercase">{item.updatedBy}</span>
                  </div>
                  <h4
                    onClick={() => onSelectProject(item.projectId)}
                    className="text-xs font-semibold text-slate-800 hover:text-blue-700 hover:underline cursor-pointer transition-colors"
                  >
                    {item.projectName}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-snug mt-0.5">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateToView("security-dashboard")}
            className="w-full mt-4 text-center bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold py-2 rounded-lg transition-colors font-mono uppercase tracking-wider"
          >
            Review Cybersecurity Firewalls
          </button>
        </div>
      </div>

      {/* Completed Infrastructure Showcase */}
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
              <Award size={16} className="text-emerald-600" />
              Completed & Verified Showcase
            </h3>
            <p className="text-xs text-slate-500">
              Public projects completed successfully, audited, and preserved forever.
            </p>
          </div>
          <button
            onClick={() => onNavigateToView("projects")}
            className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline flex items-center gap-0.5"
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {completedShowcase.map((p) => (
            <div
              key={p.id}
              onClick={() => onSelectProject(p.id)}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all group cursor-pointer"
            >
              {/* Photo Overlay */}
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={p.images.afterUrl}
                  alt={p.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-emerald-600 text-white font-mono text-[9px] font-bold uppercase">
                  Verified Complete
                </div>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-blue-300">
                    {p.department}
                  </span>
                  <h4 className="text-xs md:text-sm font-bold leading-tight line-clamp-1">
                    {p.name}
                  </h4>
                </div>
              </div>

              {/* Data and Metrics */}
              <div className="p-4 grid grid-cols-3 gap-2 border-b border-slate-100 bg-slate-50/50">
                <div className="text-center">
                  <span className="text-[9px] text-slate-400 font-mono block uppercase">Allocated Budget</span>
                  <span className="text-xs font-bold text-slate-800 block font-mono">
                    {formatCurrency(p.budget)}
                  </span>
                </div>
                <div className="text-center border-x border-slate-200">
                  <span className="text-[9px] text-slate-400 font-mono block uppercase">Contractor</span>
                  <span className="text-xs font-bold text-slate-800 block truncate px-1">
                    {p.contractor.name}
                  </span>
                </div>
                <div className="text-center">
                  <span className="text-[9px] text-slate-400 font-mono block uppercase">Auditor Score</span>
                  <span className="text-xs font-extrabold text-blue-700 block font-mono">
                    {p.transparencyScore}/100
                  </span>
                </div>
              </div>

              {/* Slider simulation caption */}
              <div className="p-3 text-[10px] text-slate-500 flex justify-between items-center bg-white px-4">
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>Before-After images verified under audit log #TIMS-8821.</span>
                </span>
                <span className="text-blue-700 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                  View Detail <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Public Grievance Resolution Ledger */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
            <CheckCircle2 size={16} className="text-blue-900" />
            Public Grievance Transparency Ledger
          </h3>
          <p className="text-xs text-slate-500">
            Real-time tracking of citizen-reported infrastructure incidents. Closed or archived cases are moved securely to deep cold storage.
          </p>
        </div>

        {complaints.filter(c => !c.isArchived).length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-slate-400 italic text-xs">
            No active public complaints registered on the transparency ledger.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {complaints.filter(c => !c.isArchived).map(comp => (
              <div key={comp.id} className="bg-white border border-slate-200 p-4 rounded-xl space-y-3 hover:border-slate-300 transition-all text-xs">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[9px] font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                      TICKET #{comp.id}
                    </span>
                    <h4 className="font-bold text-slate-800 text-[11px] mt-1.5">
                      {comp.title}
                    </h4>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold uppercase tracking-wider ${
                    comp.status === "Resolved"
                      ? "bg-emerald-100 text-emerald-800"
                      : comp.status === "Investigation"
                      ? "bg-purple-100 text-purple-800 animate-pulse"
                      : "bg-amber-100 text-amber-800"
                  }`}>
                    {comp.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border">
                  <p><strong>Department:</strong> {comp.category}</p>
                  <p><strong>Area:</strong> {comp.location.city}, {comp.location.district}</p>
                  <p><strong>Filing Date:</strong> {comp.timestamp}</p>
                  {comp.status === "Resolved" && (
                    <p><strong>Resolved Date:</strong> {comp.resolutionDate || "Recently Solved"}</p>
                  )}
                </div>

                {comp.status === "Resolved" && comp.publicResolutionSummary && (
                  <div className="bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-100 text-[10px] text-emerald-900 leading-normal">
                    <strong>Resolution Summary:</strong> {comp.publicResolutionSummary}
                  </div>
                )}

                {/* Secure message showing privacy filter active */}
                <div className="text-[9px] text-slate-400 flex items-center gap-1 font-mono">
                  <span>🔒 Privacy Filter Active • PII, Evidence, & Officer Logs Shielded</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
