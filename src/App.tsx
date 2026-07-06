/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { DashboardLayout } from "./components/DashboardLayout";
import { OverviewDashboard } from "./components/OverviewDashboard";
import { ProjectSearch } from "./components/ProjectSearch";
import { ProjectDetail } from "./components/ProjectDetail";
import { CityPage } from "./components/CityPage";
import { CitizenPortal } from "./components/CitizenPortal";
import { OfficerPortal } from "./components/OfficerPortal";
import { AdminPanel } from "./components/AdminPanel";
import { SecurityDashboard } from "./components/SecurityDashboard";
import { AuthModal } from "./components/AuthModal";
import { SwarajyaAIChat } from "./components/SwarajyaAIChat";
import { AboutPlatform, FAQ, ContactHelp } from "./components/PublicExtraPages";
import { AIGovernanceHub } from "./components/AIGovernanceHub";

function DashboardContent() {
  const [activeView, setActiveView] = useState("overview");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [prefilledComplaintProjectId, setPrefilledComplaintProjectId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Switch helper for nested project clicks
  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setActiveView("project-detail");
  };

  const handleOpenComplaintForm = (projectId: string) => {
    setPrefilledComplaintProjectId(projectId);
    setActiveView("citizen-portal");
  };

  const handleClearPrefilledId = () => {
    setPrefilledComplaintProjectId(null);
  };

  return (
    <DashboardLayout
      activeView={activeView}
      setActiveView={(view) => {
        setActiveView(view);
        setSelectedProjectId(null); // Reset detail selections
      }}
      setShowAuthModal={setAuthModalOpen}
    >
      {/* Dynamic View Swapper */}
      {activeView === "overview" && (
        <OverviewDashboard
          onNavigateToView={(view) => {
            setActiveView(view);
            setSelectedProjectId(null);
          }}
          onSelectProject={handleSelectProject}
        />
      )}

      {activeView === "projects" && (
        <ProjectSearch onSelectProject={handleSelectProject} />
      )}

      {activeView === "project-detail" && selectedProjectId && (
        <ProjectDetail
          projectId={selectedProjectId}
          onBack={() => {
            setSelectedProjectId(null);
            setActiveView("projects");
          }}
          onOpenComplaintForm={handleOpenComplaintForm}
        />
      )}

      {activeView === "cities" && (
        <CityPage onSelectProject={handleSelectProject} />
      )}

      {activeView === "citizen-portal" && (
        <CitizenPortal
          onSelectProject={handleSelectProject}
          prefilledProjectId={prefilledComplaintProjectId || undefined}
          onClearPrefilledId={handleClearPrefilledId}
        />
      )}

      {activeView === "officer-portal" && <OfficerPortal />}

      {activeView === "admin-panel" && <AdminPanel />}

      {activeView === "security-dashboard" && <SecurityDashboard />}

      {activeView === "ai-governance" && <AIGovernanceHub />}

      {activeView === "about" && <AboutPlatform />}

      {activeView === "faq" && <FAQ />}

      {activeView === "contact-help" && <ContactHelp />}

      {/* Persistent Security Gate */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardContent />
      <SwarajyaAIChat />
    </AppProvider>
  );
}
