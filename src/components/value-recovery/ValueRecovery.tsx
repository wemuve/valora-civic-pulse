import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Euro, 
  Droplets, 
  Zap, 
  Leaf, 
  TrendingUp,
  BarChart3,
  PieChart
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface RecoveryStats {
  totalWaterLoss: number;
  totalEnergyLoss: number;
  totalFinancialImpact: number;
  totalCo2Impact: number;
  resolvedWaterRecovery: number;
  resolvedEnergyRecovery: number;
  resolvedFinancialRecovery: number;
}

export function ValueRecovery() {
  const [stats, setStats] = useState<RecoveryStats>({
    totalWaterLoss: 0,
    totalEnergyLoss: 0,
    totalFinancialImpact: 0,
    totalCo2Impact: 0,
    resolvedWaterRecovery: 0,
    resolvedEnergyRecovery: 0,
    resolvedFinancialRecovery: 0,
  });
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: anomalies, error } = await supabase
        .from("anomalies")
        .select("*");

      if (error) throw error;

      if (anomalies) {
        const resolved = anomalies.filter(a => a.status === "resolved");
        const active = anomalies.filter(a => a.status !== "resolved");

        setStats({
          totalWaterLoss: active.reduce((sum, a) => sum + (a.water_loss_m3 || 0), 0),
          totalEnergyLoss: active.reduce((sum, a) => sum + (a.energy_loss_kwh || 0), 0),
          totalFinancialImpact: active.reduce((sum, a) => sum + (a.financial_impact_eur || 0), 0),
          totalCo2Impact: active.reduce((sum, a) => sum + (a.co2_impact_kg || 0), 0),
          resolvedWaterRecovery: resolved.reduce((sum, a) => sum + (a.water_loss_m3 || 0), 0),
          resolvedEnergyRecovery: resolved.reduce((sum, a) => sum + (a.energy_loss_kwh || 0), 0),
          resolvedFinancialRecovery: resolved.reduce((sum, a) => sum + (a.financial_impact_eur || 0), 0),
        });

        // Generate monthly trend data
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const currentMonth = new Date().getMonth();
        const data = months.slice(0, currentMonth + 1).map((month, i) => ({
          month,
          loss: Math.max(0, stats.totalFinancialImpact * (1 - i * 0.05) + Math.random() * 2000),
          recovered: stats.resolvedFinancialRecovery * (i / (currentMonth + 1)) + Math.random() * 1000,
        }));
        setMonthlyData(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString("de-DE", { maximumFractionDigits: 0 });
  };

  const pieData = [
    { name: "Water Leaks", value: stats.totalWaterLoss * 2.5, color: "hsl(200, 70%, 50%)" },
    { name: "Energy Waste", value: stats.totalEnergyLoss * 0.15, color: "hsl(45, 90%, 50%)" },
  ];

  const recoveryRate = stats.totalFinancialImpact + stats.resolvedFinancialRecovery > 0
    ? (stats.resolvedFinancialRecovery / (stats.totalFinancialImpact + stats.resolvedFinancialRecovery)) * 100
    : 0;

  return (
    <div className="container py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif font-semibold tracking-tight">Value Recovery</h1>
        <p className="text-muted-foreground">
          Financial and environmental impact quantification
        </p>
      </div>

      {/* Main Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-destructive/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-destructive">
                <Euro className="h-5 w-5" />
                <span className="text-sm font-medium">Active Losses</span>
              </div>
              <p className="text-3xl font-serif font-semibold mt-2">
                €{formatNumber(stats.totalFinancialImpact)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Annual value being lost
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-accent">
                <TrendingUp className="h-5 w-5" />
                <span className="text-sm font-medium">Recovered</span>
              </div>
              <p className="text-3xl font-serif font-semibold mt-2">
                €{formatNumber(stats.resolvedFinancialRecovery)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Value successfully recovered
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-blue-500">
                <Droplets className="h-5 w-5" />
                <span className="text-sm font-medium">Water Saved</span>
              </div>
              <p className="text-3xl font-serif font-semibold mt-2">
                {formatNumber(stats.resolvedWaterRecovery)} m³
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Through resolved anomalies
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-accent">
                <Leaf className="h-5 w-5" />
                <span className="text-sm font-medium">CO₂ Avoided</span>
              </div>
              <p className="text-3xl font-serif font-semibold mt-2">
                {formatNumber(stats.resolvedEnergyRecovery * 0.4)} kg
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Environmental benefit
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Recovery Trend
            </CardTitle>
            <CardDescription>
              Monthly comparison of losses vs recovered value
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRecovered" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [`€${formatNumber(value)}`, ""]}
                  />
                  <Area
                    type="monotone"
                    dataKey="loss"
                    stroke="hsl(var(--destructive))"
                    fillOpacity={1}
                    fill="url(#colorLoss)"
                    name="Active Loss"
                  />
                  <Area
                    type="monotone"
                    dataKey="recovered"
                    stroke="hsl(var(--accent))"
                    fillOpacity={1}
                    fill="url(#colorRecovered)"
                    name="Recovered"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Loss Distribution
            </CardTitle>
            <CardDescription>
              Financial impact by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`€${formatNumber(value)}`, ""]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recovery Rate */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Recovery Performance</CardTitle>
          <CardDescription>
            Progress towards full value recovery
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Recovery Rate</span>
              <span className="font-medium">{recoveryRate.toFixed(1)}%</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${recoveryRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center pt-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-serif font-semibold">
                  €{formatNumber(stats.resolvedFinancialRecovery)}
                </p>
                <p className="text-sm text-muted-foreground">Recovered</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-serif font-semibold">
                  €{formatNumber(stats.totalFinancialImpact)}
                </p>
                <p className="text-sm text-muted-foreground">Remaining</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-serif font-semibold">
                  €{formatNumber(stats.totalFinancialImpact + stats.resolvedFinancialRecovery)}
                </p>
                <p className="text-sm text-muted-foreground">Total Identified</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
