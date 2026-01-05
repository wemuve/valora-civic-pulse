import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";

interface PriorityAction {
  id: string;
  title: string;
  zone: string;
  type: "water" | "energy";
  estimatedRecovery: number;
  effort: "low" | "medium" | "high";
  roi: number;
  status: "pending" | "in_progress" | "completed";
}

const mockActions: PriorityAction[] = [
  {
    id: "1",
    title: "Repair distribution main leak",
    zone: "District North-3",
    type: "water",
    estimatedRecovery: 45000,
    effort: "medium",
    roi: 340,
    status: "pending",
  },
  {
    id: "2",
    title: "Replace aging meters in commercial zone",
    zone: "Central Business District",
    type: "energy",
    estimatedRecovery: 28000,
    effort: "high",
    roi: 180,
    status: "in_progress",
  },
  {
    id: "3",
    title: "Adjust pressure regulation valve",
    zone: "Industrial Park East",
    type: "water",
    estimatedRecovery: 15000,
    effort: "low",
    roi: 520,
    status: "pending",
  },
  {
    id: "4",
    title: "Inspect transformer substation",
    zone: "Residential Zone B",
    type: "energy",
    estimatedRecovery: 12000,
    effort: "low",
    roi: 290,
    status: "pending",
  },
];

export function PriorityActionsList() {
  const getStatusIcon = (status: PriorityAction["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-warning" />;
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getEffortBadge = (effort: PriorityAction["effort"]) => {
    const styles = {
      low: "bg-success/10 text-success",
      medium: "bg-warning/10 text-warning",
      high: "bg-destructive/10 text-destructive",
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[effort]}`}>
        {effort} effort
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="bg-card border border-border rounded-lg"
    >
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold">Priority Actions</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Ranked by ROI and impact</p>
          </div>
          <button className="text-sm text-accent hover:text-accent/80 transition-colors flex items-center gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="divide-y divide-border">
        {mockActions.map((action, index) => (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
            className="p-4 hover:bg-muted/30 transition-colors group cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getStatusIcon(action.status)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-sm group-hover:text-accent transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {action.zone} · {action.type}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-serif font-semibold text-accent">
                      €{action.estimatedRecovery.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">est. recovery/yr</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  {getEffortBadge(action.effort)}
                  <span className="text-xs text-muted-foreground">
                    ROI: <span className="font-medium text-foreground">{action.roi}%</span>
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
