import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Droplets, 
  Zap, 
  Euro, 
  Leaf,
  AlertTriangle,
  CheckCircle,
  Clock,
  Search
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

interface Anomaly {
  id: string;
  zone_id: string;
  anomaly_type: string;
  severity: string;
  status: string;
  water_loss_m3: number | null;
  energy_loss_kwh: number | null;
  financial_impact_eur: number | null;
  co2_impact_kg: number | null;
  confidence_score: number | null;
  description: string | null;
  detected_at: string;
  zones: {
    name: string;
    zone_type: string;
  } | null;
}

export function LossDetection() {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    type: "all",
    severity: "all",
    status: "all",
    search: "",
  });

  useEffect(() => {
    fetchAnomalies();
  }, []);

  const fetchAnomalies = async () => {
    try {
      const { data, error } = await supabase
        .from("anomalies")
        .select(`
          *,
          zones (name, zone_type)
        `)
        .order("detected_at", { ascending: false });

      if (error) throw error;
      setAnomalies(data || []);
    } catch (error) {
      console.error("Error fetching anomalies:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAnomalies = anomalies.filter((anomaly) => {
    if (filters.type !== "all" && anomaly.anomaly_type !== filters.type) return false;
    if (filters.severity !== "all" && anomaly.severity !== filters.severity) return false;
    if (filters.status !== "all" && anomaly.status !== filters.status) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const zoneName = anomaly.zones?.name?.toLowerCase() || "";
      const description = anomaly.description?.toLowerCase() || "";
      if (!zoneName.includes(searchLower) && !description.includes(searchLower)) return false;
    }
    return true;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-destructive text-destructive-foreground";
      case "high":
        return "bg-orange-500 text-white";
      case "medium":
        return "bg-yellow-500 text-white";
      case "low":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "resolved":
        return <CheckCircle className="h-4 w-4 text-accent" />;
      case "investigating":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
    }
  };

  const getTypeLabel = (type: string) => {
    return type.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  };

  const formatNumber = (num: number | null, decimals = 0) => {
    if (num === null) return "—";
    return num.toLocaleString("de-DE", { maximumFractionDigits: decimals });
  };

  // Summary stats
  const stats = {
    total: filteredAnomalies.length,
    critical: filteredAnomalies.filter(a => a.severity === "critical").length,
    totalWaterLoss: filteredAnomalies.reduce((sum, a) => sum + (a.water_loss_m3 || 0), 0),
    totalEnergyLoss: filteredAnomalies.reduce((sum, a) => sum + (a.energy_loss_kwh || 0), 0),
    totalFinancialImpact: filteredAnomalies.reduce((sum, a) => sum + (a.financial_impact_eur || 0), 0),
  };

  return (
    <div className="container py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif font-semibold tracking-tight">Loss Detection</h1>
        <p className="text-muted-foreground">
          Detailed anomaly analysis across all monitored zones
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Active Anomalies</p>
                <p className="text-3xl font-serif font-semibold mt-1">{stats.total}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-xs text-destructive mt-2">
              {stats.critical} critical
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Water Loss</p>
                <p className="text-3xl font-serif font-semibold mt-1">
                  {formatNumber(stats.totalWaterLoss)}
                </p>
              </div>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Droplets className="h-5 w-5 text-blue-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">m³ total</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Energy Loss</p>
                <p className="text-3xl font-serif font-semibold mt-1">
                  {formatNumber(stats.totalEnergyLoss)}
                </p>
              </div>
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-yellow-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">kWh total</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Financial Impact</p>
                <p className="text-3xl font-serif font-semibold mt-1">
                  €{formatNumber(stats.totalFinancialImpact)}
                </p>
              </div>
              <div className="p-2 bg-accent/10 rounded-lg">
                <Euro className="h-5 w-5 text-accent" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">estimated loss</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <CardTitle className="text-base">Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search zones..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Type</label>
              <Select
                value={filters.type}
                onValueChange={(value) => setFilters({ ...filters, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="water_leak">Water Leak</SelectItem>
                  <SelectItem value="energy_inefficiency">Energy Inefficiency</SelectItem>
                  <SelectItem value="meter_discrepancy">Meter Discrepancy</SelectItem>
                  <SelectItem value="pressure_anomaly">Pressure Anomaly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Severity</label>
              <Select
                value={filters.severity}
                onValueChange={(value) => setFilters({ ...filters, severity: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Status</label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters({ ...filters, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="detected">Detected</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Anomalies List */}
      <div className="space-y-4">
        {loading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Loading anomalies...</p>
            </CardContent>
          </Card>
        ) : filteredAnomalies.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No anomalies found. Generate synthetic data to see demo anomalies.
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAnomalies.map((anomaly) => (
            <motion.div
              key={anomaly.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="overflow-hidden">
                <div
                  className="cursor-pointer"
                  onClick={() => setExpandedId(expandedId === anomaly.id ? null : anomaly.id)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {getStatusIcon(anomaly.status)}
                        <div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{anomaly.zones?.name || "Unknown Zone"}</span>
                            <Badge variant="outline" className="text-xs">
                              {anomaly.zones?.zone_type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {getTypeLabel(anomaly.anomaly_type)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <Badge className={getSeverityColor(anomaly.severity)}>
                          {anomaly.severity}
                        </Badge>
                        
                        <div className="hidden md:flex items-center gap-6 text-sm">
                          {anomaly.water_loss_m3 && (
                            <div className="flex items-center gap-2">
                              <Droplets className="h-4 w-4 text-blue-500" />
                              <span>{formatNumber(anomaly.water_loss_m3)} m³</span>
                            </div>
                          )}
                          {anomaly.energy_loss_kwh && (
                            <div className="flex items-center gap-2">
                              <Zap className="h-4 w-4 text-yellow-500" />
                              <span>{formatNumber(anomaly.energy_loss_kwh)} kWh</span>
                            </div>
                          )}
                          {anomaly.financial_impact_eur && (
                            <div className="flex items-center gap-2">
                              <Euro className="h-4 w-4 text-accent" />
                              <span>€{formatNumber(anomaly.financial_impact_eur)}</span>
                            </div>
                          )}
                        </div>

                        <Button variant="ghost" size="sm">
                          {expandedId === anomaly.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <AnimatePresence>
                  {expandedId === anomaly.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="border-t border-border bg-muted/30 px-6 py-4">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                              <p className="mt-1">{anomaly.description || "No description available"}</p>
                            </div>
                            
                            <div>
                              <h4 className="text-sm font-medium text-muted-foreground">Detection Details</h4>
                              <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Detected:</span>
                                  <span className="ml-2">
                                    {new Date(anomaly.detected_at).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Confidence:</span>
                                  <span className="ml-2">
                                    {anomaly.confidence_score 
                                      ? `${(anomaly.confidence_score * 100).toFixed(0)}%` 
                                      : "—"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <h4 className="text-sm font-medium text-muted-foreground">Impact Assessment</h4>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-3 bg-card rounded-lg border border-border">
                                <div className="flex items-center gap-2">
                                  <Droplets className="h-4 w-4 text-blue-500" />
                                  <span className="text-sm text-muted-foreground">Water Loss</span>
                                </div>
                                <p className="text-lg font-semibold mt-1">
                                  {formatNumber(anomaly.water_loss_m3)} m³
                                </p>
                              </div>
                              <div className="p-3 bg-card rounded-lg border border-border">
                                <div className="flex items-center gap-2">
                                  <Zap className="h-4 w-4 text-yellow-500" />
                                  <span className="text-sm text-muted-foreground">Energy Loss</span>
                                </div>
                                <p className="text-lg font-semibold mt-1">
                                  {formatNumber(anomaly.energy_loss_kwh)} kWh
                                </p>
                              </div>
                              <div className="p-3 bg-card rounded-lg border border-border">
                                <div className="flex items-center gap-2">
                                  <Euro className="h-4 w-4 text-accent" />
                                  <span className="text-sm text-muted-foreground">Financial</span>
                                </div>
                                <p className="text-lg font-semibold mt-1">
                                  €{formatNumber(anomaly.financial_impact_eur)}
                                </p>
                              </div>
                              <div className="p-3 bg-card rounded-lg border border-border">
                                <div className="flex items-center gap-2">
                                  <Leaf className="h-4 w-4 text-accent" />
                                  <span className="text-sm text-muted-foreground">CO₂ Impact</span>
                                </div>
                                <p className="text-lg font-semibold mt-1">
                                  {formatNumber(anomaly.co2_impact_kg)} kg
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-6">
                          <Button size="sm">Mark as Investigating</Button>
                          <Button size="sm" variant="outline">Dismiss</Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
