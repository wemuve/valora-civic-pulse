import { motion } from "framer-motion";
import { MapPin, Droplets, Zap, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface LossCardProps {
  zone: string;
  type: "water" | "energy";
  estimatedLoss: number;
  unit: string;
  financialImpact: number;
  confidence: number;
  priority: "high" | "medium" | "low";
  trend: "increasing" | "stable" | "decreasing";
  delay?: number;
}

export function LossCard({
  zone,
  type,
  estimatedLoss,
  unit,
  financialImpact,
  confidence,
  priority,
  trend,
  delay = 0,
}: LossCardProps) {
  const Icon = type === "water" ? Droplets : Zap;
  
  const getPriorityStyles = () => {
    switch (priority) {
      case "high":
        return "bg-destructive/10 text-destructive border-destructive/20";
      case "medium":
        return "bg-warning/10 text-warning border-warning/20";
      case "low":
        return "bg-success/10 text-success border-success/20";
    }
  };

  const getTrendLabel = () => {
    switch (trend) {
      case "increasing":
        return "Trend: Increasing";
      case "decreasing":
        return "Trend: Improving";
      default:
        return "Trend: Stable";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay }}
      className="bg-card border border-border rounded-lg p-5 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${type === "water" ? "bg-info/10 text-info" : "bg-warning/10 text-warning"}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium text-sm">{zone}</span>
            </div>
            <span className="text-xs text-muted-foreground capitalize">{type} anomaly</span>
          </div>
        </div>
        <Badge variant="outline" className={`text-xs ${getPriorityStyles()}`}>
          {priority} priority
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Estimated Loss</p>
          <p className="font-serif text-xl font-semibold">
            {estimatedLoss.toLocaleString()} <span className="text-sm text-muted-foreground">{unit}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Financial Impact</p>
          <p className="font-serif text-xl font-semibold">
            €{financialImpact.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">
            Confidence: <span className="font-medium text-foreground">{confidence}%</span>
          </span>
          <span className="text-xs text-muted-foreground">{getTrendLabel()}</span>
        </div>
        <button className="text-xs font-medium text-accent hover:text-accent/80 transition-colors opacity-0 group-hover:opacity-100">
          View Details →
        </button>
      </div>
    </motion.div>
  );
}
