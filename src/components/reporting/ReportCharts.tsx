import { useRef, useCallback } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import html2canvas from "html2canvas";

interface ReportChartsProps {
  reportData: any;
  chartType: "recovery" | "distribution" | "trend" | "comparison";
}

const CHART_COLORS = {
  primary: "hsl(213, 54%, 24%)",
  accent: "hsl(135, 18%, 55%)",
  muted: "hsl(40, 30%, 70%)",
  info: "hsl(213, 54%, 45%)",
  warning: "hsl(38, 70%, 50%)",
  destructive: "hsl(0, 45%, 45%)",
};

export function ReportCharts({ reportData, chartType }: ReportChartsProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  const getRecoveryTrendData = () => {
    if (!reportData) return [];
    
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const baseImpact = reportData.financialImpact || 50000;
    
    return months.map((month, i) => ({
      month,
      losses: Math.round(baseImpact * (1 - i * 0.05) + Math.random() * 5000),
      recovered: Math.round(baseImpact * 0.1 * (i + 1) + Math.random() * 3000),
    }));
  };

  const getDistributionData = () => {
    if (!reportData) return [];
    
    return [
      { name: "Water Loss", value: reportData.waterLoss || 1500, color: CHART_COLORS.primary },
      { name: "Energy Loss", value: reportData.energyLoss || 2500, color: CHART_COLORS.accent },
      { name: "Infrastructure", value: Math.round((reportData.financialImpact || 30000) * 0.3), color: CHART_COLORS.muted },
      { name: "Operations", value: Math.round((reportData.financialImpact || 30000) * 0.15), color: CHART_COLORS.info },
    ];
  };

  const getComparisonData = () => {
    if (!reportData?.scenarios) return [];
    
    return reportData.scenarios.slice(0, 5).map((scenario: any) => ({
      name: scenario.name?.substring(0, 15) || "Scenario",
      investment: Math.round(Number(scenario.investment_required_eur) || 0) / 1000,
      recovery: Math.round(Number(scenario.projected_financial_recovery_eur) || 0) / 1000,
    }));
  };

  const getSeverityData = () => {
    if (!reportData?.anomalies) return [];
    
    const severityCounts = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
    
    reportData.anomalies.forEach((a: any) => {
      const severity = a.severity as keyof typeof severityCounts;
      if (severityCounts[severity] !== undefined) {
        severityCounts[severity]++;
      }
    });

    return [
      { name: "Critical", value: severityCounts.critical, color: CHART_COLORS.destructive },
      { name: "High", value: severityCounts.high, color: CHART_COLORS.warning },
      { name: "Medium", value: severityCounts.medium, color: CHART_COLORS.info },
      { name: "Low", value: severityCounts.low, color: CHART_COLORS.accent },
    ].filter(d => d.value > 0);
  };

  const renderChart = () => {
    switch (chartType) {
      case "recovery":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={getRecoveryTrendData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 15%, 88%)" />
              <XAxis dataKey="month" stroke="hsl(213, 20%, 45%)" fontSize={12} />
              <YAxis stroke="hsl(213, 20%, 45%)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(40, 25%, 99%)",
                  border: "1px solid hsl(40, 15%, 88%)",
                  borderRadius: "6px",
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="losses"
                name="Losses (€)"
                stroke={CHART_COLORS.destructive}
                fill={CHART_COLORS.destructive}
                fillOpacity={0.2}
              />
              <Area
                type="monotone"
                dataKey="recovered"
                name="Recovered (€)"
                stroke={CHART_COLORS.accent}
                fill={CHART_COLORS.accent}
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case "distribution":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={getDistributionData()}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {getDistributionData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => `€${value.toLocaleString()}`}
                contentStyle={{
                  backgroundColor: "hsl(40, 25%, 99%)",
                  border: "1px solid hsl(40, 15%, 88%)",
                  borderRadius: "6px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case "trend":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={getSeverityData()}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {getSeverityData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => `${value} anomalies`}
                contentStyle={{
                  backgroundColor: "hsl(40, 25%, 99%)",
                  border: "1px solid hsl(40, 15%, 88%)",
                  borderRadius: "6px",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      case "comparison":
        const comparisonData = getComparisonData();
        if (comparisonData.length === 0) {
          return (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground">
              No scenario data available
            </div>
          );
        }
        return (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={comparisonData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 15%, 88%)" />
              <XAxis type="number" stroke="hsl(213, 20%, 45%)" fontSize={12} />
              <YAxis dataKey="name" type="category" width={100} stroke="hsl(213, 20%, 45%)" fontSize={11} />
              <Tooltip
                formatter={(value: number) => `€${(value * 1000).toLocaleString()}`}
                contentStyle={{
                  backgroundColor: "hsl(40, 25%, 99%)",
                  border: "1px solid hsl(40, 15%, 88%)",
                  borderRadius: "6px",
                }}
              />
              <Legend />
              <Bar dataKey="investment" name="Investment (k€)" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
              <Bar dataKey="recovery" name="Recovery (k€)" fill={CHART_COLORS.accent} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div ref={chartRef} className="bg-card p-4 rounded-lg border border-border">
      {renderChart()}
    </div>
  );
}

// Utility function to capture chart as image for PDF
export async function captureChartAsImage(element: HTMLElement): Promise<string | null> {
  try {
    const canvas = await html2canvas(element, {
      backgroundColor: "#FAFAF7",
      scale: 2,
      logging: false,
      useCORS: true,
    });
    return canvas.toDataURL("image/png");
  } catch (error) {
    console.error("Error capturing chart:", error);
    return null;
  }
}

// Chart configuration for different report types
export const chartConfigs = {
  executive: [
    { type: "recovery" as const, title: "Recovery Trend" },
    { type: "distribution" as const, title: "Loss Distribution" },
  ],
  loss: [
    { type: "trend" as const, title: "Severity Distribution" },
    { type: "distribution" as const, title: "Impact by Category" },
  ],
  scenario: [
    { type: "comparison" as const, title: "Scenario Comparison" },
    { type: "recovery" as const, title: "Projected Recovery" },
  ],
  esg: [
    { type: "distribution" as const, title: "Environmental Impact" },
    { type: "recovery" as const, title: "Sustainability Progress" },
  ],
};
