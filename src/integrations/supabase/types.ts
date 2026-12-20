export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      anomalies: {
        Row: {
          anomaly_type: string
          co2_impact_kg: number | null
          confidence_score: number | null
          created_at: string
          description: string | null
          detected_at: string
          energy_loss_kwh: number | null
          financial_impact_eur: number | null
          id: string
          resolved_at: string | null
          severity: string
          status: string
          updated_at: string
          water_loss_m3: number | null
          zone_id: string | null
        }
        ComputedFields: never
        Insert: {
          anomaly_type: string
          co2_impact_kg?: number | null
          confidence_score?: number | null
          created_at?: string
          description?: string | null
          detected_at?: string
          energy_loss_kwh?: number | null
          financial_impact_eur?: number | null
          id?: string
          resolved_at?: string | null
          severity?: string
          status?: string
          updated_at?: string
          water_loss_m3?: number | null
          zone_id?: string | null
        }
        Update: {
          anomaly_type?: string
          co2_impact_kg?: number | null
          confidence_score?: number | null
          created_at?: string
          description?: string | null
          detected_at?: string
          energy_loss_kwh?: number | null
          financial_impact_eur?: number | null
          id?: string
          resolved_at?: string | null
          severity?: string
          status?: string
          updated_at?: string
          water_loss_m3?: number | null
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anomalies_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action_type: Database["public"]["Enums"]["audit_action_type"]
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: Database["public"]["Enums"]["audit_action_type"]
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action_type?: Database["public"]["Enums"]["audit_action_type"]
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      city_profiles: {
        Row: {
          city_name: string
          climate_zone: string
          co2_reduction_target_pct: number
          country: string
          created_at: string
          energy_efficiency_target_pct: number
          id: string
          population: number
          renewable_energy_target_pct: number
          target_year: number
          updated_at: string
          user_id: string
          water_loss_reduction_target_pct: number
        }
        ComputedFields: never
        Insert: {
          city_name?: string
          climate_zone?: string
          co2_reduction_target_pct?: number
          country?: string
          created_at?: string
          energy_efficiency_target_pct?: number
          id?: string
          population?: number
          renewable_energy_target_pct?: number
          target_year?: number
          updated_at?: string
          user_id: string
          water_loss_reduction_target_pct?: number
        }
        Update: {
          city_name?: string
          climate_zone?: string
          co2_reduction_target_pct?: number
          country?: string
          created_at?: string
          energy_efficiency_target_pct?: number
          id?: string
          population?: number
          renewable_energy_target_pct?: number
          target_year?: number
          updated_at?: string
          user_id?: string
          water_loss_reduction_target_pct?: number
        }
        Relationships: []
      }
      consumption_data: {
        Row: {
          created_at: string
          energy_baseline_kwh: number | null
          energy_consumption_kwh: number | null
          id: string
          ingestion_job_id: string | null
          measurement_date: string
          temperature_c: number | null
          water_baseline_m3: number | null
          water_consumption_m3: number | null
          zone_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          energy_baseline_kwh?: number | null
          energy_consumption_kwh?: number | null
          id?: string
          ingestion_job_id?: string | null
          measurement_date: string
          temperature_c?: number | null
          water_baseline_m3?: number | null
          water_consumption_m3?: number | null
          zone_id?: string | null
        }
        Update: {
          created_at?: string
          energy_baseline_kwh?: number | null
          energy_consumption_kwh?: number | null
          id?: string
          ingestion_job_id?: string | null
          measurement_date?: string
          temperature_c?: number | null
          water_baseline_m3?: number | null
          water_consumption_m3?: number | null
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consumption_data_ingestion_job_id_fkey"
            columns: ["ingestion_job_id"]
            isOneToOne: false
            referencedRelation: "ingestion_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumption_data_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          head_user_id: string | null
          id: string
          name: string
          short_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          head_user_id?: string | null
          id?: string
          name: string
          short_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          head_user_id?: string | null
          id?: string
          name?: string
          short_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      ingestion_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          file_name: string
          file_type: string
          id: string
          records_failed: number | null
          records_processed: number | null
          started_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          file_name: string
          file_type: string
          id?: string
          records_failed?: number | null
          records_processed?: number | null
          started_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          file_name?: string
          file_type?: string
          id?: string
          records_failed?: number | null
          records_processed?: number | null
          started_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      initiative_members: {
        Row: {
          created_at: string
          department_id: string | null
          id: string
          initiative_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id?: string | null
          id?: string
          initiative_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          id?: string
          initiative_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "initiative_members_department_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "initiative_members_initiative_fkey"
            columns: ["initiative_id"]
            isOneToOne: false
            referencedRelation: "initiatives"
            referencedColumns: ["id"]
          },
        ]
      }
      initiative_updates: {
        Row: {
          author_user_id: string
          content: string | null
          created_at: string
          department_id: string | null
          id: string
          initiative_id: string
          status_change: string | null
          title: string
          update_type: string
        }
        ComputedFields: never
        Insert: {
          author_user_id: string
          content?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          initiative_id: string
          status_change?: string | null
          title: string
          update_type?: string
        }
        Update: {
          author_user_id?: string
          content?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          initiative_id?: string
          status_change?: string | null
          title?: string
          update_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "initiative_updates_department_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "initiative_updates_initiative_fkey"
            columns: ["initiative_id"]
            isOneToOne: false
            referencedRelation: "initiatives"
            referencedColumns: ["id"]
          },
        ]
      }
      initiatives: {
        Row: {
          actual_end_date: string | null
          budget_eur: number | null
          budget_spent_eur: number | null
          created_at: string
          description: string | null
          id: string
          last_update_at: string | null
          lead_department_id: string | null
          owner_user_id: string
          priority: string
          start_date: string | null
          status: string
          target_end_date: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_end_date?: string | null
          budget_eur?: number | null
          budget_spent_eur?: number | null
          created_at?: string
          description?: string | null
          id?: string
          last_update_at?: string | null
          lead_department_id?: string | null
          owner_user_id: string
          priority?: string
          start_date?: string | null
          status?: string
          target_end_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          actual_end_date?: string | null
          budget_eur?: number | null
          budget_spent_eur?: number | null
          created_at?: string
          description?: string | null
          id?: string
          last_update_at?: string | null
          lead_department_id?: string | null
          owner_user_id?: string
          priority?: string
          start_date?: string | null
          status?: string
          target_end_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "initiatives_lead_department_fkey"
            columns: ["lead_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          organization: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id?: string
          organization?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          organization?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      risk_signals: {
        Row: {
          created_at: string
          description: string
          detection_method: string
          evidence: string | null
          id: string
          initiative_id: string
          is_resolved: boolean
          resolved_at: string | null
          resolved_by_user_id: string | null
          severity: string
          signal_type: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          detection_method?: string
          evidence?: string | null
          id?: string
          initiative_id: string
          is_resolved?: boolean
          resolved_at?: string | null
          resolved_by_user_id?: string | null
          severity?: string
          signal_type: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          detection_method?: string
          evidence?: string | null
          id?: string
          initiative_id?: string
          is_resolved?: boolean
          resolved_at?: string | null
          resolved_by_user_id?: string | null
          severity?: string
          signal_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_signals_initiative_fkey"
            columns: ["initiative_id"]
            isOneToOne: false
            referencedRelation: "initiatives"
            referencedColumns: ["id"]
          },
        ]
      }
      scenarios: {
        Row: {
          created_at: string
          description: string | null
          id: string
          investment_required_eur: number | null
          name: string
          parameters: NonNullable<Json>
          payback_months: number | null
          projected_co2_reduction_kg: number | null
          projected_energy_recovery_kwh: number | null
          projected_financial_recovery_eur: number | null
          projected_water_recovery_m3: number | null
          scenario_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          investment_required_eur?: number | null
          name: string
          parameters?: NonNullable<Json>
          payback_months?: number | null
          projected_co2_reduction_kg?: number | null
          projected_energy_recovery_kwh?: number | null
          projected_financial_recovery_eur?: number | null
          projected_water_recovery_m3?: number | null
          scenario_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          investment_required_eur?: number | null
          name?: string
          parameters?: NonNullable<Json>
          payback_months?: number | null
          projected_co2_reduction_kg?: number | null
          projected_energy_recovery_kwh?: number | null
          projected_financial_recovery_eur?: number | null
          projected_water_recovery_m3?: number | null
          scenario_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      zones: {
        Row: {
          area_sqkm: number | null
          created_at: string
          id: string
          name: string
          population: number | null
          updated_at: string
          zone_type: string
        }
        ComputedFields: never
        Insert: {
          area_sqkm?: number | null
          created_at?: string
          id?: string
          name: string
          population?: number | null
          updated_at?: string
          zone_type?: string
        }
        Update: {
          area_sqkm?: number | null
          created_at?: string
          id?: string
          name?: string
          population?: number | null
          updated_at?: string
          zone_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      log_audit_event: {
        Args: {
          _action_type: Database["public"]["Enums"]["audit_action_type"]
          _entity_id?: string
          _entity_type: string
          _metadata?: Json
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "analyst" | "executive"
      audit_action_type:
        | "CREATE"
        | "UPDATE"
        | "DELETE"
        | "LOGIN"
        | "LOGOUT"
        | "VIEW"
        | "EXPORT"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "analyst", "executive"],
      audit_action_type: [
        "CREATE",
        "UPDATE",
        "DELETE",
        "LOGIN",
        "LOGOUT",
        "VIEW",
        "EXPORT",
      ],
    },
  },
} as const
