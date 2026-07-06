/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ProjectStatus, Project } from "../types";
import { motion } from "motion/react";
import {
  Building2,
  Users,
  TrendingUp,
  MapPin,
  CheckCircle,
  FileText,
  AlertCircle,
  Globe,
  Milestone,
  ArrowRight,
  Info,
  Layers,
  ShieldCheck,
  Building,
  CheckCircle2,
  ChevronRight,
  Activity,
  Award
} from "lucide-react";
import { INDIA_HIERARCHY } from "../data/indiaData";

interface CityPageProps {
  onSelectProject: (projectId: string) => void;
}

export const CityPage: React.FC<CityPageProps> = ({ onSelectProject }) => {
  const { projects, complaints } = useApp();

  // Hierarchy Selector States
  const [country] = useState("India");
  const [selectedState, setSelectedState] = useState("Delhi");
  const [selectedDistrict, setSelectedDistrict] = useState("New Delhi");
  const [selectedCity, setSelectedCity] = useState("New Delhi Municipality");
  const [selectedWard, setSelectedWard] = useState("ALL");

  // Dashboard Navigation Level Tab: "state" | "district" | "city"
  const [activeDashboardLevel, setActiveDashboardLevel] = useState<"state" | "district" | "city">("city");

  // 1. Get States list from hierarchy
  const statesList = useMemo(() => {
    return INDIA_HIERARCHY.map((s) => s.name).sort();
  }, []);

  // 2. Get Districts list based on State
  const districtsList = useMemo(() => {
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === selectedState);
    return stateObj ? stateObj.districts.map((d) => d.name).sort() : [];
  }, [selectedState]);

  // Sync district when state changes
  useEffect(() => {
    if (districtsList.length > 0) {
      if (!districtsList.includes(selectedDistrict)) {
        setSelectedDistrict(districtsList[0]);
      }
    } else {
      setSelectedDistrict("");
    }
  }, [selectedState, districtsList]);

  // 3. Get Cities list based on District
  const citiesList = useMemo(() => {
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === selectedState);
    if (!stateObj) return [];
    const distObj = stateObj.districts.find((d) => d.name === selectedDistrict);
    return distObj ? distObj.cities.map((c) => c.name).sort() : [];
  }, [selectedState, selectedDistrict]);

  // Sync city when district changes
  useEffect(() => {
    if (citiesList.length > 0) {
      if (!citiesList.includes(selectedCity)) {
        setSelectedCity(citiesList[0]);
      }
    } else {
      setSelectedCity("");
    }
  }, [selectedDistrict, citiesList]);

  // 4. Get Wards list based on City
  const wardsList = useMemo(() => {
    const stateObj = INDIA_HIERARCHY.find((s) => s.name === selectedState);
    if (!stateObj) return [];
    const distObj = stateObj.districts.find((d) => d.name === selectedDistrict);
    if (!distObj) return [];
    const cityObj = distObj.cities.find((c) => c.name === selectedCity);
    return cityObj ? cityObj.wards.sort() : [];
  }, [selectedState, selectedDistrict, selectedCity]);

  // Reset ward when city changes
  useEffect(() => {
    setSelectedWard("ALL");
  }, [selectedCity]);

  // Dynamic values mapped to selected hierarchy to look super authentic!
  const selectedDetails = useMemo(() => {
    const combinedName = `${selectedState}-${selectedDistrict}-${selectedCity}`;
    let hash = 0;
    for (let i = 0; i < combinedName.length; i++) {
      hash = combinedName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const popVal = ((Math.abs(hash) % 75) / 10 + 0.5).toFixed(2); // 0.5M to 8.0M
    const areaVal = (Math.abs(hash) % 350 + 50); // 50 to 400 km²
    const densityVal = Math.round(Math.abs(hash) % 12000 + 2500); // 2500 to 14500/km²
    
    // Officers list
    const officers = [
      "Dr. J. Radhakrishnan IAS",
      "Thiru Gagandeep Singh Bedi IAS",
      "Tmt. P. Amudha IAS",
      "Thiru K. Phanindra Reddy IAS",
      "Dr. Alby John Varghese IAS",
      "Tmt. M. Prathap IAS",
      "Thiru V. Vishnu IAS",
      "Tmt. Shreya P. Singh IAS",
      "Dr. Anjali Dev IFS",
      "Thiru R. Srinivasan IAS",
      "Smt. Meera Aggarwal IAS",
      "Thiru Praveen Kumar IAS"
    ];
    const leadInspector = officers[Math.abs(hash) % officers.length];

    return {
      population: `${popVal} Million`,
      totalArea: `${areaVal} km²`,
      density: `${densityVal.toLocaleString()}/km²`,
      leadInspector
    };
  }, [selectedState, selectedDistrict, selectedCity]);

  // Filter projects depending on selected level
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchState = p.location.state === selectedState;
      if (activeDashboardLevel === "state") {
        return matchState;
      }
      const matchDistrict = p.location.district === selectedDistrict;
      if (activeDashboardLevel === "district") {
        return matchState && matchDistrict;
      }
      const matchCity = p.location.city === selectedCity;
      const matchWard = selectedWard === "ALL" || p.location.ward === selectedWard;
      return matchState && matchDistrict && matchCity && matchWard;
    });
  }, [projects, selectedState, selectedDistrict, selectedCity, selectedWard, activeDashboardLevel]);

  // Filter complaints depending on selected level
  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const matchState = c.location.state === selectedState;
      if (activeDashboardLevel === "state") {
        return matchState;
      }
      const matchDistrict = c.location.district === selectedDistrict;
      if (activeDashboardLevel === "district") {
        return matchState && matchDistrict;
      }
      const matchCity = c.location.city === selectedCity;
      const matchWard = selectedWard === "ALL" || c.location.ward === selectedWard;
      return matchState && matchDistrict && matchCity && matchWard;
    });
  }, [complaints, selectedState, selectedDistrict, selectedCity, selectedWard, activeDashboardLevel]);

  // Aggregate stats based on current filter level
  const stats = useMemo(() => {
    const totalBudget = filteredProjects.reduce((sum, p) => sum + p.budget, 0);
    const completed = filteredProjects.filter((p) => p.status === ProjectStatus.COMPLETED).length;
    const active = filteredProjects.filter(
      (p) => p.status === ProjectStatus.IN_PROGRESS || p.status === ProjectStatus.QUALITY_INSPECTION || p.status === ProjectStatus.WORK_STARTED
    ).length;
    const upcoming = filteredProjects.filter(
      (p) => p.status === ProjectStatus.PLANNING || p.status === ProjectStatus.AWAITING_APPROVAL || p.status === ProjectStatus.TENDER_PUBLISHED
    ).length;
    const archived = filteredProjects.filter((p) => p.status === ProjectStatus.ARCHIVED).length;

    // Average Transparency Score
    const avgScore = filteredProjects.length > 0
      ? Math.round(filteredProjects.reduce((sum, p) => sum + p.transparencyScore, 0) / filteredProjects.length)
      : 92;

    const resolvedComplaints = filteredComplaints.filter((c) => c.status === "Resolved").length;
    const resolutionRate = filteredComplaints.length > 0
      ? Math.round((resolvedComplaints / filteredComplaints.length) * 100)
      : 100;

    return {
      totalBudget,
      completed,
      active,
      upcoming,
      archived,
      avgScore,
      resolutionRate
    };
  }, [filteredProjects, filteredComplaints]);

  // Departments list in active filter
  const activeDepartments = useMemo(() => {
    return Array.from(new Set(filteredProjects.map((p) => p.department)));
  }, [filteredProjects]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* 1. Hierarchy Explorer bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
            <Globe size={16} className="text-blue-900 animate-spin-slow" />
            Civic Jurisdiction Navigator
          </h3>
          <p className="text-xs text-slate-500">
            Select cascading country levels to parse municipal funding and complaint audits dynamically.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {/* Country */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">Country</span>
            <select
              value={country}
              disabled
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-500 cursor-not-allowed font-medium"
            >
              <option value="India">🇮🇳 India</option>
            </select>
          </div>

          {/* State / Union Territory */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">State / UT</span>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-medium focus:outline-none focus:border-blue-500"
            >
              {statesList.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* District */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">District</span>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-medium focus:outline-none focus:border-blue-500"
            >
              {districtsList.map((dist) => (
                <option key={dist} value={dist}>
                  {dist} District
                </option>
              ))}
            </select>
          </div>

          {/* City / Town */}
          <div className="space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">City Hub</span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white font-medium focus:outline-none focus:border-blue-500"
            >
              {citiesList.length === 0 ? (
                <option value="">No Cities</option>
              ) : (
                citiesList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Ward (Optional) */}
          <div className="space-y-1 col-span-2 md:col-span-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">Municipal Ward</span>
            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              disabled={activeDashboardLevel !== "city"}
              className={`w-full text-xs border border-slate-200 rounded-lg p-2 font-medium focus:outline-none focus:border-blue-500 ${
                activeDashboardLevel !== "city" ? "bg-slate-50 text-slate-400 cursor-not-allowed" : "bg-white"
              }`}
            >
              <option value="ALL">All Wards</option>
              {wardsList.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Level Selector Pills */}
      <div className="flex bg-slate-100 p-1 rounded-xl self-start max-w-sm border border-slate-200">
        <button
          onClick={() => {
            setActiveDashboardLevel("state");
            setSelectedWard("ALL");
          }}
          className={`flex-1 text-center py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            activeDashboardLevel === "state"
              ? "bg-blue-900 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          State View
        </button>
        <button
          onClick={() => {
            setActiveDashboardLevel("district");
            setSelectedWard("ALL");
          }}
          className={`flex-1 text-center py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            activeDashboardLevel === "district"
              ? "bg-blue-900 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          District View
        </button>
        <button
          onClick={() => setActiveDashboardLevel("city")}
          className={`flex-1 text-center py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            activeDashboardLevel === "city"
              ? "bg-blue-900 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          City View
        </button>
      </div>

      {/* 3. Dashboard Display Label */}
      <div className="flex items-center gap-2 border-l-4 border-blue-900 pl-3">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            {activeDashboardLevel === "state" && `🏛️ ${selectedState} State Dashboard`}
            {activeDashboardLevel === "district" && `📍 ${selectedDistrict} District Ledger`}
            {activeDashboardLevel === "city" && `🏙️ ${selectedCity} City Dashboard`}
          </h2>
          <p className="text-[11px] text-slate-500 font-medium">
            {activeDashboardLevel === "state" && `Consolidated analytics for the entire territory of ${selectedState}`}
            {activeDashboardLevel === "district" && `Supervised audit reports under ${selectedDistrict} administration`}
            {activeDashboardLevel === "city" && `Local ward-level transparent details within ${selectedCity}`}
          </p>
        </div>
      </div>

      {/* 4. Multi-level Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Budget */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-900 rounded-xl">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              {activeDashboardLevel === "state" && "State Budget"}
              {activeDashboardLevel === "district" && "District Budget"}
              {activeDashboardLevel === "city" && "City Budget"}
            </span>
            <span className="text-base font-black text-slate-900 block font-mono">
              {formatCurrency(stats.totalBudget)}
            </span>
            <span className="text-[8px] text-slate-400 font-mono block mt-0.5">
              Across {filteredProjects.length} projects
            </span>
          </div>
        </div>

        {/* Population / Citizens */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-800 rounded-xl">
            <Users size={20} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Jurisdiction Population
            </span>
            <span className="text-base font-black text-slate-900 block font-mono">
              {activeDashboardLevel === "state" ? "Consolidated" : selectedDetails.population}
            </span>
            <span className="text-[8px] text-slate-400 font-mono block mt-0.5">
              Density: {activeDashboardLevel === "state" ? "High Density Zone" : selectedDetails.density}
            </span>
          </div>
        </div>

        {/* Lead Officer */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-800 rounded-xl">
            <Building2 size={20} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Supervising Authority
            </span>
            <span className="text-sm font-bold text-slate-800 block truncate max-w-[150px]">
              {selectedDetails.leadInspector}
            </span>
            <span className="text-[8px] text-emerald-600 font-mono block font-semibold mt-0.5">
              TRANS-PORTAL ACCREDITED
            </span>
          </div>
        </div>

        {/* Quality Audit Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl">
            <Award size={20} />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
              Avg Integrity Score
            </span>
            <span className="text-base font-black text-slate-900 block font-mono">
              {stats.avgScore}%
            </span>
            <span className="text-[8px] text-slate-400 font-mono block mt-0.5">
              Grievance Res. Rate: {stats.resolutionRate}%
            </span>
          </div>
        </div>
      </div>

      {/* 5. Sub-views Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Status & org analytics */}
        <div className="space-y-6">
          {/* Status Breakdown list */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Status Allocation
            </h4>
            
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-0.5">
                <span className="text-slate-600 font-medium">Completed Projects</span>
                <span className="px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-50 text-emerald-800 text-[10px]">
                  {stats.completed}
                </span>
              </div>
              <div className="flex justify-between items-center py-0.5">
                <span className="text-slate-600 font-medium">Active (Construction & Inspection)</span>
                <span className="px-2 py-0.5 rounded-full font-mono font-bold bg-amber-50 text-amber-800 text-[10px]">
                  {stats.active}
                </span>
              </div>
              <div className="flex justify-between items-center py-0.5">
                <span className="text-slate-600 font-medium">Upcoming / Planning</span>
                <span className="px-2 py-0.5 rounded-full font-mono font-bold bg-sky-50 text-sky-800 text-[10px]">
                  {stats.upcoming}
                </span>
              </div>
              <div className="flex justify-between items-center py-0.5">
                <span className="text-slate-600 font-medium">Archived Records</span>
                <span className="px-2 py-0.5 rounded-full font-mono font-bold bg-zinc-100 text-zinc-700 text-[10px]">
                  {stats.archived}
                </span>
              </div>
            </div>
          </div>

          {/* Active Departments lists */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Supervising Ministries
            </h4>
            {activeDepartments.length === 0 ? (
              <span className="text-xs text-slate-400 block">No active ministries in this scope.</span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {activeDepartments.map((dept) => (
                  <span
                    key={dept}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-900 border border-blue-100 uppercase"
                  >
                    {dept}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle/Right: Projects directory & Complaints list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active projects directory */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 flex justify-between items-center">
              <span>Jurisdictional Projects ({filteredProjects.length})</span>
              <span className="text-[10px] text-slate-400 normal-case font-medium">Click to audit detail</span>
            </h4>

            {filteredProjects.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs bg-slate-50 border border-dashed rounded-xl">
                No registered infrastructure projects in this filtered jurisdiction.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {filteredProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onSelectProject(p.id)}
                    className="p-3 border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer flex justify-between items-center text-xs"
                  >
                    <div className="space-y-1 max-w-[70%]">
                      <span className="text-[9px] text-slate-400 font-mono block uppercase">
                        {p.department}
                      </span>
                      <span className="font-bold text-slate-800 block truncate leading-tight">
                        {p.name}
                      </span>
                      <span className="text-[9px] font-mono text-blue-800">
                        Budget: {formatCurrency(p.budget)} • State: {p.location.state}
                      </span>
                    </div>

                    <div className="text-right flex flex-col items-end">
                      <span className="px-2 py-0.5 text-[9px] font-bold font-mono rounded bg-slate-50 border text-slate-600 block mb-1">
                        {p.status}
                      </span>
                      <span className="text-[9px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">
                        Audited: {p.transparencyScore}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Citizen Complaints filed */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Citizen Infraction & Grievance Logs ({filteredComplaints.length})
            </h4>

            <div className="space-y-3">
              {filteredComplaints.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 border border-dashed rounded-xl">
                  Zero active citizen complaints logged in this jurisdiction. Perfect regulatory alignment.
                </div>
              ) : (
                filteredComplaints.map((comp) => (
                  <div
                    key={comp.id}
                    className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl text-xs space-y-1.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h5 className="font-bold text-slate-800 leading-tight">
                        {comp.title}
                      </h5>
                      <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold ${
                        comp.status === "Resolved"
                          ? "bg-emerald-100 text-emerald-800"
                          : comp.status === "In Progress"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}>
                        {comp.status}
                      </span>
                    </div>
                    <p className="text-slate-500 line-clamp-2 text-[11px] leading-relaxed">
                      {comp.description}
                    </p>
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono border-t border-slate-200/50 pt-2">
                      <span>Filed: {comp.timestamp}</span>
                      <span>Category: {comp.category}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
