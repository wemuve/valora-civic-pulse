import { motion } from "framer-motion";
import { AlertTriangle, Bell, X, Leaf, Droplets, Zap, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePerformanceAlerts } from "@/hooks/usePerformanceAlerts";

const iconMap = {
  co2: Leaf,
  water: Droplets,
  energy: Zap,
  renewable: TrendingUp,
};

const colorMap = {
  co2: "text-accent",
  water: "text-blue-500",
  energy: "text-yellow-500",
  renewable: "text-green-500",
};

export function PerformanceAlerts() {
  const { alerts, isLoading } = usePerformanceAlerts();

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader className="pb-2">
          <div className="h-5 bg-muted rounded w-32" />
        </CardHeader>
        <CardContent>
          <div className="h-20 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-accent/20 bg-accent/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-accent/10">
                <Bell className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium">All Systems On Track</p>
                <p className="text-xs text-muted-foreground">
                  Performance metrics are within target thresholds
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-warning" />
          <h3 className="text-sm font-medium">Performance Alerts</h3>
          <Badge variant="secondary" className="text-xs">
            {alerts.length}
          </Badge>
        </div>
      </div>

      <div className="space-y-2">
        {alerts.map((alert, index) => {
          const Icon = iconMap[alert.type];
          const colorClass = colorMap[alert.type];

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`${
                  alert.severity === "critical"
                    ? "border-destructive/30 bg-destructive/5"
                    : "border-warning/30 bg-warning/5"
                }`}
              >
                <CardContent className="py-3 px-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-1.5 rounded-full ${
                        alert.severity === "critical"
                          ? "bg-destructive/10"
                          : "bg-warning/10"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          alert.severity === "critical"
                            ? "text-destructive"
                            : "text-warning"
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{alert.metric}</span>
                        <Badge
                          variant={alert.severity === "critical" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{alert.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs">
                        <span>
                          Current: <span className="font-medium">{alert.current.toFixed(1)}%</span>
                        </span>
                        <span>
                          Target: <span className="font-medium">{alert.target}%</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
