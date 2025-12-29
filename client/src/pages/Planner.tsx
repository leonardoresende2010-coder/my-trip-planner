import { useState, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Brain, Send, Loader2, Sparkles, MapPin, Coffee, Music, Book, Navigation, MessageSquare, Play, Youtube, ThumbsUp, ThumbsDown, Minus, AlertCircle, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmptyState } from "@/components/EmptyState";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "@/contexts/LocationContext";
import { useDestination } from "@/contexts/DestinationContext";
import type { AiQuery } from "@shared/schema";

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

interface Suggestion {
  title: string;
  description: string;
  type: string;
  lat?: number;
  lng?: number;
}

export default function Planner() {
  const [context, setContext] = useState("");
  const [currentSuggestions, setCurrentSuggestions] = useState<Suggestion[]>([]);
  const [reviewsData, setReviewsData] = useState<ReviewsData | null>(null);
  const [videosData, setVideosData] = useState<VideosData | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { lat, lng, hasLocation } = useLocation();
  const { selectedDestination, clearDestination } = useDestination();

  const activeDestination = selectedDestination ? `${selectedDestination.city}, ${selectedDestination.country}` : "";

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positivo": return <ThumbsUp className="h-4 w-4 text-green-500" />;
      case "negativo": return <ThumbsDown className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-yellow-500" />;
    }
  };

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

  const handleDirections = (suggestion: Suggestion) => {
    if (suggestion.lat && suggestion.lng) {
      const origin = hasLocation ? `${lat},${lng}` : "";
      const destination = `${suggestion.lat},${suggestion.lng}`;
      const url = origin
        ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`
        : `https://www.google.com/maps/search/?api=1&query=${destination}`;
      window.open(url, "_blank");
    } else {
      const query = encodeURIComponent(suggestion.title);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
    }
  };

  const { data: history } = useQuery<AiQuery[]>({
    queryKey: ["/api/ai-queries"],
  });

  const plannerMutation = useMutation({
    mutationFn: async (userContext: string) => {
      const result = await apiRequest("POST", "/api/planner", { context: userContext });
      return result.json();
    },
    onSuccess: (data) => {
      setCurrentSuggestions(data.suggestions || []);
      queryClient.invalidateQueries({ queryKey: ["/api/ai-queries"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (context.trim()) {
      plannerMutation.mutate(context.trim());
    }
  };

  const examplePrompts = [
    { text: "Estou em Paris, choveu e estou cansado", icon: Coffee },
    { text: "Procuro experiências autênticas em Lisboa longe dos turistas", icon: MapPin },
    { text: "Quero encontrar música ao vivo local em Buenos Aires", icon: Music },
    { text: "Busco uma livraria aconchegante para passar a tarde em Barcelona", icon: Book },
  ];

  const getSuggestionIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "relaxamento":
        return <Coffee className="h-5 w-5" />;
      case "cultura":
        return <Book className="h-5 w-5" />;
      case "música":
        return <Music className="h-5 w-5" />;
      default:
        return <Sparkles className="h-5 w-5" />;
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-planner-title">
            <Brain className="h-8 w-8 text-primary" />
            Planejador Inteligente
          </h1>
          <p className="text-muted-foreground">
            Descreva sua situação e receba sugestões personalizadas de atividades "lado B" - experiências autênticas longe do turismo de massa.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                ref={textareaRef}
                placeholder="Ex: Estou em Paris, choveu e estou cansado. O que posso fazer de relaxante e autêntico por aqui?"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="min-h-[120px] text-base resize-none"
                data-testid="input-planner-context"
              />
              <div className="flex justify-between items-center gap-4 flex-wrap">
                <div className="flex flex-wrap gap-2">
                  {examplePrompts.map((prompt, index) => (
                    <Button
                      key={index}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setContext(prompt.text)}
                      disabled={plannerMutation.isPending}
                      data-testid={`button-example-${index}`}
                    >
                      <prompt.icon className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">{prompt.text.slice(0, 30)}...</span>
                      <span className="sm:hidden">{prompt.text.slice(0, 15)}...</span>
                    </Button>
                  ))}
                </div>
                <Button
                  type="submit"
                  disabled={plannerMutation.isPending || !context.trim()}
                  data-testid="button-submit-planner"
                >
                  {plannerMutation.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  ) : (
                    <Send className="h-5 w-5 mr-2" />
                  )}
                  Pedir Sugestões
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {plannerMutation.isPending && (
          <Card>
            <CardContent className="p-8">
              <div className="flex flex-col items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Buscando sugestoes personalizadas...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {currentSuggestions.length > 0 && !plannerMutation.isPending && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-yellow-500" />
                Sugestões para você
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {currentSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg bg-muted/50"
                    data-testid={`card-suggestion-${index}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                        {getSuggestionIcon(suggestion.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-semibold">{suggestion.title}</h3>
                          <Badge variant="secondary">{suggestion.type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDirections(suggestion)}
                          data-testid={`button-directions-${index}`}
                        >
                          <Navigation className="h-4 w-4 mr-1" />
                          Como Chegar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {!currentSuggestions.length && !plannerMutation.isPending && (
          <EmptyState
            icon={Brain}
            title="Seu assistente de viagem"
            description="Descreva onde voce esta, como esta se sentindo e o que procura. Voce recebera 3 sugestoes de atividades relaxantes e autenticas proximas a voce."
          />
        )}

        {history && history.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Historico de Consultas</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px]">
                <div className="space-y-3">
                  {history.slice(0, 5).map((query) => (
                    <div
                      key={query.id}
                      className="p-3 rounded-lg bg-muted/30 text-sm"
                      data-testid={`history-item-${query.id}`}
                    >
                      <p className="text-muted-foreground line-clamp-2">{query.userContext}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {query.destination && `${query.destination} • `}
                        {new Date(query.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {selectedDestination && (
          <Card className="border-primary">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Destino Selecionado: {selectedDestination.city}, {selectedDestination.country}
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={clearDestination}
                  data-testid="button-clear-destination"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h3 className="font-medium flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Avaliacoes Brasileiras
                  </h3>
                  <Button 
                    onClick={() => reviewsMutation.mutate(activeDestination)}
                    disabled={reviewsMutation.isPending}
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
                </div>
                <div className="space-y-3">
                  <h3 className="font-medium flex items-center gap-2">
                    <Youtube className="h-4 w-4" />
                    Videos de Viagem
                  </h3>
                  <Button 
                    onClick={() => videosMutation.mutate(activeDestination)}
                    disabled={videosMutation.isPending}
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
                </div>
              </div>
            </CardContent>
          </Card>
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
