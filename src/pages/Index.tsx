import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { DataIngestion } from "@/components/data-ingestion/DataIngestion";
import { LossDetection } from "@/components/loss-detection/LossDetection";
import { ValueRecovery } from "@/components/value-recovery/ValueRecovery";
import { ScenarioSimulation } from "@/components/scenarios/ScenarioSimulation";
import { Reporting } from "@/components/reporting/Reporting";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const [currentView, setCurrentView] = useState("dashboard");
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading VALORA...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      
      <main>
        {currentView === "dashboard" && <Dashboard />}
        {currentView === "ingestion" && <DataIngestion />}
        {currentView === "losses" && <LossDetection />}
        {currentView === "recovery" && <ValueRecovery />}
        {currentView === "scenarios" && <ScenarioSimulation />}
        {currentView === "reporting" && <Reporting />}
      </main>
    </div>
  );
};

export default Index;
