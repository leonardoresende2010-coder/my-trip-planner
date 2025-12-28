import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { MapPin, Compass, Globe, Sparkles } from "lucide-react";
import { DestinationSearch } from "@/components/DestinationSearch";
import { PerrengueIndex } from "@/components/PerrengueIndex";
import { ClimateCard } from "@/components/ClimateCard";
import { CostComparison } from "@/components/CostComparison";
import { TransportVerdict } from "@/components/TransportVerdict";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import type { Destination } from "@shared/schema";

export default function Home() {
  const [destination, setDestination] = useState<Destination | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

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

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-page-title">
            <Compass className="h-8 w-8 text-primary" />
            Dashboard de Destino
          </h1>
          <p className="text-muted-foreground">
            Descubra informações detalhadas sobre seu próximo destino com foco na realidade para viajantes brasileiros.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <DestinationSearch 
              onSearch={handleSearch} 
              isLoading={searchMutation.isPending} 
            />
          </CardContent>
        </Card>

        {searchMutation.isPending && (
          <LoadingState message="Analisando destino com IA..." />
        )}

        {searchMutation.isError && (
          <Card className="border-destructive">
            <CardContent className="p-6">
              <p className="text-destructive text-center">
                Erro ao buscar informações. Tente novamente.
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
                  Análise IA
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
          </div>
        )}

        {!hasSearched && !searchMutation.isPending && (
          <EmptyState
            icon={MapPin}
            title="Comece sua pesquisa"
            description="Digite o nome de uma cidade ou país para ver informações detalhadas sobre custos, segurança e dicas de transporte."
          />
        )}
      </div>
    </div>
  );
}
