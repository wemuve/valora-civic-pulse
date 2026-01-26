import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Initiative {
  id: string;
  title: string;
  description: string | null;
  owner_user_id: string;
  lead_department_id: string | null;
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
  priority: "critical" | "high" | "medium" | "low";
  budget_eur: number | null;
  budget_spent_eur: number | null;
  start_date: string | null;
  target_end_date: string | null;
  actual_end_date: string | null;
  last_update_at: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  departments?: { name: string; short_name: string } | null;
  risk_signals?: RiskSignal[];
  initiative_updates?: InitiativeUpdate[];
}

export interface RiskSignal {
  id: string;
  initiative_id: string;
  signal_type: "scope_drift" | "budget_pressure" | "timeline_erosion" | "dependency_risk" | "update_silence" | "narrative_inconsistency";
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  evidence: string | null;
  is_resolved: boolean;
  resolved_at: string | null;
  detection_method: "automatic" | "manual";
  created_at: string;
}

export interface InitiativeUpdate {
  id: string;
  initiative_id: string;
  author_user_id: string;
  department_id: string | null;
  update_type: "status" | "milestone" | "blocker" | "decision" | "risk";
  title: string;
  content: string | null;
  status_change: string | null;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  short_name: string;
  head_user_id: string | null;
  created_at: string;
}

export function useInitiatives() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["initiatives", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("initiatives")
        .select(`
          *,
          departments:lead_department_id (name, short_name),
          risk_signals (id, signal_type, severity, title, is_resolved, created_at),
          initiative_updates (id, update_type, title, created_at)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Initiative[];
    },
    enabled: !!user,
  });
}

export function useInitiative(id: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["initiative", id],
    queryFn: async () => {
      if (!id) return null;
      
      const { data, error } = await supabase
        .from("initiatives")
        .select(`
          *,
          departments:lead_department_id (name, short_name),
          risk_signals (*),
          initiative_updates (*)
        `)
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Initiative | null;
    },
    enabled: !!user && !!id,
  });
}

export function useDepartments() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("departments")
        .select("*")
        .order("name");

      if (error) throw error;
      return data as Department[];
    },
    enabled: !!user,
  });
}

export function useRiskSignals(initiativeId?: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["risk_signals", initiativeId],
    queryFn: async () => {
      let query = supabase
        .from("risk_signals")
        .select("*, initiatives (title)")
        .eq("is_resolved", false)
        .order("severity", { ascending: true })
        .order("created_at", { ascending: false });

      if (initiativeId) {
        query = query.eq("initiative_id", initiativeId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateInitiative() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: Partial<Initiative>) => {
      if (!user) throw new Error("Not authenticated");

      const { data: created, error } = await supabase
        .from("initiatives")
        .insert([{
          title: data.title || "Untitled Initiative",
          description: data.description,
          owner_user_id: user.id,
          lead_department_id: data.lead_department_id,
          status: data.status || "planning",
          priority: data.priority || "medium",
          budget_eur: data.budget_eur,
          start_date: data.start_date,
          target_end_date: data.target_end_date,
        }])
        .select()
        .single();

      if (error) throw error;
      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      toast({ title: "Initiative created", description: "New initiative has been added to your portfolio" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create initiative", description: error.message, variant: "destructive" });
    },
  });
}

export function useResolveRiskSignal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (signalId: string) => {
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("risk_signals")
        .update({
          is_resolved: true,
          resolved_at: new Date().toISOString(),
          resolved_by_user_id: user.id,
        })
        .eq("id", signalId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["risk_signals"] });
      queryClient.invalidateQueries({ queryKey: ["initiatives"] });
      toast({ title: "Risk resolved", description: "The risk signal has been marked as resolved" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to resolve risk", description: error.message, variant: "destructive" });
    },
  });
}
