// VALORA Reporting Module
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  FileText, 
  Download, 
  Loader2, 
  TrendingUp, 
  AlertTriangle, 
  BarChart3,
  Sparkles,
  RefreshCw,
  Leaf,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ESGTemplates, esgTemplates } from "./ESGTemplates";
import { ScheduleManager } from "./ScheduleManager";
import { ReportCharts, captureChartAsImage, chartConfigs } from "./ReportCharts";
import html2canvas from "html2canvas";

interface ReportData {
  waterLoss: number;
  energyLoss: number;
  financialImpact: number;
  co2Impact: number;
  anomalyCount: number;
  criticalCount: number;
  potentialRecovery: number;
  recoveryRate: number;
  anomalies: any[];
  scenarios: any[];
}

export function Reporting() {
  const [activeReport, setActiveReport] = useState("executive");
  const [activeTab, setActiveTab] = useState("generate");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [selectedESGTemplate, setSelectedESGTemplate] = useState<string | null>(null);
  const [includeCharts, setIncludeCharts] = useState(true);
  const chartsRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const [anomaliesRes, scenariosRes] = await Promise.all([
        supabase.from("anomalies").select("*"),
        supabase.from("scenarios").select("*"),
      ]);

      const anomalies = anomaliesRes.data || [];
      const scenarios = scenariosRes.data || [];

      const waterLoss = anomalies.reduce((sum, a) => sum + (Number(a.water_loss_m3) || 0), 0);
      const energyLoss = anomalies.reduce((sum, a) => sum + (Number(a.energy_loss_kwh) || 0), 0);
      const financialImpact = anomalies.reduce((sum, a) => sum + (Number(a.financial_impact_eur) || 0), 0);
      const co2Impact = anomalies.reduce((sum, a) => sum + (Number(a.co2_impact_kg) || 0), 0);
      const criticalCount = anomalies.filter(a => a.severity === "critical").length;

      setReportData({
        waterLoss: Math.round(waterLoss),
        energyLoss: Math.round(energyLoss),
        financialImpact: Math.round(financialImpact),
        co2Impact: Math.round(co2Impact),
        anomalyCount: anomalies.length,
        criticalCount,
        potentialRecovery: Math.round(financialImpact * 0.65),
        recoveryRate: 65,
        anomalies,
        scenarios,
      });
    } catch (error) {
      console.error("Error fetching report data:", error);
    }
  };

  const generateAISummary = async (reportType: string) => {
    if (!reportData) return;
    
    setIsLoadingAI(true);
    setAiSummary(null);

    try {
      let data: any = {
        waterLoss: reportData.waterLoss,
        energyLoss: reportData.energyLoss,
        financialImpact: reportData.financialImpact,
        co2Impact: reportData.co2Impact,
        anomalyCount: reportData.anomalyCount,
        criticalCount: reportData.criticalCount,
        potentialRecovery: reportData.potentialRecovery,
        recoveryRate: reportData.recoveryRate,
      };

      if (reportType === "scenario") {
        data.scenarios = reportData.scenarios;
      }

      if (reportType === "loss") {
        const byType: Record<string, number> = {};
        const byZone: Record<string, number> = {};
        let critical = 0, high = 0, medium = 0, low = 0;

        reportData.anomalies.forEach(a => {
          byType[a.anomaly_type] = (byType[a.anomaly_type] || 0) + 1;
          byZone[a.zone_id || "Unknown"] = (byZone[a.zone_id || "Unknown"] || 0) + 1;
          if (a.severity === "critical") critical++;
          else if (a.severity === "high") high++;
          else if (a.severity === "medium") medium++;
          else low++;
        });

        data = {
          ...data,
          byType,
          byZone,
          critical,
          high,
          medium,
          low,
          totalImpact: reportData.financialImpact,
        };
      }

      const { data: responseData, error } = await supabase.functions.invoke(
        "generate-report-summary",
        { body: { reportType, data } }
      );

      if (error) throw error;
      setAiSummary(responseData.summary);
    } catch (error: any) {
      console.error("Error generating AI summary:", error);
      toast({
        title: "Error",
        description: "Failed to generate AI summary. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingAI(false);
    }
  };

  const generatePDF = async () => {
    if (!reportData) return;
    
    setIsGenerating(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      let yPos = 20;

      // Header
      doc.setFontSize(24);
      doc.setTextColor(45, 55, 72);
      doc.text("VALORA", margin, yPos);
      
      doc.setFontSize(10);
      doc.setTextColor(113, 128, 150);
      doc.text("Value-Optimized Loss Analysis & Recovery Architecture", margin, yPos + 8);

      yPos += 25;

      // Report Title
      doc.setFontSize(18);
      doc.setTextColor(45, 55, 72);
      const reportTitles: Record<string, string> = {
        executive: "Executive Summary Report",
        loss: "Loss Detection Analysis",
        scenario: "Scenario Comparison Report",
      };
      doc.text(reportTitles[activeReport], margin, yPos);
      
      doc.setFontSize(10);
      doc.setTextColor(113, 128, 150);
      doc.text(`Generated: ${new Date().toLocaleDateString("en-GB", { 
        day: "numeric", 
        month: "long", 
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })}`, margin, yPos + 7);

      yPos += 20;

      // Key Metrics Section
      doc.setFontSize(14);
      doc.setTextColor(45, 55, 72);
      doc.text("Key Metrics", margin, yPos);
      yPos += 8;

      const metricsData = [
        ["Water Loss", `${reportData.waterLoss.toLocaleString()} m³`],
        ["Energy Loss", `${reportData.energyLoss.toLocaleString()} kWh`],
        ["Financial Impact", `€${reportData.financialImpact.toLocaleString()}`],
        ["CO₂ Impact", `${reportData.co2Impact.toLocaleString()} kg`],
        ["Active Anomalies", reportData.anomalyCount.toString()],
        ["Critical Issues", reportData.criticalCount.toString()],
      ];

      autoTable(doc, {
        startY: yPos,
        head: [["Metric", "Value"]],
        body: metricsData,
        theme: "plain",
        headStyles: { 
          fillColor: [45, 55, 72], 
          textColor: [255, 255, 255],
          fontSize: 10,
          fontStyle: "bold"
        },
        bodyStyles: { fontSize: 10 },
        margin: { left: margin },
        tableWidth: pageWidth - margin * 2,
      });

      yPos = (doc as any).lastAutoTable.finalY + 15;

      // AI Summary Section
      if (aiSummary) {
        doc.setFontSize(14);
        doc.setTextColor(45, 55, 72);
        doc.text("AI-Generated Analysis", margin, yPos);
        yPos += 8;

        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        
        const splitSummary = doc.splitTextToSize(aiSummary, pageWidth - margin * 2);
        
        // Check if we need a new page
        if (yPos + splitSummary.length * 5 > doc.internal.pageSize.getHeight() - 20) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.text(splitSummary, margin, yPos);
        yPos += splitSummary.length * 5 + 15;
      }

      // Anomalies Table for Loss Report
      if (activeReport === "loss" && reportData.anomalies.length > 0) {
        if (yPos > doc.internal.pageSize.getHeight() - 60) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(14);
        doc.setTextColor(45, 55, 72);
        doc.text("Detected Anomalies", margin, yPos);
        yPos += 8;

        const anomalyData = reportData.anomalies.slice(0, 10).map(a => [
          a.anomaly_type,
          a.severity,
          `€${(Number(a.financial_impact_eur) || 0).toLocaleString()}`,
          a.status,
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [["Type", "Severity", "Impact", "Status"]],
          body: anomalyData,
          theme: "striped",
          headStyles: { 
            fillColor: [45, 55, 72], 
            textColor: [255, 255, 255],
            fontSize: 9,
            fontStyle: "bold"
          },
          bodyStyles: { fontSize: 9 },
          margin: { left: margin },
          tableWidth: pageWidth - margin * 2,
        });
      }

      // Scenarios Table for Scenario Report
      if (activeReport === "scenario" && reportData.scenarios.length > 0) {
        if (yPos > doc.internal.pageSize.getHeight() - 60) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(14);
        doc.setTextColor(45, 55, 72);
        doc.text("Scenario Comparison", margin, yPos);
        yPos += 8;

        const scenarioData = reportData.scenarios.map(s => [
          s.name,
          `€${(Number(s.investment_required_eur) || 0).toLocaleString()}`,
          `€${(Number(s.projected_financial_recovery_eur) || 0).toLocaleString()}`,
          s.payback_months ? `${s.payback_months} months` : "N/A",
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [["Scenario", "Investment", "Recovery", "Payback"]],
          body: scenarioData,
          theme: "striped",
          headStyles: { 
            fillColor: [45, 55, 72], 
            textColor: [255, 255, 255],
            fontSize: 9,
            fontStyle: "bold"
          },
          bodyStyles: { fontSize: 9 },
          margin: { left: margin },
          tableWidth: pageWidth - margin * 2,
        });
      }

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(160, 174, 192);
        doc.text(
          `VALORA Report • Page ${i} of ${pageCount} • Confidential`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: "center" }
        );
      }

      doc.save(`VALORA_${activeReport}_report_${new Date().toISOString().split("T")[0]}.pdf`);
      
      toast({
        title: "Report Generated",
        description: "Your PDF report has been downloaded.",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Error",
        description: "Failed to generate PDF report.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const reportTypes = [
    {
      id: "executive",
      label: "Executive Summary",
      icon: TrendingUp,
      description: "High-level overview for leadership presentations",
    },
    {
      id: "loss",
      label: "Loss Analysis",
      icon: AlertTriangle,
      description: "Detailed breakdown of detected losses and anomalies",
    },
    {
      id: "scenario",
      label: "Scenario Comparison",
      icon: BarChart3,
      description: "Compare intervention outcomes and ROI projections",
    },
    {
      id: "esg",
      label: "ESG Compliance",
      icon: Leaf,
      description: "EU regulatory sustainability disclosures",
    },
  ];

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-3xl font-serif text-foreground">Reporting</h1>
          <p className="text-muted-foreground mt-1">
            Generate AI-powered executive reports for stakeholder presentations
          </p>
        </div>
        <Button
          onClick={fetchReportData}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Data
        </Button>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Report Type Selection */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1 space-y-4"
        >
          <h2 className="text-lg font-medium text-foreground">Report Type</h2>
          
          <div className="space-y-3">
            {reportTypes.map((report) => (
              <Card
                key={report.id}
                className={`cursor-pointer transition-all duration-200 hover:border-primary/50 ${
                  activeReport === report.id 
                    ? "border-primary bg-primary/5" 
                    : "border-border"
                }`}
                onClick={() => {
                  setActiveReport(report.id);
                  setAiSummary(null);
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      activeReport === report.id 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-muted text-muted-foreground"
                    }`}>
                      <report.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">{report.label}</h3>
                      <p className="text-sm text-muted-foreground">{report.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Separator className="my-4" />

          {/* Quick Stats */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Current Data
            </h3>
            {reportData && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-semibold text-foreground">
                    {reportData.anomalyCount}
                  </p>
                  <p className="text-xs text-muted-foreground">Anomalies</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-semibold text-foreground">
                    {reportData.scenarios.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Scenarios</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Report Preview & Generation */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="border-border">
            <CardHeader className="border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">
                    {reportTypes.find(r => r.id === activeReport)?.label}
                  </CardTitle>
                  <CardDescription>
                    Preview and generate your report
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => generateAISummary(activeReport)}
                    disabled={isLoadingAI || !reportData}
                    className="gap-2"
                  >
                    {isLoadingAI ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Generate AI Summary
                  </Button>
                  <Button
                    onClick={generatePDF}
                    disabled={isGenerating || !reportData}
                    className="gap-2"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Download PDF
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Report Preview */}
              <div className="space-y-6">
                {/* Key Metrics Preview */}
                {reportData && (
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <p className="text-sm text-muted-foreground">Financial Impact</p>
                      <p className="text-2xl font-semibold text-foreground">
                        €{reportData.financialImpact.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <p className="text-sm text-muted-foreground">Potential Recovery</p>
                      <p className="text-2xl font-semibold text-primary">
                        €{reportData.potentialRecovery.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                      <p className="text-sm text-muted-foreground">Critical Issues</p>
                      <p className="text-2xl font-semibold text-destructive">
                        {reportData.criticalCount}
                      </p>
                    </div>
                  </div>
                )}

                {/* AI Summary */}
                {isLoadingAI && (
                  <div className="flex items-center justify-center py-12 bg-muted/20 rounded-lg border border-dashed border-border">
                    <div className="text-center space-y-3">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      <p className="text-muted-foreground">Generating AI analysis...</p>
                    </div>
                  </div>
                )}

                {aiSummary && !isLoadingAI && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <h3 className="font-medium text-foreground">AI-Generated Analysis</h3>
                      <Badge variant="secondary" className="text-xs">Gemini 2.5</Badge>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-lg border border-border">
                      <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                        {aiSummary}
                      </div>
                    </div>
                  </motion.div>
                )}

                {!aiSummary && !isLoadingAI && (
                  <div className="flex items-center justify-center py-12 bg-muted/10 rounded-lg border border-dashed border-border">
                    <div className="text-center space-y-2">
                      <FileText className="h-10 w-10 mx-auto text-muted-foreground/50" />
                      <p className="text-muted-foreground">
                        Click "Generate AI Summary" to create an intelligent analysis
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
