import { useState } from "react";
import { motion } from "framer-motion";
import { Upload, FileSpreadsheet, Database, CheckCircle, AlertCircle, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import * as XLSX from "xlsx";

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  recordCount: number;
}

interface ParsedData {
  zone: string;
  date: string;
  water_consumption?: number;
  energy_consumption?: number;
  water_baseline?: number;
  energy_baseline?: number;
  temperature?: number;
}

export function DataIngestion() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const validateData = (data: any[]): ValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];
    let validRecords = 0;

    const requiredFields = ["zone", "date"];

    data.forEach((row, index) => {
      const rowNum = index + 2; // Account for header row
      
      // Check required fields
      for (const field of requiredFields) {
        if (!row[field] && row[field] !== 0) {
          errors.push(`Row ${rowNum}: Missing required field '${field}'`);
        }
      }

      // Check date format
      if (row.date && isNaN(Date.parse(row.date))) {
        errors.push(`Row ${rowNum}: Invalid date format '${row.date}'`);
      }

      // Check numeric fields
      const numericFields = ["water_consumption", "energy_consumption", "water_baseline", "energy_baseline", "temperature"];
      for (const field of numericFields) {
        if (row[field] !== undefined && row[field] !== "" && isNaN(Number(row[field]))) {
          warnings.push(`Row ${rowNum}: '${field}' should be numeric`);
        }
      }

      // Check for negative values
      if (row.water_consumption < 0 || row.energy_consumption < 0) {
        warnings.push(`Row ${rowNum}: Negative consumption values detected`);
      }

      if (!errors.some(e => e.includes(`Row ${rowNum}`))) {
        validRecords++;
      }
    });

    return {
      isValid: errors.length === 0,
      errors: errors.slice(0, 10), // Limit to first 10 errors
      warnings: warnings.slice(0, 5),
      recordCount: validRecords,
    };
  };

  const parseFile = async (file: File): Promise<ParsedData[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as ParsedData[];
          resolve(jsonData);
        } catch (error) {
          reject(new Error("Failed to parse file"));
        }
      };
      
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsBinaryString(file);
    });
  };

  const handleFileUpload = async (file: File) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to upload data",
        variant: "destructive",
      });
      return;
    }

    const validTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (!validTypes.includes(file.type) && !file.name.endsWith(".csv") && !file.name.endsWith(".xlsx")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a CSV or Excel file",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setUploadProgress(10);

    try {
      // Parse file
      setUploadProgress(30);
      const data = await parseFile(file);
      
      // Validate data
      setUploadProgress(50);
      const validation = validateData(data);
      setValidationResult(validation);

      if (!validation.isValid) {
        setUploadProgress(0);
        setIsProcessing(false);
        toast({
          title: "Validation failed",
          description: `Found ${validation.errors.length} errors in the data`,
          variant: "destructive",
        });
        return;
      }

      // Create ingestion job
      setUploadProgress(70);
      const { data: job, error: jobError } = await supabase
        .from("ingestion_jobs")
        .insert({
          user_id: user.id,
          file_name: file.name,
          file_type: file.name.endsWith(".xlsx") ? "xlsx" : "csv",
          status: "processing",
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // Process each record
      setUploadProgress(80);
      let processed = 0;
      let failed = 0;

      for (const record of data) {
        try {
          // Get or create zone
          let { data: zone } = await supabase
            .from("zones")
            .select("id")
            .eq("name", record.zone)
            .maybeSingle();

          if (!zone) {
            const { data: newZone, error: zoneError } = await supabase
              .from("zones")
              .insert({ name: record.zone })
              .select()
              .single();
            
            if (zoneError) throw zoneError;
            zone = newZone;
          }

          // Insert consumption data
          await supabase.from("consumption_data").insert({
            zone_id: zone.id,
            ingestion_job_id: job.id,
            measurement_date: record.date,
            water_consumption_m3: record.water_consumption || null,
            energy_consumption_kwh: record.energy_consumption || null,
            water_baseline_m3: record.water_baseline || null,
            energy_baseline_kwh: record.energy_baseline || null,
            temperature_c: record.temperature || null,
          });

          processed++;
        } catch {
          failed++;
        }
      }

      // Update job status
      await supabase
        .from("ingestion_jobs")
        .update({
          status: "completed",
          records_processed: processed,
          records_failed: failed,
          completed_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      setUploadProgress(100);
      
      toast({
        title: "Upload complete",
        description: `Processed ${processed} records successfully`,
      });

      // Refresh recent jobs
      fetchRecentJobs();
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "An error occurred during upload",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  const generateSyntheticData = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to generate data",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setUploadProgress(10);

    try {
      // Create zones
      const zoneNames = [
        "District North",
        "District South",
        "District East",
        "District West",
        "Industrial Zone A",
        "Commercial Center",
        "Residential Block 1",
        "Residential Block 2",
      ];

      setUploadProgress(20);

      const zones = [];
      for (const name of zoneNames) {
        const { data: existing } = await supabase
          .from("zones")
          .select("id")
          .eq("name", name)
          .maybeSingle();

        if (existing) {
          zones.push(existing);
        } else {
          const { data: newZone, error } = await supabase
            .from("zones")
            .insert({
              name,
              zone_type: name.includes("Industrial") ? "industrial" : name.includes("Commercial") ? "commercial" : "residential",
              population: Math.floor(Math.random() * 50000) + 10000,
              area_sqkm: Math.random() * 20 + 5,
            })
            .select()
            .single();
          
          if (error) throw error;
          zones.push(newZone);
        }
      }

      setUploadProgress(40);

      // Create ingestion job
      const { data: job, error: jobError } = await supabase
        .from("ingestion_jobs")
        .insert({
          user_id: user.id,
          file_name: "synthetic_demo_data",
          file_type: "synthetic",
          status: "processing",
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (jobError) throw jobError;

      setUploadProgress(50);

      // Generate consumption data for last 90 days
      const consumptionRecords = [];
      const today = new Date();

      for (const zone of zones) {
        const baseWater = Math.random() * 500 + 200;
        const baseEnergy = Math.random() * 2000 + 500;

        for (let i = 0; i < 90; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          
          const seasonalFactor = 1 + 0.2 * Math.sin((date.getMonth() / 12) * 2 * Math.PI);
          const noise = 0.9 + Math.random() * 0.2;
          
          consumptionRecords.push({
            zone_id: zone.id,
            ingestion_job_id: job.id,
            measurement_date: date.toISOString().split("T")[0],
            water_consumption_m3: baseWater * seasonalFactor * noise,
            energy_consumption_kwh: baseEnergy * seasonalFactor * noise,
            water_baseline_m3: baseWater * seasonalFactor,
            energy_baseline_kwh: baseEnergy * seasonalFactor,
            temperature_c: 10 + 15 * Math.sin((date.getMonth() / 12) * 2 * Math.PI) + (Math.random() - 0.5) * 5,
          });
        }
      }

      setUploadProgress(70);

      // Batch insert consumption data
      const batchSize = 100;
      for (let i = 0; i < consumptionRecords.length; i += batchSize) {
        const batch = consumptionRecords.slice(i, i + batchSize);
        await supabase.from("consumption_data").insert(batch);
      }

      setUploadProgress(80);

      // Generate anomalies
      const anomalyTypes = ["water_leak", "energy_inefficiency", "meter_discrepancy", "pressure_anomaly"];
      const severities = ["low", "medium", "high", "critical"];
      const anomalies = [];

      for (const zone of zones) {
        const numAnomalies = Math.floor(Math.random() * 4) + 1;
        
        for (let i = 0; i < numAnomalies; i++) {
          const type = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
          const severity = severities[Math.floor(Math.random() * severities.length)];
          const waterLoss = type.includes("water") ? Math.random() * 1000 + 50 : null;
          const energyLoss = type.includes("energy") ? Math.random() * 5000 + 100 : null;
          
          anomalies.push({
            zone_id: zone.id,
            anomaly_type: type,
            severity,
            status: Math.random() > 0.7 ? "resolved" : "detected",
            water_loss_m3: waterLoss,
            energy_loss_kwh: energyLoss,
            financial_impact_eur: (waterLoss || 0) * 2.5 + (energyLoss || 0) * 0.15,
            co2_impact_kg: (energyLoss || 0) * 0.4,
            confidence_score: 0.7 + Math.random() * 0.3,
            description: `Automated detection: ${type.replace("_", " ")} in ${zone.name}`,
            detected_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          });
        }
      }

      await supabase.from("anomalies").insert(anomalies);

      setUploadProgress(90);

      // Update job status
      await supabase
        .from("ingestion_jobs")
        .update({
          status: "completed",
          records_processed: consumptionRecords.length + anomalies.length,
          records_failed: 0,
          completed_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      setUploadProgress(100);
      
      toast({
        title: "Synthetic data generated",
        description: `Created ${zones.length} zones, ${consumptionRecords.length} consumption records, and ${anomalies.length} anomalies`,
      });

      fetchRecentJobs();
    } catch (error: any) {
      toast({
        title: "Generation failed",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  const fetchRecentJobs = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("ingestion_jobs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);
    
    if (data) setRecentJobs(data);
  };

  // Fetch jobs on mount
  useState(() => {
    fetchRecentJobs();
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-accent" />;
      case "failed":
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      case "processing":
        return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="container py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif font-semibold tracking-tight">Data Ingestion</h1>
        <p className="text-muted-foreground">
          Upload utility data or generate synthetic datasets for demonstration
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Data
            </CardTitle>
            <CardDescription>
              Upload CSV or Excel files containing water and energy consumption data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? "border-primary bg-primary/5" : "border-border"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".csv,.xlsx,.xls"
                onChange={handleChange}
                disabled={isProcessing}
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center gap-4"
              >
                <motion.div
                  animate={{ scale: dragActive ? 1.1 : 1 }}
                  className="p-4 bg-muted rounded-full"
                >
                  <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
                </motion.div>
                <div>
                  <p className="font-medium">Drop files here or click to upload</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Supports CSV and Excel files
                  </p>
                </div>
              </label>
            </div>

            {uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {validationResult && !validationResult.isValid && (
              <div className="p-4 bg-destructive/10 rounded-lg space-y-2">
                <p className="font-medium text-destructive">Validation Errors</p>
                <ul className="text-sm space-y-1">
                  {validationResult.errors.map((error, i) => (
                    <li key={i} className="text-destructive">{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-2">Expected columns:</p>
              <code className="text-xs bg-muted px-2 py-1 rounded">
                zone, date, water_consumption, energy_consumption, water_baseline, energy_baseline, temperature
              </code>
            </div>
          </CardContent>
        </Card>

        {/* Synthetic Data Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Synthetic Data
            </CardTitle>
            <CardDescription>
              Generate realistic demo data for testing and demonstration purposes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-muted/50 rounded-lg space-y-3">
              <p className="text-sm font-medium">Generated data includes:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 8 municipal zones (residential, commercial, industrial)</li>
                <li>• 90 days of historical consumption data</li>
                <li>• Seasonal patterns and realistic variance</li>
                <li>• AI-detected anomalies and losses</li>
                <li>• Financial and environmental impact calculations</li>
              </ul>
            </div>

            <Button 
              onClick={generateSyntheticData} 
              disabled={isProcessing}
              className="w-full"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4 mr-2" />
                  Generate Demo Dataset
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Jobs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Ingestion Jobs</CardTitle>
          <CardDescription>Track the status of your data uploads</CardDescription>
        </CardHeader>
        <CardContent>
          {recentJobs.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No ingestion jobs yet. Upload data or generate synthetic data to get started.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {recentJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    {getStatusIcon(job.status)}
                    <div>
                      <p className="font-medium">{job.file_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {job.file_type.toUpperCase()} • {job.records_processed || 0} records
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium capitalize">{job.status}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(job.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
