import { Droplets, Zap, Euro, Leaf } from "lucide-react";
import { MetricCard } from "./MetricCard";
import { LossCard } from "./LossCard";
import { PriorityActionsList } from "./PriorityActionsList";
import { RecoveryProjection } from "./RecoveryProjection";
import { SystemStatus } from "./SystemStatus";
import { SustainabilityProgress } from "./SustainabilityProgress";
import { CityProfileBanner } from "./CityProfileBanner";
import { PerformanceAlerts } from "./PerformanceAlerts";

const losses = [
  {
    zone: "District North-3",
    type: "water" as const,
    estimatedLoss: 12500,
    unit: "m³/month",
    financialImpact: 18750,
    confidence: 87,
    priority: "high" as const,
    trend: "increasing" as const,
  },
  {
    zone: "Industrial Park East",
    type: "water" as const,
    estimatedLoss: 8200,
    unit: "m³/month",
    financialImpact: 12300,
    confidence: 92,
    priority: "medium" as const,
    trend: "stable" as const,
  },
  {
    zone: "Central Business District",
    type: "energy" as const,
    estimatedLoss: 45000,
    unit: "kWh/month",
    financialImpact: 9450,
    confidence: 78,
    priority: "medium" as const,
    trend: "stable" as const,
  },
  {
    zone: "Residential Zone B",
    type: "energy" as const,
    estimatedLoss: 28000,
    unit: "kWh/month",
    financialImpact: 5880,
    confidence: 84,
    priority: "low" as const,
    trend: "decreasing" as const,
  },
];

export function Dashboard() {
  return (
    <div className="container py-8 space-y-8">
      {/* Page Header with City Profile */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Decision Dashboard</h1>
          <p className="text-muted-foreground">
            System-wide value recovery intelligence · Last updated: 2 hours ago
          </p>
        </div>
        <CityProfileBanner />
      </div>

      {/* Key Metrics */}
      <section>
        <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
          Key Metrics · Current Period
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Water Losses"
            value="23.4"
            unit="%"
            change={-2.3}
            changeLabel="vs. previous period"
            icon={Droplets}
            variant="default"
            delay={0}
          />
          <MetricCard
            title="Energy Losses"
            value="8.7"
            unit="%"
            change={0.4}
            changeLabel="vs. previous period"
            icon={Zap}
            variant="warning"
            delay={0.05}
          />
          <MetricCard
            title="Financial Impact"
            value="1.24"
            unit="M€/yr"
            change={-5.1}
            changeLabel="Annual projection"
            icon={Euro}
            variant="default"
            delay={0.1}
          />
          <MetricCard
            title="CO₂ Avoidable"
            value="847"
            unit="t/yr"
            changeLabel="Emission reduction potential"
            icon={Leaf}
            variant="accent"
            delay={0.15}
          />
        </div>
      </section>

      {/* Performance Alerts */}
      <PerformanceAlerts />

      {/* System Status */}
      <SystemStatus />

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Loss Detection Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-semibold">Detected Anomalies</h2>
              <p className="text-sm text-muted-foreground">Zone-level loss analysis</p>
            </div>
            <button className="text-sm text-accent hover:text-accent/80 transition-colors">
              View All Zones →
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {losses.map((loss, index) => (
              <LossCard key={`${loss.zone}-${loss.type}`} {...loss} delay={index * 0.05} />
            ))}
          </div>
        </div>

        {/* Value Recovery Projection */}
        <div className="space-y-6">
          <RecoveryProjection />
        </div>
      </div>

      {/* Sustainability Progress Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SustainabilityProgress />
        <PriorityActionsList />
      </div>

      {/* Footer Note */}
      <footer className="pt-8 border-t border-border">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <p>
            Data aggregated at zone level · No individual monitoring · 
            <span className="ml-1 text-accent cursor-pointer hover:underline">View data provenance</span>
          </p>
          <p>VALORA v1.0 · Decision Intelligence System</p>
        </div>
      </footer>
    </div>
  );
}
