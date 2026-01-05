import { motion } from "framer-motion";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  unit?: string;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  variant?: "default" | "accent" | "warning";
  delay?: number;
}

export function MetricCard({
  title,
  value,
  unit,
  change,
  changeLabel,
  icon: Icon,
  variant = "default",
  delay = 0,
}: MetricCardProps) {
  const getTrendIcon = () => {
    if (change === undefined) return null;
    if (change > 0) return <TrendingUp className="h-3.5 w-3.5" />;
    if (change < 0) return <TrendingDown className="h-3.5 w-3.5" />;
    return <Minus className="h-3.5 w-3.5" />;
  };

  const getTrendColor = () => {
    if (change === undefined) return "";
    // For losses, negative is good (reduction)
    if (change < 0) return "text-success";
    if (change > 0) return "text-destructive";
    return "text-muted-foreground";
  };

  const getIconBg = () => {
    switch (variant) {
      case "accent":
        return "bg-accent/10 text-accent";
      case "warning":
        return "bg-warning/10 text-warning";
      default:
        return "bg-primary/10 text-primary";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-card border border-border rounded-lg p-6 hover:shadow-sm transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-lg ${getIconBg()}`}>
          <Icon className="h-5 w-5" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-sm ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="font-medium">{Math.abs(change)}%</span>
          </div>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="metric-label">{title}</h3>
        <div className="flex items-baseline gap-1.5">
          <span className="metric-value text-foreground">{value}</span>
          {unit && (
            <span className="text-lg text-muted-foreground font-medium">{unit}</span>
          )}
        </div>
        {changeLabel && (
          <p className="text-sm text-muted-foreground mt-2">{changeLabel}</p>
        )}
      </div>
    </motion.div>
  );
}
