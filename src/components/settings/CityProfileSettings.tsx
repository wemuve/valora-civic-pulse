import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { z } from "zod";
import { Building2, Globe, Users, Thermometer, Target, Leaf, Droplets, Zap, Calendar, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const cityProfileSchema = z.object({
  city_name: z.string().trim().min(2, "City name must be at least 2 characters").max(100, "City name must be less than 100 characters"),
  country: z.string().trim().min(2, "Country must be at least 2 characters").max(100, "Country must be less than 100 characters"),
  population: z.number().int().min(1000, "Population must be at least 1,000").max(50000000, "Population must be less than 50 million"),
  climate_zone: z.string().min(1, "Climate zone is required"),
  co2_reduction_target_pct: z.number().min(0).max(100),
  water_loss_reduction_target_pct: z.number().min(0).max(100),
  energy_efficiency_target_pct: z.number().min(0).max(100),
  renewable_energy_target_pct: z.number().min(0).max(100),
  target_year: z.number().int().min(2025).max(2100),
});

type CityProfile = z.infer<typeof cityProfileSchema>;

const climateZones = [
  { value: "tropical", label: "Tropical" },
  { value: "subtropical", label: "Subtropical" },
  { value: "temperate_oceanic", label: "Temperate Oceanic" },
  { value: "temperate_continental", label: "Temperate Continental" },
  { value: "mediterranean", label: "Mediterranean" },
  { value: "arid", label: "Arid / Desert" },
  { value: "subarctic", label: "Subarctic" },
  { value: "arctic", label: "Arctic" },
];

const defaultProfile: CityProfile = {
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

export function CityProfileSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<CityProfile>(defaultProfile);
  const [errors, setErrors] = useState<Partial<Record<keyof CityProfile, string>>>({});
  const [hasExistingProfile, setHasExistingProfile] = useState(false);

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
        setHasExistingProfile(true);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const result = cityProfileSchema.safeParse(profile);
    if (!result.success) {
      const newErrors: Partial<Record<keyof CityProfile, string>> = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as keyof CityProfile;
        newErrors[field] = err.message;
      });
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSave = async () => {
    if (!user) return;
    if (!validateForm()) return;

    setIsSaving(true);

    try {
      if (hasExistingProfile) {
        const { error } = await supabase
          .from("city_profiles")
          .update({
            city_name: profile.city_name,
            country: profile.country,
            population: profile.population,
            climate_zone: profile.climate_zone,
            co2_reduction_target_pct: profile.co2_reduction_target_pct,
            water_loss_reduction_target_pct: profile.water_loss_reduction_target_pct,
            energy_efficiency_target_pct: profile.energy_efficiency_target_pct,
            renewable_energy_target_pct: profile.renewable_energy_target_pct,
            target_year: profile.target_year,
          })
          .eq("user_id", user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("city_profiles")
          .insert({
            user_id: user.id,
            ...profile,
          });

        if (error) throw error;
        setHasExistingProfile(true);
      }

      toast({
        title: "Settings saved",
        description: "City profile has been updated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Save failed",
        description: error.message || "Could not save city profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = <K extends keyof CityProfile>(field: K, value: CityProfile[K]) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (isLoading) {
    return (
      <div className="container py-8 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-serif font-semibold tracking-tight">City Profile Settings</h1>
        <p className="text-muted-foreground">
          Configure your municipality profile and sustainability targets for the VALORA platform
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* City Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              City Information
            </CardTitle>
            <CardDescription>Basic details about your municipality</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="city_name">City Name</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="city_name"
                  value={profile.city_name}
                  onChange={(e) => updateField("city_name", e.target.value)}
                  className={`pl-10 ${errors.city_name ? "border-destructive" : ""}`}
                  placeholder="Copenhagen"
                />
              </div>
              {errors.city_name && <p className="text-sm text-destructive">{errors.city_name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="country"
                  value={profile.country}
                  onChange={(e) => updateField("country", e.target.value)}
                  className={`pl-10 ${errors.country ? "border-destructive" : ""}`}
                  placeholder="Denmark"
                />
              </div>
              {errors.country && <p className="text-sm text-destructive">{errors.country}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="population">Population</Label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="population"
                  type="number"
                  value={profile.population}
                  onChange={(e) => updateField("population", parseInt(e.target.value) || 0)}
                  className={`pl-10 ${errors.population ? "border-destructive" : ""}`}
                  placeholder="650000"
                />
              </div>
              {errors.population && <p className="text-sm text-destructive">{errors.population}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="climate_zone">Climate Zone</Label>
              <Select
                value={profile.climate_zone}
                onValueChange={(value) => updateField("climate_zone", value)}
              >
                <SelectTrigger className={errors.climate_zone ? "border-destructive" : ""}>
                  <Thermometer className="h-4 w-4 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Select climate zone" />
                </SelectTrigger>
                <SelectContent>
                  {climateZones.map((zone) => (
                    <SelectItem key={zone.value} value={zone.value}>
                      {zone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.climate_zone && <p className="text-sm text-destructive">{errors.climate_zone}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Sustainability Targets */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-accent" />
              Sustainability Targets
            </CardTitle>
            <CardDescription>Define your municipality's environmental goals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <Label htmlFor="target_year" className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Target Year
              </Label>
              <Select
                value={profile.target_year.toString()}
                onValueChange={(value) => updateField("target_year", parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select target year" />
                </SelectTrigger>
                <SelectContent>
                  {[2025, 2030, 2035, 2040, 2045, 2050].map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-accent" />
                  CO₂ Reduction Target
                </Label>
                <span className="text-sm font-medium">{profile.co2_reduction_target_pct}%</span>
              </div>
              <Slider
                value={[profile.co2_reduction_target_pct]}
                onValueChange={([value]) => updateField("co2_reduction_target_pct", value)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-blue-500" />
                  Water Loss Reduction Target
                </Label>
                <span className="text-sm font-medium">{profile.water_loss_reduction_target_pct}%</span>
              </div>
              <Slider
                value={[profile.water_loss_reduction_target_pct]}
                onValueChange={([value]) => updateField("water_loss_reduction_target_pct", value)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-500" />
                  Energy Efficiency Target
                </Label>
                <span className="text-sm font-medium">{profile.energy_efficiency_target_pct}%</span>
              </div>
              <Slider
                value={[profile.energy_efficiency_target_pct]}
                onValueChange={([value]) => updateField("energy_efficiency_target_pct", value)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-green-500" />
                  Renewable Energy Target
                </Label>
                <span className="text-sm font-medium">{profile.renewable_energy_target_pct}%</span>
              </div>
              <Slider
                value={[profile.renewable_energy_target_pct]}
                onValueChange={([value]) => updateField("renewable_energy_target_pct", value)}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-1">
                <h3 className="font-serif font-semibold text-lg">
                  {profile.city_name}, {profile.country}
                </h3>
                <p className="text-muted-foreground text-sm">
                  Population: {profile.population.toLocaleString()} • Climate: {climateZones.find(z => z.value === profile.climate_zone)?.label || profile.climate_zone}
                </p>
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Target {profile.target_year}:</span>{" "}
                  {profile.co2_reduction_target_pct}% CO₂ reduction • {profile.water_loss_reduction_target_pct}% water loss reduction • {profile.renewable_energy_target_pct}% renewable energy
                </p>
              </div>
              <Button onClick={handleSave} disabled={isSaving} className="w-full lg:w-auto">
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
