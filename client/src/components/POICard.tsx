import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Navigation, Plus, AlertTriangle, Thermometer, Heart } from "lucide-react";
import type { PointOfInterest } from "@shared/schema";
import { useLocation } from "@/contexts/LocationContext";

interface POICardProps {
  poi: PointOfInterest;
  onAddToRoute?: (poi: PointOfInterest) => void;
  isInRoute?: boolean;
}

export function POICard({ poi, onAddToRoute, isInRoute }: POICardProps) {
  const { lat, lng, hasLocation } = useLocation();

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "restaurante": return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
      case "atracao": 
      case "atração": return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
      case "natureza": return "bg-green-500/10 text-green-600 dark:text-green-400";
      case "cultural": return "bg-purple-500/10 text-purple-600 dark:text-purple-400";
      case "compras": return "bg-pink-500/10 text-pink-600 dark:text-pink-400";
      default: return "bg-gray-500/10 text-gray-600 dark:text-gray-400";
    }
  };

  const getPerrengueColor = (score: number | null) => {
    if (!score) return "text-muted-foreground";
    if (score <= 3) return "text-green-600 dark:text-green-400";
    if (score <= 6) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getPerrengueLabel = (score: number | null) => {
    if (!score) return null;
    if (score <= 3) return "Tranquilo";
    if (score <= 6) return "Moderado";
    return "Alto Perrengue";
  };

  const handleDirections = () => {
    const origin = hasLocation ? `${lat},${lng}` : "";
    const destination = `${poi.lat},${poi.lng}`;
    const url = origin 
      ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`
      : `https://www.google.com/maps/search/?api=1&query=${destination}`;
    window.open(url, "_blank");
  };

  return (
    <Card className="overflow-hidden" data-testid={`card-poi-${poi.id}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate" data-testid={`text-poi-name-${poi.id}`}>
              {poi.name}
            </h3>
            {poi.city && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {poi.city}
              </p>
            )}
          </div>
          <Badge variant="secondary" className={getTypeColor(poi.type)}>
            {poi.type}
          </Badge>
        </div>

        {poi.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {poi.description}
          </p>
        )}

        {(poi.perrengueScore || poi.climaResumo || poi.receptividadeResumo) && (
          <div className="flex flex-wrap gap-2 text-xs">
            {poi.perrengueScore && (
              <div className={`flex items-center gap-1 ${getPerrengueColor(poi.perrengueScore)}`} data-testid={`text-poi-perrengue-${poi.id}`}>
                <AlertTriangle className="h-3 w-3" />
                <span>{getPerrengueLabel(poi.perrengueScore)} ({poi.perrengueScore}/10)</span>
              </div>
            )}
            {poi.climaResumo && (
              <div className="flex items-center gap-1 text-muted-foreground" data-testid={`text-poi-clima-${poi.id}`}>
                <Thermometer className="h-3 w-3" />
                <span>{poi.climaResumo}</span>
              </div>
            )}
            {poi.receptividadeResumo && (
              <div className="flex items-center gap-1 text-muted-foreground" data-testid={`text-poi-receptividade-${poi.id}`}>
                <Heart className="h-3 w-3" />
                <span>{poi.receptividadeResumo}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-sm">
            {poi.rating && (
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {poi.rating.toFixed(1)}
              </span>
            )}
            {poi.estimatedCost && (
              <span className="text-muted-foreground">
                R$ {poi.estimatedCost.toFixed(0)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onAddToRoute && (
              <Button
                size="sm"
                variant={isInRoute ? "secondary" : "outline"}
                onClick={() => onAddToRoute(poi)}
                data-testid={`button-add-route-${poi.id}`}
              >
                <Plus className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleDirections}
              data-testid={`button-directions-${poi.id}`}
            >
              <Navigation className="h-4 w-4 mr-1" />
              Como Chegar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
