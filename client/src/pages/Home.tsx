import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MapPin, Compass, Globe, Sparkles, Star, DollarSign, Loader2, RefreshCw, Target, ChevronRight } from "lucide-react";
import { DestinationSearch } from "@/components/DestinationSearch";
import { PerrengueIndex } from "@/components/PerrengueIndex";
import { ClimateCard } from "@/components/ClimateCard";
import { CostComparison } from "@/components/CostComparison";
import { TransportVerdict } from "@/components/TransportVerdict";
import { MedicalAssistance } from "@/components/MedicalAssistance";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useDestination } from "@/contexts/DestinationContext";
import type { Destination } from "@shared/schema";

interface DestinationSuggestion {
  city: string;
  country: string;
  reasoning: string;
  matchScore: number;
  highlights: string[];
  estimatedDailyCost: number;
}

interface SuggestionsResponse {
  suggestions: DestinationSuggestion[];
  profile: {
    estilo: string;
    ritmo: string;
    interesses: string[];
  };
}

export default function Home() {
  const [destination, setDestination] = useState<Destination | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const { user } = useAuth();
  const { setSelectedDestination } = useDestination();

  const suggestionsQuery = useQuery<SuggestionsResponse>({
    queryKey: ["/api/destinations/suggestions"],
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const refreshSuggestions = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/destinations/suggestions"] });
  };

  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      const result = await apiRequest("POST", "/api/destinations/search", { query });
      return result.json();
    },
    onSuccess: (data) => {
      setDestination(data);
      setHasSearched(true);
    },
    onError: () => {
      setDestination(null);
      setHasSearched(true);
    },
  });

  const handleSearch = (query: string) => {
    searchMutation.mutate(query);
  };

  const handleSelectSuggestion = (city: string, country: string) => {
    setSelectedDestination({ city, country });
    searchMutation.mutate(`${city}, ${country}`);
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-page-title">
            <Compass className="h-8 w-8 text-primary" />
            Dashboard de Destino
          </h1>
          <p className="text-muted-foreground">
            Descubra informacoes detalhadas sobre seu proximo destino com foco na realidade para viajantes brasileiros.
          </p>
        </div>

        {user && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                  <CardTitle className="text-lg">Destinos Sugeridos para Voce</CardTitle>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={refreshSuggestions}
                  disabled={suggestionsQuery.isFetching}
                  data-testid="button-refresh-suggestions"
                >
                  <RefreshCw className={`h-4 w-4 mr-1 ${suggestionsQuery.isFetching ? "animate-spin" : ""}`} />
                  Atualizar
                </Button>
              </div>
              <CardDescription>
                Baseado no seu perfil de viagem, sugerimos destinos ideais para voce.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {suggestionsQuery.isLoading && (
                <div className="flex items-center justify-center py-8 gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="text-muted-foreground">Gerando sugestoes personalizadas...</span>
                </div>
              )}

              {suggestionsQuery.isError && (
                <div className="text-center py-6 text-muted-foreground">
                  <p>Complete seu perfil para receber sugestoes personalizadas.</p>
                </div>
              )}

              {suggestionsQuery.data && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="suggestions-grid">
                  {suggestionsQuery.data.suggestions.map((suggestion, index) => (
                    <Card 
                      key={`${suggestion.city}-${index}`} 
                      className="hover-elevate active-elevate-2 cursor-pointer overflow-visible"
                      onClick={() => handleSelectSuggestion(suggestion.city, suggestion.country)}
                      data-testid={`card-suggestion-${index}`}
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold" data-testid={`text-suggestion-city-${index}`}>
                              {suggestion.city}
                            </h3>
                            <p className="text-sm text-muted-foreground">{suggestion.country}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">{suggestion.matchScore}%</span>
                          </div>
                        </div>

                        <Progress value={suggestion.matchScore} className="h-1" />

                        <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-suggestion-reasoning-${index}`}>
                          {suggestion.reasoning}
                        </p>

                        <div className="flex flex-wrap gap-1">
                          {suggestion.highlights.slice(0, 2).map((h, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {h}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <DollarSign className="h-3 w-3" />
                            <span>R$ {suggestion.estimatedDailyCost}/dia</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-6">
            <DestinationSearch 
              onSearch={handleSearch} 
              isLoading={searchMutation.isPending} 
            />
          </CardContent>
        </Card>

        {searchMutation.isPending && (
          <LoadingState message="Analisando destino..." />
        )}

        {searchMutation.isError && (
          <Card className="border-destructive">
            <CardContent className="p-6">
              <p className="text-destructive text-center">
                Erro ao buscar informacoes. Tente novamente.
              </p>
            </CardContent>
          </Card>
        )}

        {destination && !searchMutation.isPending && !searchMutation.isError && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
              <Globe className="h-10 w-10 text-primary" />
              <div>
                <h2 className="text-2xl font-bold" data-testid="text-destination-name">
                  {destination.name}
                </h2>
                <p className="text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {destination.country}
                </p>
              </div>
              <div className="ml-auto">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkles className="h-4 w-4 text-yellow-500" />
                  Analise Inteligente
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <PerrengueIndex 
                vendedores={destination.perrengueVendedores} 
                seguranca={destination.perrengueSeguranca} 
              />
              <ClimateCard 
                clima={destination.clima} 
                receptividade={destination.receptividade} 
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <CostComparison 
                custoLow={destination.custoLow} 
                custoMedium={destination.custoMedium} 
                custoHigh={destination.custoHigh} 
              />
              <TransportVerdict 
                recomendado={destination.transporteRecomendado} 
                descricao={destination.transporteDescricao} 
              />
            </div>

            <MedicalAssistance score={destination.assistenciaMedica ?? 5} />
          </div>
        )}

        {!hasSearched && !searchMutation.isPending && !user && (
          <EmptyState
            icon={MapPin}
            title="Comece sua pesquisa"
            description="Digite o nome de uma cidade ou pais para ver informacoes detalhadas sobre custos, seguranca e dicas de transporte."
          />
        )}

        {!hasSearched && !searchMutation.isPending && user && !suggestionsQuery.isLoading && (
          <EmptyState
            icon={MapPin}
            title="Explore um destino"
            description="Clique em uma sugestao acima ou pesquise qualquer cidade para ver informacoes detalhadas."
          />
        )}
      </div>
    </div>
  );
}
