import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { POICard } from "@/components/POICard";
import { useLocation } from "@/contexts/LocationContext";
import { apiRequest } from "@/lib/queryClient";
import { MapPin, Navigation, Search, Loader2, Route, ExternalLink } from "lucide-react";
import type { PointOfInterest } from "@shared/schema";

export default function Explore() {
  const { lat, lng, hasLocation, loading: locationLoading, error: locationError, requestLocation } = useLocation();
  const [nearbyPois, setNearbyPois] = useState<PointOfInterest[]>([]);
  const [destinationPois, setDestinationPois] = useState<PointOfInterest[]>([]);
  const [selectedPois, setSelectedPois] = useState<PointOfInterest[]>([]);
  const [citySearch, setCitySearch] = useState("");

  const nearbyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/poi/nearby", { lat, lng });
      return res.json();
    },
    onSuccess: (data) => setNearbyPois(data),
  });

  const destinationMutation = useMutation({
    mutationFn: async (city: string) => {
      const res = await apiRequest("POST", "/api/poi/destination", { city });
      return res.json();
    },
    onSuccess: (data) => setDestinationPois(data),
  });

  const optimizeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/routes/optimize", {
        poiIds: selectedPois.map(p => p.id),
        startLat: lat,
        startLng: lng,
      });
      return res.json();
    },
  });

  const handleSearchNearby = () => {
    if (hasLocation) {
      nearbyMutation.mutate();
    } else {
      requestLocation();
    }
  };

  const handleSearchCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (citySearch.trim()) {
      destinationMutation.mutate(citySearch.trim());
    }
  };

  const togglePoiSelection = (poi: PointOfInterest) => {
    setSelectedPois(prev => 
      prev.some(p => p.id === poi.id)
        ? prev.filter(p => p.id !== poi.id)
        : [...prev, poi]
    );
  };

  const handleOptimizeRoute = async () => {
    const result = await optimizeMutation.mutateAsync();
    if (result.mapsUrl) {
      window.open(result.mapsUrl, "_blank");
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-page-title">
            <MapPin className="h-8 w-8 text-primary" />
            Explorar
          </h1>
          <p className="text-muted-foreground">
            Descubra pontos de interesse próximos a você ou no seu destino.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="h-5 w-5" />
                Perto de Você
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {locationError && (
                <p className="text-sm text-destructive">{locationError}</p>
              )}
              {hasLocation && (
                <Badge variant="secondary">
                  <MapPin className="h-3 w-3 mr-1" />
                  {lat?.toFixed(4)}, {lng?.toFixed(4)}
                </Badge>
              )}
              <Button 
                onClick={handleSearchNearby} 
                disabled={nearbyMutation.isPending || locationLoading}
                className="w-full"
                data-testid="button-search-nearby"
              >
                {nearbyMutation.isPending || locationLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Navigation className="h-4 w-4 mr-2" />
                )}
                {hasLocation ? "Buscar POIs Próximos" : "Ativar Localização"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Explorar Destino
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearchCity} className="flex gap-2">
                <Input
                  placeholder="Digite uma cidade..."
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  data-testid="input-city-search"
                />
                <Button 
                  type="submit" 
                  disabled={destinationMutation.isPending || !citySearch.trim()}
                  data-testid="button-search-city"
                >
                  {destinationMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {selectedPois.length > 0 && (
          <Card className="border-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <Route className="h-5 w-5 text-primary" />
                  <span className="font-medium">{selectedPois.length} pontos selecionados</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedPois([])}
                    data-testid="button-clear-route"
                  >
                    Limpar
                  </Button>
                  <Button 
                    onClick={handleOptimizeRoute}
                    disabled={optimizeMutation.isPending}
                    data-testid="button-optimize-route"
                  >
                    {optimizeMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <ExternalLink className="h-4 w-4 mr-2" />
                    )}
                    Abrir Rota no Maps
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {nearbyPois.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Navigation className="h-5 w-5" />
              Perto de Você
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {nearbyPois.map(poi => (
                <POICard 
                  key={poi.id} 
                  poi={poi} 
                  onAddToRoute={togglePoiSelection}
                  isInRoute={selectedPois.some(p => p.id === poi.id)}
                />
              ))}
            </div>
          </div>
        )}

        {destinationPois.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Pontos em {citySearch}
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {destinationPois.map(poi => (
                <POICard 
                  key={poi.id} 
                  poi={poi} 
                  onAddToRoute={togglePoiSelection}
                  isInRoute={selectedPois.some(p => p.id === poi.id)}
                />
              ))}
            </div>
          </div>
        )}

        {nearbyPois.length === 0 && destinationPois.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Comece a explorar</h3>
              <p className="text-muted-foreground">
                Ative sua localização para ver POIs próximos ou pesquise por uma cidade.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
