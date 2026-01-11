import { motion } from "framer-motion";
import { MapPin, Users, Calendar, Thermometer } from "lucide-react";
import { useCityProfile } from "@/hooks/useCityProfile";

const climateZoneLabels: Record<string, string> = {
  tropical: "Tropical",
  subtropical: "Subtropical",
  temperate_oceanic: "Temperate Oceanic",
  temperate_continental: "Temperate Continental",
  mediterranean: "Mediterranean",
  arid: "Arid / Desert",
  subarctic: "Subarctic",
  arctic: "Arctic",
};

export function CityProfileBanner() {
  const { profile, isLoading } = useCityProfile();

  if (isLoading) {
    return (
      <div className="flex items-center gap-6 animate-pulse">
        <div className="h-4 bg-muted rounded w-32" />
        <div className="h-4 bg-muted rounded w-24" />
        <div className="h-4 bg-muted rounded w-28" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
    >
      <div className="flex items-center gap-2">
        <MapPin className="h-4 w-4 text-primary" />
        <span className="font-medium">{profile.city_name}</span>
        <span className="text-muted-foreground">{profile.country}</span>
      </div>
      
      <div className="flex items-center gap-2 text-muted-foreground">
        <Users className="h-4 w-4" />
        <span>{profile.population.toLocaleString()} residents</span>
      </div>
      
      <div className="flex items-center gap-2 text-muted-foreground">
        <Thermometer className="h-4 w-4" />
        <span>{climateZoneLabels[profile.climate_zone] || profile.climate_zone}</span>
      </div>
      
      <div className="flex items-center gap-2 text-muted-foreground">
        <Calendar className="h-4 w-4" />
        <span>Target: {profile.target_year}</span>
      </div>
    </motion.div>
  );
}
