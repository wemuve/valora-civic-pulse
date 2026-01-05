import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Dashboard } from "@/components/dashboard/Dashboard";

const Index = () => {
  const [currentView, setCurrentView] = useState("dashboard");

  return (
    <div className="min-h-screen bg-background">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      
      <main>
        {currentView === "dashboard" && <Dashboard />}
        
        {currentView === "losses" && (
          <div className="container py-8">
            <div className="space-y-1 mb-8">
              <h1 className="text-3xl font-semibold tracking-tight">Loss Detection</h1>
              <p className="text-muted-foreground">
                Detailed anomaly analysis across all monitored zones
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <p className="text-muted-foreground">Detailed loss detection module coming soon.</p>
            </div>
          </div>
        )}
        
        {currentView === "recovery" && (
          <div className="container py-8">
            <div className="space-y-1 mb-8">
              <h1 className="text-3xl font-semibold tracking-tight">Value Recovery</h1>
              <p className="text-muted-foreground">
                Financial and environmental impact quantification
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <p className="text-muted-foreground">Value recovery intelligence module coming soon.</p>
            </div>
          </div>
        )}
        
        {currentView === "scenarios" && (
          <div className="container py-8">
            <div className="space-y-1 mb-8">
              <h1 className="text-3xl font-semibold tracking-tight">Scenario Simulation</h1>
              <p className="text-muted-foreground">
                Compare intervention outcomes and recovery projections
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <p className="text-muted-foreground">Scenario simulation module coming soon.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
