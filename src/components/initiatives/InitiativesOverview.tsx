import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Building2, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  Plus,
  ChevronRight,
  Clock,
  Euro,
  Target
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useInitiatives, Initiative } from "@/hooks/useInitiatives";
import { CreateInitiativeDialog } from "./CreateInitiativeDialog";
import { RiskSignalsPanel } from "./RiskSignalsPanel";
import { formatDistanceToNow } from "date-fns";

const statusColors: Record<string, string> = {
  planning: "bg-blue-500/10 text-blue-600 border-blue-200",
  active: "bg-accent/10 text-accent border-accent/30",
  on_hold: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  completed: "bg-green-500/10 text-green-600 border-green-200",
  cancelled: "bg-muted text-muted-foreground border-border",
};

const priorityColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  high: "bg-orange-500/10 text-orange-600 border-orange-200",
  medium: "bg-blue-500/10 text-blue-600 border-blue-200",
  low: "bg-muted text-muted-foreground border-border",
};

function InitiativeCard({ initiative, index }: { initiative: Initiative; index: number }) {
  const unresolvedRisks = initiative.risk_signals?.filter(r => !r.is_resolved) || [];
  const criticalRisks = unresolvedRisks.filter(r => r.severity === "critical" || r.severity === "high");
  
  const budgetProgress = initiative.budget_eur && initiative.budget_spent_eur 
    ? Math.min(100, (initiative.budget_spent_eur / initiative.budget_eur) * 100)
    : 0;

  const lastUpdateAge = initiative.last_update_at 
    ? formatDistanceToNow(new Date(initiative.last_update_at), { addSuffix: true })
    : "No updates";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={`group hover:shadow-md transition-all duration-200 ${criticalRisks.length > 0 ? "border-warning/50" : ""}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base font-medium group-hover:text-accent transition-colors">
                  {initiative.title}
                </CardTitle>
                {criticalRisks.length > 0 && (
                  <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30 text-xs">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {criticalRisks.length} risk{criticalRisks.length > 1 ? "s" : ""}
                  </Badge>
                )}
              </div>
              <CardDescription className="line-clamp-2">
                {initiative.description || "No description provided"}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={priorityColors[initiative.priority]}>
                {initiative.priority}
              </Badge>
              <Badge variant="outline" className={statusColors[initiative.status]}>
                {initiative.status.replace("_", " ")}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-3 gap-4 text-sm">
            {/* Department */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <span className="truncate">
                {initiative.departments?.short_name || "Unassigned"}
              </span>
            </div>
            
            {/* Timeline */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span className="truncate">
                {initiative.target_end_date 
                  ? new Date(initiative.target_end_date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })
                  : "No deadline"
                }
              </span>
            </div>
            
            {/* Last Update */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="truncate text-xs">{lastUpdateAge}</span>
            </div>
          </div>
          
          {/* Budget Progress */}
          {initiative.budget_eur && (
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Euro className="h-3 w-3" />
                  Budget utilization
                </span>
                <span className={`font-medium ${budgetProgress > 90 ? "text-warning" : ""}`}>
                  {budgetProgress.toFixed(0)}%
                </span>
              </div>
              <Progress 
                value={budgetProgress} 
                className="h-1.5"
              />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function InitiativesOverview() {
  const { data: initiatives, isLoading } = useInitiatives();
  const [showCreate, setShowCreate] = useState(false);

  const activeInitiatives = initiatives?.filter(i => i.status === "active") || [];
  const atRiskCount = initiatives?.filter(i => 
    i.risk_signals?.some(r => !r.is_resolved && (r.severity === "critical" || r.severity === "high"))
  ).length || 0;

  if (isLoading) {
    return (
      <div className="container py-8 space-y-6">
        <div className="h-8 bg-muted rounded w-64 animate-pulse" />
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 bg-muted rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Cross-Department Initiatives</h1>
          <p className="text-muted-foreground">
            Portfolio overview with early risk detection · Leadership view
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Initiative
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Target className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{activeInitiatives.length}</p>
                <p className="text-xs text-muted-foreground">Active Initiatives</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${atRiskCount > 0 ? "bg-warning/10" : "bg-green-500/10"}`}>
                <AlertTriangle className={`h-5 w-5 ${atRiskCount > 0 ? "text-warning" : "text-green-600"}`} />
              </div>
              <div>
                <p className="text-2xl font-semibold">{atRiskCount}</p>
                <p className="text-xs text-muted-foreground">At Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Building2 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {new Set(initiatives?.map(i => i.lead_department_id).filter(Boolean)).size}
                </p>
                <p className="text-xs text-muted-foreground">Departments Involved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {initiatives?.filter(i => i.status === "completed").length || 0}
                </p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Initiative List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold">Initiative Portfolio</h2>
            <span className="text-sm text-muted-foreground">
              {initiatives?.length || 0} total
            </span>
          </div>
          
          {initiatives && initiatives.length > 0 ? (
            <div className="space-y-3">
              {initiatives.map((initiative, index) => (
                <InitiativeCard key={initiative.id} initiative={initiative} index={index} />
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-1">No initiatives yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first cross-department initiative to start tracking
                </p>
                <Button variant="outline" onClick={() => setShowCreate(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Initiative
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Risk Signals Panel */}
        <div className="space-y-4">
          <RiskSignalsPanel />
        </div>
      </div>

      <CreateInitiativeDialog open={showCreate} onOpenChange={setShowCreate} />
    </div>
  );
}
