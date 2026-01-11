import { motion } from "framer-motion";
import { Target, Leaf, Droplets, Zap, TrendingUp, MapPin, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useCityProfile } from "@/hooks/useCityProfile";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

interface ProgressItemProps {
  label: string;
  current: number;
  target: number;
  icon: React.ElementType;
  color: string;
}

function ProgressItem({ label, current, target, icon: Icon, color }: ProgressItemProps) {
  const percentage = Math.min((current / target) * 100, 100);
  const isOnTrack = percentage >= 50;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${color}`} />
          <span className="text-sm font-medium">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-semibold">{current.toFixed(1)}%</span>
          <span className="text-xs text-muted-foreground"> / {target}%</span>
        </div>
      </div>
      <div className="relative">
        <Progress value={percentage} className="h-2" />
        <div
          className="absolute top-0 h-2 w-0.5 bg-foreground/50"
          style={{ left: `${Math.min(target, 100)}%` }}
        />
      </div>
      <p className={`text-xs ${isOnTrack ? "text-accent" : "text-amber-500"}`}>
        {isOnTrack ? "On track" : "Needs attention"} · {percentage.toFixed(0)}% of target
      </p>
    </div>
  );
}

export function SustainabilityProgress() {
  const { profile, isLoading } = useCityProfile();

  // Simulated current performance data (in production, this would come from actual metrics)
  const currentPerformance = {
    co2_reduction: 42,
    water_loss_reduction: 18,
    energy_efficiency: 28,
    renewable_energy: 65,
  };

  const radarData = [
    {
      metric: "CO₂ Reduction",
      current: currentPerformance.co2_reduction,
      target: profile.co2_reduction_target_pct,
    },
    {
      metric: "Water Loss",
      current: currentPerformance.water_loss_reduction,
      target: profile.water_loss_reduction_target_pct,
    },
    {
      metric: "Energy Efficiency",
      current: currentPerformance.energy_efficiency,
      target: profile.energy_efficiency_target_pct,
    },
    {
      metric: "Renewables",
      current: currentPerformance.renewable_energy,
      target: profile.renewable_energy_target_pct,
    },
  ];

  const barData = [
    {
      name: "CO₂",
      current: currentPerformance.co2_reduction,
      target: profile.co2_reduction_target_pct,
      fill: "hsl(var(--accent))",
    },
    {
      name: "Water",
      current: currentPerformance.water_loss_reduction,
      target: profile.water_loss_reduction_target_pct,
      fill: "hsl(210, 100%, 50%)",
    },
    {
      name: "Energy",
      current: currentPerformance.energy_efficiency,
      target: profile.energy_efficiency_target_pct,
      fill: "hsl(45, 100%, 50%)",
    },
    {
      name: "Renewable",
      current: currentPerformance.renewable_energy,
      target: profile.renewable_energy_target_pct,
      fill: "hsl(142, 76%, 36%)",
    },
  ];

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-48" />
          <div className="h-4 bg-muted rounded w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-accent" />
                Sustainability Progress
              </CardTitle>
              <CardDescription>
                Current performance vs. {profile.target_year} targets
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-sm font-medium">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                {profile.city_name}, {profile.country}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />
                Pop. {profile.population.toLocaleString()}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Comparison Bar Chart */}
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" barGap={4}>
                <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number, name: string) => [`${value}%`, name === "current" ? "Current" : "Target"]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="current" name="Current" radius={[0, 4, 4, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} opacity={0.8} />
                  ))}
                </Bar>
                <Bar dataKey="target" name="Target" fill="hsl(var(--muted))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Progress Items */}
          <div className="grid gap-4 pt-4 border-t">
            <ProgressItem
              label="CO₂ Emission Reduction"
              current={currentPerformance.co2_reduction}
              target={profile.co2_reduction_target_pct}
              icon={Leaf}
              color="text-accent"
            />
            <ProgressItem
              label="Water Loss Reduction"
              current={currentPerformance.water_loss_reduction}
              target={profile.water_loss_reduction_target_pct}
              icon={Droplets}
              color="text-blue-500"
            />
            <ProgressItem
              label="Energy Efficiency"
              current={currentPerformance.energy_efficiency}
              target={profile.energy_efficiency_target_pct}
              icon={Zap}
              color="text-yellow-500"
            />
            <ProgressItem
              label="Renewable Energy"
              current={currentPerformance.renewable_energy}
              target={profile.renewable_energy_target_pct}
              icon={TrendingUp}
              color="text-green-500"
            />
          </div>

          {/* Summary */}
          <div className="bg-muted/50 rounded-lg p-4 mt-4">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{profile.city_name}</span> is making progress toward its{" "}
              <span className="font-medium text-foreground">{profile.target_year}</span> sustainability goals.
              Focus areas: water infrastructure and energy efficiency improvements.
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
