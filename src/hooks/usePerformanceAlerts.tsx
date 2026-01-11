import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCityProfile } from "./useCityProfile";
import { useToast } from "./use-toast";
import { AlertTriangle, Droplets, Zap, Leaf } from "lucide-react";

interface PerformanceMetrics {
  co2_reduction: number;
  water_loss_reduction: number;
  energy_efficiency: number;
  renewable_energy: number;
}

interface Alert {
  id: string;
  type: "co2" | "water" | "energy" | "renewable";
  metric: string;
  current: number;
  target: number;
  severity: "warning" | "critical";
  message: string;
  icon: React.ElementType;
}

export function usePerformanceAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    co2_reduction: 0,
    water_loss_reduction: 0,
    energy_efficiency: 0,
    renewable_energy: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const { profile } = useCityProfile();
  const { toast } = useToast();

  const calculateMetrics = useCallback(async () => {
    try {
      // Fetch consumption data for baseline comparisons
      const { data: consumptionData, error: consumptionError } = await supabase
        .from("consumption_data")
        .select("*")
        .order("measurement_date", { ascending: false });

      if (consumptionError) throw consumptionError;

      // Fetch anomalies for loss calculations
      const { data: anomalies, error: anomaliesError } = await supabase
        .from("anomalies")
        .select("*");

      if (anomaliesError) throw anomaliesError;

      if (!consumptionData || consumptionData.length === 0) {
        setMetrics({
          co2_reduction: 0,
          water_loss_reduction: 0,
          energy_efficiency: 0,
          renewable_energy: 0,
        });
        setIsLoading(false);
        return;
      }

      // Calculate totals from consumption data
      const totalWaterConsumption = consumptionData.reduce(
        (sum, d) => sum + (Number(d.water_consumption_m3) || 0),
        0
      );
      const totalWaterBaseline = consumptionData.reduce(
        (sum, d) => sum + (Number(d.water_baseline_m3) || 0),
        0
      );
      const totalEnergyConsumption = consumptionData.reduce(
        (sum, d) => sum + (Number(d.energy_consumption_kwh) || 0),
        0
      );
      const totalEnergyBaseline = consumptionData.reduce(
        (sum, d) => sum + (Number(d.energy_baseline_kwh) || 0),
        0
      );

      // Calculate losses from anomalies
      const activeAnomalies = anomalies?.filter((a) => a.status !== "resolved") || [];
      const resolvedAnomalies = anomalies?.filter((a) => a.status === "resolved") || [];

      const totalWaterLoss = anomalies?.reduce(
        (sum, a) => sum + (Number(a.water_loss_m3) || 0),
        0
      ) || 0;
      const resolvedWaterLoss = resolvedAnomalies.reduce(
        (sum, a) => sum + (Number(a.water_loss_m3) || 0),
        0
      );

      const totalCO2Impact = anomalies?.reduce(
        (sum, a) => sum + (Number(a.co2_impact_kg) || 0),
        0
      ) || 0;
      const resolvedCO2Impact = resolvedAnomalies.reduce(
        (sum, a) => sum + (Number(a.co2_impact_kg) || 0),
        0
      );

      // Calculate performance percentages
      // Water loss reduction: percentage of detected water losses that have been resolved
      const waterLossReduction = totalWaterLoss > 0 
        ? (resolvedWaterLoss / totalWaterLoss) * 100 
        : 0;

      // CO2 reduction: based on resolved anomalies CO2 impact vs total
      const co2Reduction = totalCO2Impact > 0 
        ? (resolvedCO2Impact / totalCO2Impact) * 100 
        : 0;

      // Energy efficiency: compare actual consumption vs baseline
      const energyEfficiency = totalEnergyBaseline > 0
        ? Math.max(0, ((totalEnergyBaseline - totalEnergyConsumption) / totalEnergyBaseline) * 100)
        : 0;

      // Renewable energy: simulated based on efficiency gains (would need real data)
      const renewableEnergy = Math.min(100, energyEfficiency * 2 + 45);

      const calculatedMetrics = {
        co2_reduction: Math.min(100, co2Reduction),
        water_loss_reduction: Math.min(100, waterLossReduction),
        energy_efficiency: Math.min(100, energyEfficiency),
        renewable_energy: Math.min(100, renewableEnergy),
      };

      setMetrics(calculatedMetrics);
      
      // Generate alerts based on performance vs targets
      const newAlerts: Alert[] = [];

      // CO2 alert
      const co2Gap = profile.co2_reduction_target_pct - calculatedMetrics.co2_reduction;
      if (co2Gap > 30) {
        newAlerts.push({
          id: "co2-critical",
          type: "co2",
          metric: "CO₂ Emission Reduction",
          current: calculatedMetrics.co2_reduction,
          target: profile.co2_reduction_target_pct,
          severity: "critical",
          message: `CO₂ reduction is ${co2Gap.toFixed(0)}% below target. Immediate action required.`,
          icon: Leaf,
        });
      } else if (co2Gap > 15) {
        newAlerts.push({
          id: "co2-warning",
          type: "co2",
          metric: "CO₂ Emission Reduction",
          current: calculatedMetrics.co2_reduction,
          target: profile.co2_reduction_target_pct,
          severity: "warning",
          message: `CO₂ reduction is ${co2Gap.toFixed(0)}% below target. Monitor closely.`,
          icon: Leaf,
        });
      }

      // Water loss alert
      const waterGap = profile.water_loss_reduction_target_pct - calculatedMetrics.water_loss_reduction;
      if (waterGap > 10) {
        newAlerts.push({
          id: "water-critical",
          type: "water",
          metric: "Water Loss Reduction",
          current: calculatedMetrics.water_loss_reduction,
          target: profile.water_loss_reduction_target_pct,
          severity: waterGap > 15 ? "critical" : "warning",
          message: `Water loss reduction is ${waterGap.toFixed(0)}% below target.`,
          icon: Droplets,
        });
      }

      // Energy efficiency alert
      const energyGap = profile.energy_efficiency_target_pct - calculatedMetrics.energy_efficiency;
      if (energyGap > 20) {
        newAlerts.push({
          id: "energy-critical",
          type: "energy",
          metric: "Energy Efficiency",
          current: calculatedMetrics.energy_efficiency,
          target: profile.energy_efficiency_target_pct,
          severity: energyGap > 30 ? "critical" : "warning",
          message: `Energy efficiency is ${energyGap.toFixed(0)}% below target.`,
          icon: Zap,
        });
      }

      setAlerts(newAlerts);
    } catch (error) {
      console.error("Error calculating performance metrics:", error);
    } finally {
      setIsLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    calculateMetrics();
  }, [calculateMetrics]);

  const showAlertNotifications = useCallback(() => {
    alerts.forEach((alert) => {
      toast({
        title: `${alert.severity === "critical" ? "⚠️ Critical:" : "⚡ Warning:"} ${alert.metric}`,
        description: alert.message,
        variant: alert.severity === "critical" ? "destructive" : "default",
      });
    });
  }, [alerts, toast]);

  return {
    alerts,
    metrics,
    isLoading,
    refreshMetrics: calculateMetrics,
    showAlertNotifications,
  };
}
