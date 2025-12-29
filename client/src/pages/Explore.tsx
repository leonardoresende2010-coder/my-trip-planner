import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { POICard } from "@/components/POICard";
import { useLocation } from "@/contexts/LocationContext";
import { useDestination } from "@/contexts/DestinationContext";
import { apiRequest } from "@/lib/queryClient";
import { MapPin, Navigation, Search, Loader2, Route, ExternalLink, MessageSquare, Play, ThumbsUp, ThumbsDown, Minus, AlertCircle, Youtube, X } from "lucide-react";
import type { PointOfInterest } from "@shared/schema";

interface Review {
  source: string;
  summary: string;
  sentiment: "positivo" | "neutro" | "negativo";
  highlights: string[];
  warnings: string[];
  date: string | null;
}

interface ReviewsData {
  destination: string;
  reviews: Review[];
  overallSentiment: string;
  keyTakeaways: string[];
  brazilianSpecificTips: string[];
}

interface Video {
  title: string;
  channel: string;
  description: string;
  relevance: string;
  searchUrl: string;
  topics: string[];
  thumbnailUrl?: string;
}

interface VideosData {
  searchQuery: string;
  videos: Video[];
  recommendedChannels: { name: string; specialty: string; channelUrl: string }[];
}

export default function Explore() {
  const { lat, lng, hasLocation, loading: locationLoading, error: locationError, requestLocation } = useLocation();
  const { selectedDestination, clearDestination } = useDestination();
  const [nearbyPois, setNearbyPois] = useState<PointOfInterest[]>([]);
  const [destinationPois, setDestinationPois] = useState<PointOfInterest[]>([]);
  const [selectedPois, setSelectedPois] = useState<PointOfInterest[]>([]);
  const [citySearch, setCitySearch] = useState("");
  const [reviewsData, setReviewsData] = useState<ReviewsData | null>(null);
  const [videosData, setVideosData] = useState<VideosData | null>(null);
  const [hasLoadedFromContext, setHasLoadedFromContext] = useState(false);

  const activeDestination = selectedDestination ? `${selectedDestination.city}, ${selectedDestination.country}` : citySearch;

  useEffect(() => {
    if (selectedDestination && !hasLoadedFromContext) {
      const dest = `${selectedDestination.city}, ${selectedDestination.country}`;
      setCitySearch(dest);
      destinationMutation.mutate(dest);
      setHasLoadedFromContext(true);
    }
  }, [selectedDestination, hasLoadedFromContext]);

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

  const reviewsMutation = useMutation({
    mutationFn: async (destination: string) => {
      const res = await apiRequest("POST", "/api/reviews/brazilian", { destination });
      return res.json();
    },
    onSuccess: (data) => setReviewsData(data),
  });

  const videosMutation = useMutation({
    mutationFn: async (destination: string) => {
      const res = await apiRequest("POST", "/api/videos/search", { destination });
      return res.json();
    },
    onSuccess: (data) => setVideosData(data),
  });

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positivo": return <ThumbsUp className="h-4 w-4 text-green-500" />;
      case "negativo": return <ThumbsDown className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-yellow-500" />;
    }
  };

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
            <CardContent className="space-y-3">
              {selectedDestination && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {selectedDestination.city}, {selectedDestination.country}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      clearDestination();
                      setCitySearch("");
                      setDestinationPois([]);
                      setHasLoadedFromContext(false);
                    }}
                    data-testid="button-clear-destination"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {!selectedDestination && (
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
              )}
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
              Pontos em {activeDestination}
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

        {(destinationPois.length > 0 || activeDestination) && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Avaliacoes Brasileiras
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Veja o que viajantes brasileiros dizem sobre {activeDestination || "este destino"}
                </p>
                <Button 
                  onClick={() => reviewsMutation.mutate(activeDestination)}
                  disabled={reviewsMutation.isPending || !activeDestination.trim()}
                  className="w-full"
                  data-testid="button-search-reviews"
                >
                  {reviewsMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <MessageSquare className="h-4 w-4 mr-2" />
                  )}
                  Buscar Avaliacoes
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Youtube className="h-5 w-5" />
                  Videos de Viagem
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Assista videos de criadores brasileiros sobre {activeDestination || "este destino"}
                </p>
                <Button 
                  onClick={() => videosMutation.mutate(activeDestination)}
                  disabled={videosMutation.isPending || !activeDestination.trim()}
                  className="w-full"
                  data-testid="button-search-videos"
                >
                  {videosMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  Buscar Videos
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {reviewsData && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Avaliacoes de {reviewsData.destination}
              {getSentimentIcon(reviewsData.overallSentiment)}
            </h2>
            
            {reviewsData.keyTakeaways.length > 0 && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2">Principais Conclusoes</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {reviewsData.keyTakeaways.map((takeaway, idx) => (
                      <li key={idx}>{takeaway}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {reviewsData.reviews.map((review, idx) => (
                <Card key={idx} data-testid={`card-review-${idx}`}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">{review.source}</Badge>
                      {getSentimentIcon(review.sentiment)}
                    </div>
                    <p className="text-sm">{review.summary}</p>
                    {review.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {review.highlights.map((h, hidx) => (
                          <Badge key={hidx} variant="outline" className="text-xs bg-green-500/10 text-green-700 dark:text-green-400">
                            {h}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {review.warnings.length > 0 && (
                      <div className="flex items-start gap-2 text-sm text-amber-600 dark:text-amber-400">
                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{review.warnings.join("; ")}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {reviewsData.brazilianSpecificTips.length > 0 && (
              <Card className="border-primary">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-primary" />
                    Dicas para Brasileiros
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {reviewsData.brazilianSpecificTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {videosData && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Youtube className="h-5 w-5" />
              Videos sobre {videosData.searchQuery}
            </h2>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {videosData.videos.map((video, idx) => (
                <Card key={idx} className="hover-elevate overflow-visible" data-testid={`card-video-${idx}`}>
                  <CardContent className="p-4 space-y-3">
                    {video.thumbnailUrl && (
                      <div className="aspect-video bg-muted rounded-md overflow-hidden">
                        <img 
                          src={video.thumbnailUrl} 
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium line-clamp-2">{video.title}</h3>
                    </div>
                    <Badge variant="secondary">{video.channel}</Badge>
                    <p className="text-sm text-muted-foreground line-clamp-2">{video.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {video.topics.map((topic, tidx) => (
                        <Badge key={tidx} variant="outline" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open(video.searchUrl, "_blank")}
                      data-testid={`button-watch-video-${idx}`}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Buscar no YouTube
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {videosData.recommendedChannels.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium mb-3">Canais Recomendados</h3>
                  <div className="flex flex-wrap gap-2">
                    {videosData.recommendedChannels.map((channel, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(channel.channelUrl, "_blank")}
                        data-testid={`button-channel-${idx}`}
                      >
                        <Youtube className="h-4 w-4 mr-1" />
                        {channel.name}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
