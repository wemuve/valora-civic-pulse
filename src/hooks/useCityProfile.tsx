import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface CityProfile {
  id: string;
  city_name: string;
  country: string;
  population: number;
  climate_zone: string;
  co2_reduction_target_pct: number;
  water_loss_reduction_target_pct: number;
  energy_efficiency_target_pct: number;
  renewable_energy_target_pct: number;
  target_year: number;
}

const defaultProfile: CityProfile = {
  id: "",
  city_name: "Copenhagen",
  country: "Denmark",
  population: 650000,
  climate_zone: "temperate_oceanic",
  co2_reduction_target_pct: 70,
  water_loss_reduction_target_pct: 25,
  energy_efficiency_target_pct: 40,
  renewable_energy_target_pct: 100,
  target_year: 2030,
};

export function useCityProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<CityProfile>(defaultProfile);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("city_profiles")
        .select("*")
        .eq("user_id", user?.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          id: data.id,
          city_name: data.city_name,
          country: data.country,
          population: data.population,
          climate_zone: data.climate_zone,
          co2_reduction_target_pct: Number(data.co2_reduction_target_pct),
          water_loss_reduction_target_pct: Number(data.water_loss_reduction_target_pct),
          energy_efficiency_target_pct: Number(data.energy_efficiency_target_pct),
          renewable_energy_target_pct: Number(data.renewable_energy_target_pct),
          target_year: data.target_year,
        });
      }
    } catch (error) {
      console.error("Error fetching city profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return { profile, isLoading, refetch: fetchProfile };
}
