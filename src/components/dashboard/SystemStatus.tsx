import { motion } from "framer-motion";
import { Activity, Database, Shield, Clock } from "lucide-react";

interface StatusItem {
  label: string;
  status: "healthy" | "warning" | "critical";
  detail: string;
  icon: React.ElementType;
}

const statusItems: StatusItem[] = [
  {
    label: "Data Pipeline",
    status: "healthy",
    detail: "Last sync: 2 hours ago",
    icon: Database,
  },
  {
    label: "AI Analysis",
    status: "healthy",
    detail: "All models operational",
    icon: Activity,
  },
  {
    label: "Data Integrity",
    status: "healthy",
    detail: "98.7% coverage",
    icon: Shield,
  },
  {
    label: "Next Scheduled Run",
    status: "healthy",
    detail: "In 4 hours",
    icon: Clock,
  },
];

export function SystemStatus() {
  const getStatusDot = (status: StatusItem["status"]) => {
    const colors = {
      healthy: "bg-success",
      warning: "bg-warning",
      critical: "bg-destructive",
    };
    return <span className={`w-2 h-2 rounded-full ${colors[status]}`} />;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="bg-card border border-border rounded-lg p-5"
    >
      <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
        System Status
      </h3>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statusItems.map((item) => (
          <div key={item.label} className="flex items-start gap-3">
            <div className="p-1.5 rounded bg-muted">
              <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {getStatusDot(item.status)}
                <span className="text-sm font-medium truncate">{item.label}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
