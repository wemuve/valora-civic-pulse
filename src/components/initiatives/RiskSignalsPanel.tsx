import { motion } from "framer-motion";
import { 
  AlertTriangle, 
  TrendingDown, 
  Clock, 
  MessageSquareOff,
  GitBranch,
  FileWarning,
  CheckCircle2,
  Euro
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRiskSignals, useResolveRiskSignal, RiskSignal } from "@/hooks/useInitiatives";
import { formatDistanceToNow } from "date-fns";

const signalTypeConfig: Record<string, { icon: typeof AlertTriangle; label: string; color: string }> = {
  scope_drift: { icon: GitBranch, label: "Scope Drift", color: "text-purple-500" },
  budget_pressure: { icon: Euro, label: "Budget Pressure", color: "text-orange-500" },
  timeline_erosion: { icon: Clock, label: "Timeline Erosion", color: "text-red-500" },
  dependency_risk: { icon: TrendingDown, label: "Dependency Risk", color: "text-yellow-600" },
  update_silence: { icon: MessageSquareOff, label: "Update Silence", color: "text-gray-500" },
  narrative_inconsistency: { icon: FileWarning, label: "Inconsistency", color: "text-blue-500" },
};

const severityColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  high: "bg-orange-500/10 text-orange-600 border-orange-200",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  low: "bg-muted text-muted-foreground border-border",
};

function RiskSignalCard({ signal, index }: { signal: any; index: number }) {
  const { mutate: resolveRisk, isPending } = useResolveRiskSignal();
  const config = signalTypeConfig[signal.signal_type] || signalTypeConfig.scope_drift;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className={`p-3 rounded-lg border ${
        signal.severity === "critical" ? "border-destructive/30 bg-destructive/5" :
        signal.severity === "high" ? "border-warning/30 bg-warning/5" :
        "border-border bg-card"
      }`}>
        <div className="flex items-start gap-3">
          <div className={`p-1.5 rounded ${
            signal.severity === "critical" ? "bg-destructive/10" :
            signal.severity === "high" ? "bg-warning/10" :
            "bg-muted"
          }`}>
            <Icon className={`h-4 w-4 ${config.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium truncate">{signal.title}</span>
              <Badge variant="outline" className={`text-xs ${severityColors[signal.severity]}`}>
                {signal.severity}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {signal.description}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {signal.initiatives?.title && (
                  <span className="truncate">
                    {signal.initiatives.title}
                  </span>
                )}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(signal.created_at), { addSuffix: true })}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 px-2 text-xs"
                  onClick={() => resolveRisk(signal.id)}
                  disabled={isPending}
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Resolve
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function RiskSignalsPanel() {
  const { data: signals, isLoading } = useRiskSignals();

  const criticalCount = signals?.filter(s => s.severity === "critical").length || 0;
  const highCount = signals?.filter(s => s.severity === "high").length || 0;

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="h-5 bg-muted rounded w-32 animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Risk Signals
            </CardTitle>
            <CardDescription className="text-xs">
              Early detection indicators
            </CardDescription>
          </div>
          {(criticalCount > 0 || highCount > 0) && (
            <div className="flex gap-1">
              {criticalCount > 0 && (
                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 text-xs">
                  {criticalCount} critical
                </Badge>
              )}
              {highCount > 0 && (
                <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30 text-xs">
                  {highCount} high
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {signals && signals.length > 0 ? (
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {signals.map((signal, index) => (
              <RiskSignalCard key={signal.id} signal={signal} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CheckCircle2 className="h-10 w-10 text-accent mx-auto mb-3" />
            <p className="text-sm font-medium">All Clear</p>
            <p className="text-xs text-muted-foreground">
              No active risk signals detected
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
