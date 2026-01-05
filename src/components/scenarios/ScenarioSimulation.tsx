import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Plus, 
  TrendingUp, 
  TrendingDown,
  Euro,
  Droplets,
  Zap,
  Leaf,
  Calculator,
  ArrowRight,
  Clock,
  Save,
  Trash2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

import type { Json } from "@/integrations/supabase/types";

interface Scenario {
  id: string;
  name: string;
  description: string | null;
  scenario_type: string;
  parameters: Json;
  projected_water_recovery_m3: number | null;
  projected_energy_recovery_kwh: number | null;
  projected_financial_recovery_eur: number | null;
  projected_co2_reduction_kg: number | null;
  investment_required_eur: number | null;
  payback_months: number | null;
  created_at: string;
}

interface ScenarioParams {
  leakRepairRate: number;
  efficiencyUpgrade: number;
  meterReplacement: number;
  pressureOptimization: number;
}

export function ScenarioSimulation() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("create");
  const [isSaving, setIsSaving] = useState(false);
  
  const [scenarioName, setScenarioName] = useState("");
  const [scenarioType, setScenarioType] = useState("intervention");
  const [params, setParams] = useState<ScenarioParams>({
    leakRepairRate: 50,
    efficiencyUpgrade: 30,
    meterReplacement: 20,
    pressureOptimization: 40,
  });

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      const { data, error } = await supabase
        .from("scenarios")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setScenarios(data || []);
    } catch (error) {
      console.error("Error fetching scenarios:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate projections based on parameters
  const calculateProjections = () => {
    // Base losses (would come from actual data in production)
    const baseWaterLoss = 12500; // m³/year
    const baseEnergyLoss = 45000; // kWh/year
    const waterPrice = 2.5; // €/m³
    const energyPrice = 0.15; // €/kWh
    const co2PerKwh = 0.4; // kg CO₂/kWh

    // Calculate recovery based on intervention rates
    const waterRecovery = baseWaterLoss * (
      (params.leakRepairRate / 100) * 0.6 +
      (params.meterReplacement / 100) * 0.2 +
      (params.pressureOptimization / 100) * 0.2
    );

    const energyRecovery = baseEnergyLoss * (
      (params.efficiencyUpgrade / 100) * 0.5 +
      (params.pressureOptimization / 100) * 0.3 +
      (params.meterReplacement / 100) * 0.2
    );

    const financialRecovery = (waterRecovery * waterPrice) + (energyRecovery * energyPrice);
    const co2Reduction = energyRecovery * co2PerKwh;

    // Investment calculation
    const investment = 
      params.leakRepairRate * 500 +
      params.efficiencyUpgrade * 800 +
      params.meterReplacement * 300 +
      params.pressureOptimization * 400;

    const paybackMonths = Math.ceil((investment / (financialRecovery / 12)));

    return {
      waterRecovery: Math.round(waterRecovery),
      energyRecovery: Math.round(energyRecovery),
      financialRecovery: Math.round(financialRecovery),
      co2Reduction: Math.round(co2Reduction),
      investment: Math.round(investment),
      paybackMonths: Math.min(paybackMonths, 120),
    };
  };

  const projections = calculateProjections();

  const saveScenario = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to save scenarios",
        variant: "destructive",
      });
      return;
    }

    if (!scenarioName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for the scenario",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      const insertData = {
        user_id: user.id,
        name: scenarioName,
        scenario_type: scenarioType,
        parameters: JSON.parse(JSON.stringify(params)),
        projected_water_recovery_m3: projections.waterRecovery,
        projected_energy_recovery_kwh: projections.energyRecovery,
        projected_financial_recovery_eur: projections.financialRecovery,
        projected_co2_reduction_kg: projections.co2Reduction,
        investment_required_eur: projections.investment,
        payback_months: projections.paybackMonths,
      };
      const { error } = await supabase.from("scenarios").insert(insertData);

      if (error) throw error;

      toast({
        title: "Scenario saved",
        description: "Your scenario has been saved successfully",
      });

      setScenarioName("");
      fetchScenarios();
      setActiveTab("compare");
    } catch (error: any) {
      toast({
        title: "Save failed",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const deleteScenario = async (id: string) => {
    try {
      const { error } = await supabase.from("scenarios").delete().eq("id", id);
      if (error) throw error;
      
      toast({
        title: "Scenario deleted",
        description: "The scenario has been removed",
      });
      
      fetchScenarios();
    } catch (error: any) {
      toast({
        title: "Delete failed",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    }
  };

  const formatNumber = (num: number | null) => {
    if (num === null) return "—";
    return num.toLocaleString("de-DE");
  };

  // Baseline "do nothing" scenario
  const baselineScenario = {
    waterRecovery: 0,
    energyRecovery: 0,
    financialRecovery: 0,
    co2Reduction: 0,
    investment: 0,
    paybackMonths: 0,
  };

  return (
    <div className="container py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif font-semibold tracking-tight">Scenario Simulation</h1>
        <p className="text-muted-foreground">
          Compare intervention outcomes and recovery projections
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="create">Create Scenario</TabsTrigger>
          <TabsTrigger value="compare">Compare Scenarios</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Parameters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Intervention Parameters
                </CardTitle>
                <CardDescription>
                  Adjust intervention rates to see projected outcomes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <Label>Leak Repair Rate</Label>
                    <span className="text-sm font-medium">{params.leakRepairRate}%</span>
                  </div>
                  <Slider
                    value={[params.leakRepairRate]}
                    onValueChange={([value]) => setParams({ ...params, leakRepairRate: value })}
                    max={100}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Percentage of detected leaks to be repaired
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between">
                    <Label>Energy Efficiency Upgrade</Label>
                    <span className="text-sm font-medium">{params.efficiencyUpgrade}%</span>
                  </div>
                  <Slider
                    value={[params.efficiencyUpgrade]}
                    onValueChange={([value]) => setParams({ ...params, efficiencyUpgrade: value })}
                    max={100}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Infrastructure upgrade coverage
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between">
                    <Label>Meter Replacement</Label>
                    <span className="text-sm font-medium">{params.meterReplacement}%</span>
                  </div>
                  <Slider
                    value={[params.meterReplacement]}
                    onValueChange={([value]) => setParams({ ...params, meterReplacement: value })}
                    max={100}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Smart meter deployment rate
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between">
                    <Label>Pressure Optimization</Label>
                    <span className="text-sm font-medium">{params.pressureOptimization}%</span>
                  </div>
                  <Slider
                    value={[params.pressureOptimization]}
                    onValueChange={([value]) => setParams({ ...params, pressureOptimization: value })}
                    max={100}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Network pressure management coverage
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Projections */}
            <div className="space-y-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    Projected Recovery
                  </CardTitle>
                  <CardDescription>
                    Annual impact based on current parameters
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-card rounded-lg border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Droplets className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">Water Recovery</span>
                      </div>
                      <p className="text-2xl font-serif font-semibold mt-2">
                        {formatNumber(projections.waterRecovery)} m³
                      </p>
                    </div>

                    <div className="p-4 bg-card rounded-lg border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm">Energy Recovery</span>
                      </div>
                      <p className="text-2xl font-serif font-semibold mt-2">
                        {formatNumber(projections.energyRecovery)} kWh
                      </p>
                    </div>

                    <div className="p-4 bg-card rounded-lg border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Euro className="h-4 w-4 text-accent" />
                        <span className="text-sm">Financial Recovery</span>
                      </div>
                      <p className="text-2xl font-serif font-semibold mt-2 text-accent">
                        €{formatNumber(projections.financialRecovery)}
                      </p>
                    </div>

                    <div className="p-4 bg-card rounded-lg border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Leaf className="h-4 w-4 text-accent" />
                        <span className="text-sm">CO₂ Reduction</span>
                      </div>
                      <p className="text-2xl font-serif font-semibold mt-2">
                        {formatNumber(projections.co2Reduction)} kg
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Investment Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                    <span className="text-muted-foreground">Required Investment</span>
                    <span className="text-xl font-semibold">€{formatNumber(projections.investment)}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Payback Period
                    </span>
                    <span className="text-xl font-semibold">{projections.paybackMonths} months</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-accent/10 rounded-lg">
                    <span className="text-accent font-medium">5-Year ROI</span>
                    <span className="text-xl font-semibold text-accent">
                      {((projections.financialRecovery * 5 - projections.investment) / projections.investment * 100).toFixed(0)}%
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Save Scenario */}
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                    <Label>Scenario Name</Label>
                    <Input
                      value={scenarioName}
                      onChange={(e) => setScenarioName(e.target.value)}
                      placeholder="e.g., Aggressive Leak Repair 2025"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Scenario Type</Label>
                    <Select value={scenarioType} onValueChange={setScenarioType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="intervention">Intervention</SelectItem>
                        <SelectItem value="optimistic">Optimistic</SelectItem>
                        <SelectItem value="pessimistic">Conservative</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={saveScenario} disabled={isSaving} className="w-full">
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? "Saving..." : "Save Scenario"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="compare" className="space-y-6 mt-6">
          {/* Baseline vs Current */}
          <Card>
            <CardHeader>
              <CardTitle>Do Nothing vs Intervene</CardTitle>
              <CardDescription>
                Compare baseline continuation with active intervention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Baseline */}
                <div className="p-6 bg-muted/30 rounded-lg border border-dashed">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingDown className="h-5 w-5 text-destructive" />
                    <h3 className="font-semibold">Do Nothing (Baseline)</h3>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Annual Value Lost</span>
                      <span className="font-medium text-destructive">€52,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Water Loss Continues</span>
                      <span className="font-medium">12,500 m³</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Energy Waste</span>
                      <span className="font-medium">45,000 kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">CO₂ Emissions</span>
                      <span className="font-medium">18,000 kg</span>
                    </div>
                  </div>
                </div>

                {/* Intervention */}
                <div className="p-6 bg-accent/10 rounded-lg border border-accent/30">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    <h3 className="font-semibold">Active Intervention</h3>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Annual Value Recovered</span>
                      <span className="font-medium text-accent">€{formatNumber(projections.financialRecovery)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Water Saved</span>
                      <span className="font-medium">{formatNumber(projections.waterRecovery)} m³</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Energy Saved</span>
                      <span className="font-medium">{formatNumber(projections.energyRecovery)} kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">CO₂ Avoided</span>
                      <span className="font-medium">{formatNumber(projections.co2Reduction)} kg</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-primary/5 rounded-lg flex items-center justify-center gap-4">
                <span className="text-muted-foreground">Net Annual Benefit:</span>
                <span className="text-2xl font-serif font-semibold text-accent">
                  €{formatNumber(projections.financialRecovery)}
                </span>
                <ArrowRight className="h-4 w-4" />
                <span className="text-muted-foreground">5-Year Total:</span>
                <span className="text-2xl font-serif font-semibold text-accent">
                  €{formatNumber(projections.financialRecovery * 5 - projections.investment)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Saved Scenarios */}
          <Card>
            <CardHeader>
              <CardTitle>Saved Scenarios</CardTitle>
              <CardDescription>Compare your saved intervention scenarios</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-muted-foreground text-center py-8">Loading scenarios...</p>
              ) : scenarios.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No saved scenarios yet.</p>
                  <Button variant="outline" onClick={() => setActiveTab("create")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Scenario
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {scenarios.map((scenario) => (
                    <motion.div
                      key={scenario.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{scenario.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {scenario.scenario_type} • Created {new Date(scenario.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteScenario(scenario.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 mt-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Water</span>
                          <p className="font-medium">{formatNumber(scenario.projected_water_recovery_m3)} m³</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Energy</span>
                          <p className="font-medium">{formatNumber(scenario.projected_energy_recovery_kwh)} kWh</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Financial</span>
                          <p className="font-medium text-accent">€{formatNumber(scenario.projected_financial_recovery_eur)}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Payback</span>
                          <p className="font-medium">{scenario.payback_months} months</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
