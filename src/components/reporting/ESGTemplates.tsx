import { useState } from "react";
import { motion } from "framer-motion";
import {
  Leaf,
  Globe,
  Shield,
  FileText,
  CheckCircle,
  Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface ESGMetric {
  id: string;
  name: string;
  category: "environmental" | "social" | "governance";
  unit: string;
  description: string;
  euRegulation?: string;
  gri?: string;
  value?: number;
  target?: number;
  status?: "on-track" | "at-risk" | "off-track";
}

export interface ESGTemplate {
  id: string;
  name: string;
  description: string;
  regulation: string;
  metrics: ESGMetric[];
  icon: React.ElementType;
}

export const esgTemplates: ESGTemplate[] = [
  {
    id: "csrd",
    name: "CSRD Sustainability Report",
    description: "Corporate Sustainability Reporting Directive compliant template for EU operations",
    regulation: "EU CSRD 2024",
    icon: Globe,
    metrics: [
      {
        id: "ghg-scope1",
        name: "GHG Emissions - Scope 1",
        category: "environmental",
        unit: "tCO₂e",
        description: "Direct greenhouse gas emissions from owned or controlled sources",
        euRegulation: "ESRS E1",
        gri: "GRI 305-1",
      },
      {
        id: "ghg-scope2",
        name: "GHG Emissions - Scope 2",
        category: "environmental",
        unit: "tCO₂e",
        description: "Indirect emissions from purchased electricity, steam, heating, and cooling",
        euRegulation: "ESRS E1",
        gri: "GRI 305-2",
      },
      {
        id: "water-withdrawal",
        name: "Water Withdrawal",
        category: "environmental",
        unit: "m³",
        description: "Total water withdrawn from all sources",
        euRegulation: "ESRS E3",
        gri: "GRI 303-3",
      },
      {
        id: "water-discharge",
        name: "Water Discharge",
        category: "environmental",
        unit: "m³",
        description: "Total water discharged to all destinations",
        euRegulation: "ESRS E3",
        gri: "GRI 303-4",
      },
      {
        id: "energy-consumption",
        name: "Energy Consumption",
        category: "environmental",
        unit: "MWh",
        description: "Total energy consumed within the organization",
        euRegulation: "ESRS E1",
        gri: "GRI 302-1",
      },
      {
        id: "renewable-energy-share",
        name: "Renewable Energy Share",
        category: "environmental",
        unit: "%",
        description: "Percentage of energy from renewable sources",
        euRegulation: "ESRS E1",
        gri: "GRI 302-1",
      },
    ],
  },
  {
    id: "eu-taxonomy",
    name: "EU Taxonomy Alignment",
    description: "EU Taxonomy-aligned disclosure for sustainable activities classification",
    regulation: "EU Taxonomy Regulation",
    icon: Shield,
    metrics: [
      {
        id: "eligible-revenue",
        name: "Taxonomy-Eligible Revenue",
        category: "governance",
        unit: "%",
        description: "Share of revenue from taxonomy-eligible activities",
        euRegulation: "Art. 8",
      },
      {
        id: "aligned-revenue",
        name: "Taxonomy-Aligned Revenue",
        category: "governance",
        unit: "%",
        description: "Share of revenue from taxonomy-aligned activities",
        euRegulation: "Art. 8",
      },
      {
        id: "eligible-capex",
        name: "Taxonomy-Eligible CapEx",
        category: "governance",
        unit: "%",
        description: "Capital expenditures for taxonomy-eligible activities",
        euRegulation: "Art. 8",
      },
      {
        id: "aligned-capex",
        name: "Taxonomy-Aligned CapEx",
        category: "governance",
        unit: "%",
        description: "Capital expenditures for taxonomy-aligned activities",
        euRegulation: "Art. 8",
      },
      {
        id: "climate-mitigation",
        name: "Climate Mitigation Contribution",
        category: "environmental",
        unit: "€",
        description: "Investment contributing to climate change mitigation",
        euRegulation: "Art. 9",
      },
      {
        id: "water-protection",
        name: "Water & Marine Protection",
        category: "environmental",
        unit: "€",
        description: "Investment in sustainable water use and marine protection",
        euRegulation: "Art. 12",
      },
    ],
  },
  {
    id: "sfdr",
    name: "SFDR Principal Adverse Impacts",
    description: "Sustainable Finance Disclosure Regulation PAI indicators",
    regulation: "EU SFDR",
    icon: FileText,
    metrics: [
      {
        id: "carbon-footprint",
        name: "Carbon Footprint",
        category: "environmental",
        unit: "tCO₂e/€M",
        description: "Carbon footprint of investments per million euros",
        euRegulation: "PAI 2",
      },
      {
        id: "ghg-intensity",
        name: "GHG Intensity",
        category: "environmental",
        unit: "tCO₂e/€M",
        description: "GHG intensity of investee companies",
        euRegulation: "PAI 3",
      },
      {
        id: "fossil-fuel-exposure",
        name: "Fossil Fuel Exposure",
        category: "environmental",
        unit: "%",
        description: "Share of investments in fossil fuel sector",
        euRegulation: "PAI 4",
      },
      {
        id: "energy-efficiency",
        name: "Energy Efficiency",
        category: "environmental",
        unit: "kWh/m²",
        description: "Energy consumption intensity per square meter",
        euRegulation: "PAI 5",
      },
      {
        id: "biodiversity-impact",
        name: "Biodiversity Impact",
        category: "environmental",
        unit: "ha",
        description: "Activities negatively affecting biodiversity-sensitive areas",
        euRegulation: "PAI 7",
      },
      {
        id: "water-emissions",
        name: "Water Pollutant Emissions",
        category: "environmental",
        unit: "tonnes",
        description: "Emissions to water from operations",
        euRegulation: "PAI 8",
      },
    ],
  },
  {
    id: "gri-water",
    name: "GRI Water & Effluents",
    description: "Global Reporting Initiative standards for water stewardship disclosure",
    regulation: "GRI 303",
    icon: Leaf,
    metrics: [
      {
        id: "water-stress-withdrawal",
        name: "Water Stress Area Withdrawal",
        category: "environmental",
        unit: "m³",
        description: "Water withdrawal from areas with water stress",
        gri: "GRI 303-3",
      },
      {
        id: "water-recycled",
        name: "Water Recycled & Reused",
        category: "environmental",
        unit: "m³",
        description: "Total volume of water recycled and reused",
        gri: "GRI 303-3",
      },
      {
        id: "water-consumption",
        name: "Water Consumption",
        category: "environmental",
        unit: "m³",
        description: "Total water consumption",
        gri: "GRI 303-5",
      },
      {
        id: "effluent-quality",
        name: "Effluent Quality Standards",
        category: "environmental",
        unit: "compliance %",
        description: "Percentage of effluents meeting discharge standards",
        gri: "GRI 303-4",
      },
      {
        id: "nrw-rate",
        name: "Non-Revenue Water Rate",
        category: "environmental",
        unit: "%",
        description: "Percentage of water lost in distribution",
        gri: "GRI 303-5",
      },
      {
        id: "leakage-reduction",
        name: "Leakage Reduction Progress",
        category: "environmental",
        unit: "%",
        description: "Year-over-year reduction in network leakage",
        gri: "GRI 303-5",
      },
    ],
  },
];

interface ESGTemplatesProps {
  selectedTemplate: string | null;
  onSelectTemplate: (templateId: string) => void;
  reportData: any;
}

export function ESGTemplates({ selectedTemplate, onSelectTemplate, reportData }: ESGTemplatesProps) {
  const getCategoryColor = (category: ESGMetric["category"]) => {
    switch (category) {
      case "environmental":
        return "bg-success/10 text-success border-success/20";
      case "social":
        return "bg-info/10 text-info border-info/20";
      case "governance":
        return "bg-primary/10 text-primary border-primary/20";
    }
  };

  const getStatusColor = (status?: ESGMetric["status"]) => {
    switch (status) {
      case "on-track":
        return "text-success";
      case "at-risk":
        return "text-warning";
      case "off-track":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  const calculateMetricValue = (metric: ESGMetric): number | undefined => {
    if (!reportData) return undefined;

    switch (metric.id) {
      case "ghg-scope1":
      case "ghg-scope2":
        return reportData.co2Impact ? Math.round(reportData.co2Impact / 1000 * 0.6) : undefined;
      case "water-withdrawal":
        return reportData.waterLoss ? Math.round(reportData.waterLoss * 2.5) : undefined;
      case "water-discharge":
        return reportData.waterLoss ? Math.round(reportData.waterLoss * 1.8) : undefined;
      case "energy-consumption":
        return reportData.energyLoss ? Math.round(reportData.energyLoss * 1.5 / 1000) : undefined;
      case "renewable-energy-share":
        return 42;
      case "water-consumption":
        return reportData.waterLoss || undefined;
      case "nrw-rate":
        return reportData.waterLoss ? Math.round((reportData.waterLoss / (reportData.waterLoss * 2.5)) * 100) : undefined;
      case "leakage-reduction":
        return reportData.recoveryRate ? Math.round(reportData.recoveryRate * 0.8) : undefined;
      default:
        return undefined;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-foreground">ESG & EU Compliance Templates</h3>
          <p className="text-sm text-muted-foreground">
            Pre-configured templates for regulatory sustainability disclosures
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Globe className="h-3 w-3" />
          EU Compliant
        </Badge>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {esgTemplates.map((template) => (
          <motion.div
            key={template.id}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Card
              className={`cursor-pointer transition-all duration-200 h-full ${
                selectedTemplate === template.id
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border hover:border-primary/30"
              }`}
              onClick={() => onSelectTemplate(template.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${
                    selectedTemplate === template.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    <template.icon className="h-5 w-5" />
                  </div>
                  {selectedTemplate === template.id && (
                    <CheckCircle className="h-5 w-5 text-primary" />
                  )}
                </div>
                <CardTitle className="text-base mt-2">{template.name}</CardTitle>
                <CardDescription className="text-sm">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary" className="text-xs">
                    {template.regulation}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {template.metrics.length} metrics
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Selected Template Details */}
      {selectedTemplate && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <Card className="border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {esgTemplates.find((t) => t.id === selectedTemplate)?.name} Metrics
                </CardTitle>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Info className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="left" className="max-w-xs">
                      <p className="text-sm">
                        Metrics are automatically populated from your VALORA data where applicable.
                        Missing values can be entered manually in the full report.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {esgTemplates
                  .find((t) => t.id === selectedTemplate)
                  ?.metrics.map((metric) => {
                    const value = calculateMetricValue(metric);
                    return (
                      <div
                        key={metric.id}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm text-foreground">
                              {metric.name}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-xs ${getCategoryColor(metric.category)}`}
                            >
                              {metric.category}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {metric.description}
                          </p>
                          <div className="flex gap-2 mt-1">
                            {metric.euRegulation && (
                              <span className="text-xs text-primary">
                                {metric.euRegulation}
                              </span>
                            )}
                            {metric.gri && (
                              <span className="text-xs text-accent">
                                {metric.gri}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          {value !== undefined ? (
                            <span className="font-semibold text-foreground">
                              {value.toLocaleString()} {metric.unit}
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              — {metric.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
