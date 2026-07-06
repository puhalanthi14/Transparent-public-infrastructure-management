/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { ProjectStatus, Project } from "../types";
import { motion } from "motion/react";
import {
  Search,
  Filter,
  MapPin,
  TrendingUp,
  Sliders,
  Calendar,
  Building2,
  Bookmark,
  Award,
  ChevronRight,
  RefreshCw,
  Gauge
} from "lucide-react";

interface ProjectSearchProps {
  onSelectProject: (projectId: string) => void;
}

export const ProjectSearch: React.FC<ProjectSearchProps> = ({ onSelectProject }) => {
  const { projects, currentUser, toggleSaveProject } = useApp();

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("ALL");
  const [selectedCity, setSelectedCity] = useState<string>("ALL");
  const [selectedWard, setSelectedWard] = useState<string>("ALL");
  const [selectedDept, setSelectedDept] = useState<string>("ALL");
  const [selectedContractor, setSelectedContractor] = useState<string>("ALL");
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(100000000); // 10 Cr default max

  // Extract unique filter assets from available project dataset
  const uniqueDistricts = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.location.district))).sort();
  }, [projects]);

  const uniqueCities = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.location.city))).sort();
  }, [projects]);

  const uniqueWards = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.location.ward))).sort();
  }, [projects]);

  const uniqueDepts = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.department))).sort();
  }, [projects]);

  const uniqueContractors = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.contractor.name))).sort();
  }, [projects]);

  // Status mapping to elegant styling
  const statusConfig: Record<ProjectStatus, { label: string; bg: string; text: string; ring: string }> = {
    [ProjectStatus.PLANNING]: { label: "Planning", bg: "bg-sky-50", text: "text-sky-700", ring: "ring-sky-600/15" },
    [ProjectStatus.AWAITING_APPROVAL]: { label: "Awaiting Approval", bg: "bg-slate-100", text: "text-slate-700", ring: "ring-slate-600/15" },
    [ProjectStatus.TENDER_PUBLISHED]: { label: "Tender Published", bg: "bg-indigo-50", text: "text-indigo-700", ring: "ring-indigo-600/15" },
    [ProjectStatus.TENDER_AWARDED]: { label: "Tender Awarded", bg: "bg-teal-50", text: "text-teal-700", ring: "ring-teal-600/15" },
    [ProjectStatus.WORK_STARTED]: { label: "Work Started", bg: "bg-orange-50", text: "text-orange-700", ring: "ring-orange-600/15" },
    [ProjectStatus.IN_PROGRESS]: { label: "In Progress", bg: "bg-amber-50", text: "text-amber-800", ring: "ring-amber-600/15" },
    [ProjectStatus.QUALITY_INSPECTION]: { label: "Quality Inspection", bg: "bg-purple-50", text: "text-purple-700", ring: "ring-purple-600/15" },
    [ProjectStatus.COMPLETED]: { label: "Completed & Verified", bg: "bg-emerald-50", text: "text-emerald-800", ring: "ring-emerald-600/15" },
    [ProjectStatus.UNDER_MAINTENANCE]: { label: "Under Maintenance", bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-600/15" },
    [ProjectStatus.DELAYED]: { label: "Delayed", bg: "bg-rose-50", text: "text-rose-700", ring: "ring-rose-600/15" },
    [ProjectStatus.ON_HOLD]: { label: "On Hold", bg: "bg-yellow-50", text: "text-yellow-800", ring: "ring-yellow-600/15" },
    [ProjectStatus.CANCELLED]: { label: "Cancelled", bg: "bg-red-50", text: "text-red-700", ring: "ring-red-600/15" },
    [ProjectStatus.ARCHIVED]: { label: "Archived Record", bg: "bg-zinc-100", text: "text-zinc-600", ring: "ring-zinc-600/15" }
  };

  // Filter Pipeline
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchQuery =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.contractor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tender.tenderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.ward.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchStatus = selectedStatus === "ALL" || p.status === selectedStatus;
      const matchDistrict = selectedDistrict === "ALL" || p.location.district === selectedDistrict;
      const matchCity = selectedCity === "ALL" || p.location.city === selectedCity;
      const matchWard = selectedWard === "ALL" || p.location.ward === selectedWard;
      const matchDept = selectedDept === "ALL" || p.department === selectedDept;
      const matchContractor = selectedContractor === "ALL" || p.contractor.name === selectedContractor;
      const matchBudget = p.budget <= maxBudgetFilter;

      return matchQuery && matchStatus && matchDistrict && matchCity && matchWard && matchDept && matchContractor && matchBudget;
    });
  }, [projects, searchQuery, selectedStatus, selectedDistrict, selectedCity, selectedWard, selectedDept, selectedContractor, maxBudgetFilter]);

  // Clean filters helper
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedStatus("ALL");
    setSelectedDistrict("ALL");
    setSelectedCity("ALL");
    setSelectedWard("ALL");
    setSelectedDept("ALL");
    setSelectedContractor("ALL");
    setMaxBudgetFilter(100000000);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Search HUD Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">
            Comprehensive Project Registry
          </h2>
          <p className="text-xs text-slate-500">
            Real-time querying interface over public works, budgets, and contractor compliance audits.
          </p>
        </div>
        <button
          onClick={resetFilters}
          className="text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 transition-colors font-mono"
        >
          <RefreshCw size={13} />
          Reset Filters
        </button>
      </div>

      {/* Query Search Bar + Status Fast Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
        {/* Row 1: Word Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search by project title, contractor agency, or tender code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all bg-slate-50"
          />
        </div>

        {/* Row 2: Status tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-2">
          <button
            onClick={() => setSelectedStatus("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedStatus === "ALL"
                ? "bg-blue-900 text-white shadow-sm font-semibold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            All Statuses ({projects.length})
          </button>
          {Object.values(ProjectStatus).map((status) => {
            const count = projects.filter((p) => p.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedStatus === status
                    ? "bg-blue-900 text-white shadow-sm font-semibold"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>

        {/* Row 3: Parametric Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 pt-1">
          {/* District Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">District</label>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Districts</option>
              {uniqueDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          {/* City Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">City / Town</label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Cities</option>
              {uniqueCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Ward Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Ward</label>
            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Wards</option>
              {uniqueWards.map((ward) => (
                <option key={ward} value={ward}>
                  {ward}
                </option>
              ))}
            </select>
          </div>

          {/* Department Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Department</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Departments</option>
              {uniqueDepts.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Contractor Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Contractor</label>
            <select
              value={selectedContractor}
              onChange={(e) => setSelectedContractor(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Builders</option>
              {uniqueContractors.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Budget Range Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">
              Max Budget: <span className="text-slate-700 font-bold">{formatCurrency(maxBudgetFilter)}</span>
            </label>
            <input
              type="range"
              min="1000000"
              max="100000000"
              step="1000000"
              value={maxBudgetFilter}
              onChange={(e) => setMaxBudgetFilter(Number(e.target.value))}
              className="w-full accent-blue-900 mt-2"
            />
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="space-y-4">
        <div className="text-xs font-mono text-slate-400">
          SHOWING <span className="text-slate-900 font-bold">{filteredProjects.length}</span> PROJECTS MATCHING CONSTRAINTS
        </div>

        {filteredProjects.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <Sliders size={36} className="mx-auto text-slate-300" />
            <h4 className="text-sm font-bold text-slate-700">No Projects Found</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Your filtered query didn't yield any records in this city. Adjust search terms or try another department.
            </p>
            <button
              onClick={resetFilters}
              className="text-xs font-bold text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              Clear filters and view all
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((proj) => {
              const statusInfo = statusConfig[proj.status] || { label: "Unknown", bg: "bg-slate-100", text: "text-slate-700", ring: "ring-slate-100" };
              const isSaved = currentUser?.savedProjectIds.includes(proj.id);
              
              return (
                <div
                  key={proj.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden hover:border-slate-300 hover:shadow transition-all"
                >
                  <div className="p-5 space-y-4">
                    {/* Header: Tag + Save */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-mono block">
                          {proj.tender.tenderNumber}
                        </span>
                        <h3
                          onClick={() => onSelectProject(proj.id)}
                          className="text-sm font-bold text-slate-900 hover:text-blue-700 hover:underline cursor-pointer leading-snug line-clamp-2 transition-colors"
                        >
                          {proj.name}
                        </h3>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0">
                        {currentUser && currentUser.role !== "Guest" && (
                          <button
                            onClick={() => toggleSaveProject(proj.id)}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isSaved
                                ? "bg-blue-50 border-blue-200 text-blue-700"
                                : "bg-white border-slate-200 text-slate-400 hover:text-slate-600"
                            }`}
                            title={isSaved ? "Saved to Profile" : "Save project"}
                          >
                            <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Metadata specs */}
                    <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-[9px] text-slate-400 font-mono block uppercase">Sector Dept</span>
                        <span className="font-semibold text-slate-700 line-clamp-1 flex items-center gap-1 mt-0.5">
                          <Building2 size={12} className="text-slate-400" />
                          {proj.department}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-mono block uppercase">Contractor Agency</span>
                        <span className="font-semibold text-slate-700 line-clamp-1 flex items-center gap-1 mt-0.5">
                          <TrendingUp size={12} className="text-slate-400" />
                          {proj.contractor.name}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-mono block uppercase">Assigned Funds</span>
                        <span className="font-bold text-slate-900 block font-mono mt-0.5">
                          {formatCurrency(proj.budget)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-mono block uppercase">Location Hub</span>
                        <span className="font-semibold text-slate-700 line-clamp-1 flex items-center gap-0.5 mt-0.5" title={`${proj.location.district}, ${proj.location.city}, ${proj.location.ward}`}>
                          <MapPin size={12} className="text-rose-500 shrink-0" />
                          {proj.location.district}, {proj.location.city}
                        </span>
                      </div>
                    </div>

                    {/* Progress slider representation */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px] font-semibold">
                        <span className="text-slate-400 uppercase tracking-wider font-mono">PHYSICAL COMPLETION</span>
                        <span className="text-slate-800 font-mono font-bold">{proj.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${proj.progress}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Footing actions */}
                  <div className="bg-slate-50 border-t border-slate-100 p-4 flex justify-between items-center text-xs">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusInfo.bg} ${statusInfo.text} ring-1 ring-inset ${statusInfo.ring}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {statusInfo.label}
                    </span>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[8px] text-slate-400 font-mono block uppercase">TRANSPARENCY</span>
                        <span className="text-xs font-black text-blue-700 font-mono">
                          {proj.transparencyScore}%
                        </span>
                      </div>
                      <button
                        onClick={() => onSelectProject(proj.id)}
                        className="bg-white hover:bg-slate-100 text-slate-700 font-bold px-3 py-1.5 border border-slate-200 rounded-lg flex items-center gap-0.5 transition-colors"
                      >
                        <span>Audit Desk</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
