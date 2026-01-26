import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface DemoDataStatus {
  isInitializing: boolean;
  isComplete: boolean;
  progress: number;
  message: string;
}

export function useDemoDataInit() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [status, setStatus] = useState<DemoDataStatus>({
    isInitializing: false,
    isComplete: false,
    progress: 0,
    message: "",
  });

  const generateDemoData = useCallback(async () => {
    if (!user) return;

    setStatus({ isInitializing: true, isComplete: false, progress: 5, message: "Checking database..." });

    try {
      // Check if data already exists
      const { count: zoneCount } = await supabase
        .from("zones")
        .select("*", { count: "exact", head: true });

      if (zoneCount && zoneCount > 0) {
        setStatus({ isInitializing: false, isComplete: true, progress: 100, message: "Data already exists" });
        return;
      }

      setStatus(prev => ({ ...prev, progress: 10, message: "Creating municipal zones..." }));

      // Create comprehensive zones matching the spec
      const zonesData = [
        { name: "District North", zone_type: "residential", population: 45000, area_sqkm: 12.5 },
        { name: "District South", zone_type: "mixed", population: 38000, area_sqkm: 10.2 },
        { name: "District East", zone_type: "residential", population: 52000, area_sqkm: 15.8 },
        { name: "District West", zone_type: "residential", population: 41000, area_sqkm: 11.3 },
        { name: "Industrial Zone A", zone_type: "industrial", population: 5000, area_sqkm: 25.0 },
        { name: "Industrial Zone B", zone_type: "industrial", population: 3500, area_sqkm: 18.5 },
        { name: "Commercial Center", zone_type: "commercial", population: 8000, area_sqkm: 4.2 },
        { name: "Old Town District", zone_type: "mixed", population: 22000, area_sqkm: 6.8 },
        { name: "Harbor District", zone_type: "industrial", population: 12000, area_sqkm: 8.5 },
        { name: "University Quarter", zone_type: "mixed", population: 28000, area_sqkm: 5.5 },
      ];

      const { data: zones, error: zoneError } = await supabase
        .from("zones")
        .insert(zonesData)
        .select();

      if (zoneError) throw zoneError;

      setStatus(prev => ({ ...prev, progress: 25, message: "Creating ingestion job..." }));

      // Create ingestion job
      const { data: job, error: jobError } = await supabase
        .from("ingestion_jobs")
        .insert({
          user_id: user.id,
          file_name: "demo_mode_auto_init",
          file_type: "synthetic",
          status: "processing",
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (jobError) throw jobError;

      setStatus(prev => ({ ...prev, progress: 35, message: "Generating 90-day consumption data..." }));

      // Generate consumption data for last 90 days
      const consumptionRecords = [];
      const today = new Date();

      for (const zone of zones || []) {
        // Base consumption varies by zone type
        const isIndustrial = zone.zone_type === "industrial";
        const isCommercial = zone.zone_type === "commercial";
        const baseWater = isIndustrial ? 800 : isCommercial ? 400 : 300;
        const baseEnergy = isIndustrial ? 5000 : isCommercial ? 2500 : 1200;

        for (let i = 0; i < 90; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);

          // Seasonal patterns
          const seasonalFactor = 1 + 0.25 * Math.sin((date.getMonth() / 12) * 2 * Math.PI);
          // Weekend reduction
          const dayOfWeek = date.getDay();
          const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.85 : 1;
          // Random noise
          const noise = 0.92 + Math.random() * 0.16;

          const waterConsumption = baseWater * seasonalFactor * weekendFactor * noise;
          const energyConsumption = baseEnergy * seasonalFactor * weekendFactor * noise;

          consumptionRecords.push({
            zone_id: zone.id,
            ingestion_job_id: job.id,
            measurement_date: date.toISOString().split("T")[0],
            water_consumption_m3: Math.round(waterConsumption * 100) / 100,
            energy_consumption_kwh: Math.round(energyConsumption * 100) / 100,
            water_baseline_m3: Math.round(baseWater * seasonalFactor * 100) / 100,
            energy_baseline_kwh: Math.round(baseEnergy * seasonalFactor * 100) / 100,
            temperature_c: Math.round((12 + 14 * Math.sin((date.getMonth() / 12) * 2 * Math.PI) + (Math.random() - 0.5) * 6) * 10) / 10,
          });
        }
      }

      setStatus(prev => ({ ...prev, progress: 50, message: "Inserting consumption records..." }));

      // Batch insert consumption data
      const batchSize = 100;
      for (let i = 0; i < consumptionRecords.length; i += batchSize) {
        const batch = consumptionRecords.slice(i, i + batchSize);
        await supabase.from("consumption_data").insert(batch);
        setStatus(prev => ({
          ...prev,
          progress: 50 + Math.round((i / consumptionRecords.length) * 25),
        }));
      }

      setStatus(prev => ({ ...prev, progress: 75, message: "Generating anomalies and loss events..." }));

      // Generate realistic anomalies
      const anomalyTypes = [
        { type: "water_leak", description: "Underground pipe leak detected via pressure differential", waterImpact: true },
        { type: "meter_discrepancy", description: "Billing meter shows 15% higher than zone meters", waterImpact: true },
        { type: "energy_inefficiency", description: "HVAC system operating at 60% efficiency", energyImpact: true },
        { type: "pressure_anomaly", description: "Pressure drop indicating potential infrastructure issue", waterImpact: true },
        { type: "peak_demand_spike", description: "Unexpected peak demand exceeding baseline by 40%", energyImpact: true },
        { type: "night_flow_anomaly", description: "Elevated night-time flow suggesting unmetered usage", waterImpact: true },
      ];

      const severities = ["low", "medium", "high", "critical"];
      const anomalies = [];

      for (const zone of zones || []) {
        const numAnomalies = Math.floor(Math.random() * 3) + 2;

        for (let i = 0; i < numAnomalies; i++) {
          const anomalyDef = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
          const severity = severities[Math.floor(Math.random() * severities.length)];
          const severityMultiplier = severity === "critical" ? 4 : severity === "high" ? 2.5 : severity === "medium" ? 1.5 : 1;

          const waterLoss = anomalyDef.waterImpact ? Math.round((Math.random() * 500 + 100) * severityMultiplier) : null;
          const energyLoss = anomalyDef.energyImpact ? Math.round((Math.random() * 2500 + 500) * severityMultiplier) : null;

          const daysAgo = Math.floor(Math.random() * 45);
          const isResolved = daysAgo > 30 && Math.random() > 0.4;

          anomalies.push({
            zone_id: zone.id,
            anomaly_type: anomalyDef.type,
            severity,
            status: isResolved ? "resolved" : "detected",
            water_loss_m3: waterLoss,
            energy_loss_kwh: energyLoss,
            financial_impact_eur: Math.round(((waterLoss || 0) * 2.80 + (energyLoss || 0) * 0.18) * 100) / 100,
            co2_impact_kg: Math.round((energyLoss || 0) * 0.42 * 100) / 100,
            confidence_score: Math.round((0.72 + Math.random() * 0.26) * 100) / 100,
            description: `${anomalyDef.description} in ${zone.name}`,
            detected_at: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
            resolved_at: isResolved ? new Date(Date.now() - (daysAgo - 10) * 24 * 60 * 60 * 1000).toISOString() : null,
          });
        }
      }

      await supabase.from("anomalies").insert(anomalies);

      setStatus(prev => ({ ...prev, progress: 80, message: "Creating departments and initiatives..." }));

      // Create demo departments
      const departmentsData = [
        { name: "Technical Services", short_name: "TECH" },
        { name: "Environmental Planning", short_name: "ENV" },
        { name: "Finance & Budget", short_name: "FIN" },
        { name: "Urban Development", short_name: "URB" },
        { name: "Public Works", short_name: "PWK" },
      ];

      const { data: departments } = await supabase
        .from("departments")
        .insert(departmentsData)
        .select();

      // Create demo initiatives
      if (departments && departments.length > 0) {
        const initiativesData = [
          {
            title: "Smart Grid Modernization Program",
            description: "City-wide upgrade of electrical infrastructure to enable smart metering, demand response, and renewable integration.",
            owner_user_id: user.id,
            lead_department_id: departments[0].id,
            status: "active",
            priority: "critical",
            budget_eur: 4500000,
            budget_spent_eur: 1850000,
            start_date: "2025-03-01",
            target_end_date: "2027-06-30",
          },
          {
            title: "Water Loss Reduction Initiative",
            description: "Comprehensive program to reduce non-revenue water through leak detection, pipe replacement, and pressure management.",
            owner_user_id: user.id,
            lead_department_id: departments[1].id,
            status: "active",
            priority: "high",
            budget_eur: 2800000,
            budget_spent_eur: 920000,
            start_date: "2025-01-15",
            target_end_date: "2026-12-31",
          },
          {
            title: "Carbon Neutrality Roadmap 2030",
            description: "Strategic planning initiative to achieve municipal carbon neutrality by 2030 through energy efficiency and renewable transition.",
            owner_user_id: user.id,
            lead_department_id: departments[1].id,
            status: "planning",
            priority: "high",
            budget_eur: 850000,
            budget_spent_eur: 125000,
            start_date: "2025-06-01",
            target_end_date: "2030-12-31",
          },
          {
            title: "District Heating Expansion",
            description: "Extension of district heating network to cover 3 additional residential zones, reducing individual heating systems.",
            owner_user_id: user.id,
            lead_department_id: departments[4].id,
            status: "active",
            priority: "medium",
            budget_eur: 6200000,
            budget_spent_eur: 3100000,
            start_date: "2024-09-01",
            target_end_date: "2026-08-31",
          },
        ];

        const { data: initiatives } = await supabase
          .from("initiatives")
          .insert(initiativesData)
          .select();

        // Create demo risk signals for initiatives
        if (initiatives && initiatives.length > 0) {
          const riskSignalsData = [
            {
              initiative_id: initiatives[0].id,
              signal_type: "budget_pressure",
              severity: "high",
              title: "Budget utilization exceeding forecast",
              description: "Current spending trajectory suggests 15% budget overrun by Q3 2026. Main driver is supply chain cost increases.",
              evidence: "Monthly burn rate 12% above planned; vendor quotes increased 18% YoY",
              detection_method: "automatic",
            },
            {
              initiative_id: initiatives[0].id,
              signal_type: "timeline_erosion",
              severity: "medium",
              title: "Milestone delay in Phase 2 deployment",
              description: "Phase 2 smart meter rollout delayed by 6 weeks due to permitting issues in District North.",
              evidence: "Original completion: March 2026, current estimate: May 2026",
              detection_method: "automatic",
            },
            {
              initiative_id: initiatives[1].id,
              signal_type: "update_silence",
              severity: "medium",
              title: "No status update in 18 days",
              description: "The Water Loss Reduction Initiative has not received a status update from the project team, potentially indicating blocked progress or communication gaps.",
              evidence: "Last update: 18 days ago; typical update frequency: weekly",
              detection_method: "automatic",
            },
            {
              initiative_id: initiatives[2].id,
              signal_type: "scope_drift",
              severity: "low",
              title: "Scope expansion requested",
              description: "Stakeholder request to include transportation emissions in roadmap scope. May require additional resources and timeline adjustment.",
              evidence: "Steering committee minutes from Jan 15 meeting",
              detection_method: "manual",
            },
            {
              initiative_id: initiatives[3].id,
              signal_type: "dependency_risk",
              severity: "high",
              title: "Critical vendor delivery uncertainty",
              description: "Primary heat exchanger supplier facing production delays. Affects 40% of planned installations for 2026.",
              evidence: "Vendor communication dated Jan 20, 2026",
              detection_method: "manual",
            },
          ];

          await supabase.from("risk_signals").insert(riskSignalsData);
        }
      }

      setStatus(prev => ({ ...prev, progress: 95, message: "Finalizing..." }));

      // Update job status
      await supabase
        .from("ingestion_jobs")
        .update({
          status: "completed",
          records_processed: consumptionRecords.length + anomalies.length,
          records_failed: 0,
          completed_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      setStatus({ isInitializing: false, isComplete: true, progress: 100, message: "Demo data ready!" });

      toast({
        title: "Welcome to VALORA",
        description: `Demo environment loaded with zones, initiatives, and risk signals`,
      });

    } catch (error: any) {
      console.error("Demo data initialization failed:", error);
      setStatus({ isInitializing: false, isComplete: false, progress: 0, message: "Initialization failed" });
      toast({
        title: "Demo initialization failed",
        description: error.message || "Could not generate demo data",
        variant: "destructive",
      });
    }
  }, [user, toast]);

  // Auto-initialize on first login
  useEffect(() => {
    if (user && !status.isInitializing && !status.isComplete) {
      generateDemoData();
    }
  }, [user, status.isInitializing, status.isComplete, generateDemoData]);

  return { status, regenerateData: generateDemoData };
}
