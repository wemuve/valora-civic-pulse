import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "@/components/layout/Header";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { InitiativesOverview } from "@/components/initiatives/InitiativesOverview";
import { DataIngestion } from "@/components/data-ingestion/DataIngestion";
import { LossDetection } from "@/components/loss-detection/LossDetection";
import { ValueRecovery } from "@/components/value-recovery/ValueRecovery";
import { ScenarioSimulation } from "@/components/scenarios/ScenarioSimulation";
import { Reporting } from "@/components/reporting/Reporting";
import { CityProfileSettings } from "@/components/settings/CityProfileSettings";
import { AuditLogViewer } from "@/components/audit/AuditLogViewer";
import { useAuth } from "@/hooks/useAuth";
import { useDemoDataInit } from "@/hooks/useDemoDataInit";
import { Progress } from "@/components/ui/progress";
import { Database } from "lucide-react";

const Index = () => {
  const [currentView, setCurrentView] = useState("dashboard");
  const { user, loading } = useAuth();
  const { status: demoStatus } = useDemoDataInit();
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
      {/* Demo Data Initialization Overlay */}
      <AnimatePresence>
        {demoStatus.isInitializing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border rounded-lg p-8 max-w-md w-full mx-4 shadow-lg"
            >
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <Database className="w-8 h-8 text-primary animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-serif font-semibold">Initializing Demo Environment</h2>
                  <p className="text-muted-foreground text-sm">
                    Generating realistic municipal utility data for demonstration...
                  </p>
                </div>
                <div className="space-y-3">
                  <Progress value={demoStatus.progress} className="h-2" />
                  <p className="text-sm text-muted-foreground">{demoStatus.message}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Header currentView={currentView} onViewChange={setCurrentView} />
      
      <main>
        {currentView === "dashboard" && <Dashboard />}
        {currentView === "initiatives" && <InitiativesOverview />}
        {currentView === "ingestion" && <DataIngestion />}
        {currentView === "losses" && <LossDetection />}
        {currentView === "recovery" && <ValueRecovery />}
        {currentView === "scenarios" && <ScenarioSimulation />}
        {currentView === "reporting" && <Reporting />}
        {currentView === "audit" && <AuditLogViewer />}
        {currentView === "settings" && <CityProfileSettings />}
      </main>
    </div>
  );
};

export default Index;
