import { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  Mail,
  Plus,
  Trash2,
  Send,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export interface ReportSchedule {
  id: string;
  reportType: string;
  scheduleType: "weekly" | "monthly";
  emailRecipients: string[];
  includeCharts: boolean;
  isActive: boolean;
  lastSentAt?: string;
  nextSendAt?: string;
}

interface ScheduleManagerProps {
  onScheduleCreated?: () => void;
}

export function ScheduleManager({ onScheduleCreated }: ScheduleManagerProps) {
  const [schedules, setSchedules] = useState<ReportSchedule[]>([
    {
      id: "1",
      reportType: "executive",
      scheduleType: "weekly",
      emailRecipients: ["executive@utility.eu"],
      includeCharts: true,
      isActive: true,
      lastSentAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      nextSendAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "2",
      reportType: "esg",
      scheduleType: "monthly",
      emailRecipients: ["sustainability@utility.eu", "compliance@utility.eu"],
      includeCharts: true,
      isActive: true,
      lastSentAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      nextSendAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    reportType: "executive",
    scheduleType: "weekly" as "weekly" | "monthly",
    emailRecipients: "",
    includeCharts: true,
  });
  const [isSending, setIsSending] = useState<string | null>(null);
  const { toast } = useToast();

  const reportTypeLabels: Record<string, string> = {
    executive: "Executive Summary",
    loss: "Loss Analysis",
    scenario: "Scenario Comparison",
    esg: "ESG Compliance",
  };

  const handleCreateSchedule = () => {
    const emails = newSchedule.emailRecipients
      .split(",")
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    if (emails.length === 0) {
      toast({
        title: "Invalid Recipients",
        description: "Please enter at least one email address.",
        variant: "destructive",
      });
      return;
    }

    const schedule: ReportSchedule = {
      id: Date.now().toString(),
      reportType: newSchedule.reportType,
      scheduleType: newSchedule.scheduleType,
      emailRecipients: emails,
      includeCharts: newSchedule.includeCharts,
      isActive: true,
      nextSendAt: new Date(
        Date.now() +
          (newSchedule.scheduleType === "weekly" ? 7 : 30) * 24 * 60 * 60 * 1000
      ).toISOString(),
    };

    setSchedules((prev) => [...prev, schedule]);
    setIsDialogOpen(false);
    setNewSchedule({
      reportType: "executive",
      scheduleType: "weekly",
      emailRecipients: "",
      includeCharts: true,
    });

    toast({
      title: "Schedule Created",
      description: `${reportTypeLabels[schedule.reportType]} will be sent ${schedule.scheduleType}.`,
    });

    onScheduleCreated?.();
  };

  const handleToggleSchedule = (scheduleId: string) => {
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === scheduleId ? { ...s, isActive: !s.isActive } : s
      )
    );
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
    toast({
      title: "Schedule Deleted",
      description: "The report schedule has been removed.",
    });
  };

  const handleSendNow = async (schedule: ReportSchedule) => {
    setIsSending(schedule.id);

    try {
      const { data, error } = await supabase.functions.invoke("send-scheduled-report", {
        body: {
          reportType: schedule.reportType,
          recipients: schedule.emailRecipients,
          includeCharts: schedule.includeCharts,
        },
      });

      if (error) throw error;

      toast({
        title: "Report Sent",
        description: `${reportTypeLabels[schedule.reportType]} has been sent to ${schedule.emailRecipients.length} recipient(s).`,
      });

      setSchedules((prev) =>
        prev.map((s) =>
          s.id === schedule.id
            ? { ...s, lastSentAt: new Date().toISOString() }
            : s
        )
      );
    } catch (error: any) {
      console.error("Error sending report:", error);
      toast({
        title: "Send Failed",
        description: error.message || "Failed to send the report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSending(null);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-foreground">Scheduled Reports</h3>
          <p className="text-sm text-muted-foreground">
            Automate report generation and email delivery
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Schedule
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Report Schedule</DialogTitle>
              <DialogDescription>
                Set up automatic report generation and email delivery.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="reportType">Report Type</Label>
                <Select
                  value={newSchedule.reportType}
                  onValueChange={(value) =>
                    setNewSchedule((prev) => ({ ...prev, reportType: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="executive">Executive Summary</SelectItem>
                    <SelectItem value="loss">Loss Analysis</SelectItem>
                    <SelectItem value="scenario">Scenario Comparison</SelectItem>
                    <SelectItem value="esg">ESG Compliance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduleType">Frequency</Label>
                <Select
                  value={newSchedule.scheduleType}
                  onValueChange={(value: "weekly" | "monthly") =>
                    setNewSchedule((prev) => ({ ...prev, scheduleType: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly (Every Monday)</SelectItem>
                    <SelectItem value="monthly">Monthly (1st of month)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipients">Email Recipients</Label>
                <Input
                  id="recipients"
                  placeholder="email@example.com, another@example.com"
                  value={newSchedule.emailRecipients}
                  onChange={(e) =>
                    setNewSchedule((prev) => ({
                      ...prev,
                      emailRecipients: e.target.value,
                    }))
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Separate multiple emails with commas
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Include Charts</Label>
                  <p className="text-xs text-muted-foreground">
                    Embed visualizations in the report
                  </p>
                </div>
                <Switch
                  checked={newSchedule.includeCharts}
                  onCheckedChange={(checked) =>
                    setNewSchedule((prev) => ({ ...prev, includeCharts: checked }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateSchedule}>Create Schedule</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {schedules.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-8">
              <Calendar className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground text-center">
                No scheduled reports yet.
                <br />
                Create one to automate report delivery.
              </p>
            </CardContent>
          </Card>
        ) : (
          schedules.map((schedule) => (
            <motion.div
              key={schedule.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className={`border-border ${!schedule.isActive ? "opacity-60" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-foreground">
                          {reportTypeLabels[schedule.reportType]}
                        </span>
                        <Badge
                          variant={schedule.isActive ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {schedule.isActive ? "Active" : "Paused"}
                        </Badge>
                        <Badge variant="outline" className="text-xs gap-1">
                          <Clock className="h-3 w-3" />
                          {schedule.scheduleType}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" />
                          <span>{schedule.emailRecipients.length} recipient(s)</span>
                        </div>
                        {schedule.includeCharts && (
                          <span className="text-xs">📊 Charts included</span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 mt-2 text-xs">
                        {schedule.lastSentAt && (
                          <span className="text-muted-foreground">
                            Last sent: {formatDate(schedule.lastSentAt)}
                          </span>
                        )}
                        {schedule.nextSendAt && schedule.isActive && (
                          <span className="text-primary">
                            Next: {formatDate(schedule.nextSendAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSendNow(schedule)}
                        disabled={isSending === schedule.id}
                        className="gap-1"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {isSending === schedule.id ? "Sending..." : "Send Now"}
                      </Button>
                      <Switch
                        checked={schedule.isActive}
                        onCheckedChange={() => handleToggleSchedule(schedule.id)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
