import { motion } from "framer-motion";
import { TrendingUp, Target, Calendar } from "lucide-react";

interface ProjectionData {
  scenario: string;
  recoveryAmount: number;
  timeframe: string;
  confidence: number;
}

const projections: ProjectionData[] = [
  {
    scenario: "With recommended actions",
    recoveryAmount: 847000,
    timeframe: "12 months",
    confidence: 85,
  },
  {
    scenario: "Current trajectory",
    recoveryAmount: 0,
    timeframe: "12 months",
    confidence: 95,
  },
];

export function RecoveryProjection() {
  const potentialRecovery = projections[0].recoveryAmount;
  const currentLosses = 1240000; // Annual losses
  const recoveryPercentage = Math.round((potentialRecovery / currentLosses) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="bg-card border border-border rounded-lg p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-lg bg-accent/10 text-accent">
          <Target className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-serif text-lg font-semibold">Value Recovery Projection</h2>
          <p className="text-sm text-muted-foreground">Expected outcomes with intervention</p>
        </div>
      </div>

      {/* Main projection */}
      <div className="bg-muted/50 rounded-lg p-5 mb-6">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-serif text-4xl font-bold text-accent">
            €{potentialRecovery.toLocaleString()}
          </span>
          <span className="text-muted-foreground">/year</span>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Recoverable value with recommended actions
        </p>
        
        {/* Progress visualization */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Recovery potential</span>
            <span className="font-medium">{recoveryPercentage}% of annual losses</span>
          </div>
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${recoveryPercentage}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-accent rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Comparison */}
      <div className="space-y-3">
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Scenario Comparison
        </h3>
        
        {projections.map((proj, index) => (
          <div
            key={proj.scenario}
            className={`flex items-center justify-between p-3 rounded-lg border ${
              index === 0 ? "border-accent/30 bg-accent/5" : "border-border"
            }`}
          >
            <div className="flex items-center gap-3">
              {index === 0 ? (
                <TrendingUp className="h-4 w-4 text-accent" />
              ) : (
                <Calendar className="h-4 w-4 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium">{proj.scenario}</p>
                <p className="text-xs text-muted-foreground">{proj.timeframe}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-serif font-semibold ${index === 0 ? "text-accent" : "text-muted-foreground"}`}>
                {proj.recoveryAmount > 0 ? `+€${proj.recoveryAmount.toLocaleString()}` : "€0"}
              </p>
              <p className="text-xs text-muted-foreground">{proj.confidence}% confidence</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
