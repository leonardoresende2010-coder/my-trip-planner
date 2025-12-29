import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useDestination } from "@/contexts/DestinationContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { DollarSign, Loader2, MapPin, Hotel, Map, Users, Calendar } from "lucide-react";

interface BudgetPlanResult {
  perfil: string;
  classificacao: string;
  diariaRecomendada: number;
  hoteis: Array<{
    nome: string;
    tipo: string;
    priceRange: string;
    descricao: string;
  }>;
  atracoesDiarias: Array<{
    dia: number;
    atracao: string;
    descricao: string;
    tipo: string;
  }>;
}

export default function BudgetPlanner() {
  const { selectedDestination } = useDestination();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    orcamentoTotal: "",
    diasViagem: "",
    numViajantes: "1",
    destino: selectedDestination ? `${selectedDestination.city}, ${selectedDestination.country}` : "",
  });
  const [result, setResult] = useState<BudgetPlanResult | null>(null);

  const planMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/budget/plan", {
        orcamentoTotal: parseFloat(data.orcamentoTotal),
        diasViagem: parseInt(data.diasViagem),
        numViajantes: parseInt(data.numViajantes),
        destino: data.destino,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Plano criado com sucesso!",
        description: `Voce foi classificado como viajante ${data.classificacao}`,
      });
    },
    onError: () => {
      toast({
        title: "Erro ao gerar plano",
        description: "Tente novamente com outros valores",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.orcamentoTotal || !formData.diasViagem || !formData.destino) {
      toast({
        title: "Dados incompletos",
        description: "Preencha todos os campos obrigatorios",
        variant: "destructive",
      });
      return;
    }
    planMutation.mutate(formData);
  };

  const getProfileColor = (perfil: string) => {
    switch (perfil) {
      case "low_cost":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800";
      case "medium":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800";
      case "high_cost":
        return "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800";
      case "mixed":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800";
      default:
        return "";
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="container max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
          <DollarSign className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-budget-planner-title">
              Planejador de Orcamento
            </h1>
            <p className="text-muted-foreground">
              Descubra seu estilo de viagem e receba sugestoes personalizadas
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Informacoes da Viagem</CardTitle>
              <CardDescription>
                Digite seu orcamento e duracao para receber recomendacoes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="destino">Destino (cidade/pais)</Label>
                  <Input
                    id="destino"
                    placeholder="Ex: Paris, Tokyo, Bangkok"
                    value={formData.destino}
                    onChange={(e) => setFormData(prev => ({ ...prev, destino: e.target.value }))}
                    data-testid="input-destination"
                  />
                </div>

                <div>
                  <Label htmlFor="orcamento">Orcamento Total (BRL)</Label>
                  <Input
                    id="orcamento"
                    type="number"
                    placeholder="Ex: 5000"
                    value={formData.orcamentoTotal}
                    onChange={(e) => setFormData(prev => ({ ...prev, orcamentoTotal: e.target.value }))}
                    data-testid="input-budget"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dias">Dias de Viagem</Label>
                    <Input
                      id="dias"
                      type="number"
                      placeholder="Ex: 7"
                      value={formData.diasViagem}
                      onChange={(e) => setFormData(prev => ({ ...prev, diasViagem: e.target.value }))}
                      data-testid="input-days"
                    />
                  </div>

                  <div>
                    <Label htmlFor="viajantes">Num. Viajantes</Label>
                    <Input
                      id="viajantes"
                      type="number"
                      placeholder="Ex: 2"
                      value={formData.numViajantes}
                      onChange={(e) => setFormData(prev => ({ ...prev, numViajantes: e.target.value }))}
                      data-testid="input-travelers"
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={planMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-plan"
                >
                  {planMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {planMutation.isPending ? "Gerando..." : "Gerar Plano de Viagem"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Seu Perfil de Viajante</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Classificacao</p>
                  <Badge className={`text-base px-3 py-1 ${getProfileColor(result.perfil)}`} data-testid="badge-profile-type">
                    {result.classificacao}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Diaria recomendada:</span>
                    <span className="font-semibold" data-testid="text-daily-budget">
                      R$ {result.diariaRecomendada.toLocaleString("pt-BR")}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground p-3 bg-muted rounded-md">
                  {result.classificacao === "low_cost" && "Viajante economico: hospedagem basica, transporte publico e comida local."}
                  {result.classificacao === "medium" && "Viajante confortavel: hospedagem 3*, alguns restaurantes bons e atividades pagas."}
                  {result.classificacao === "high_cost" && "Viajante premium: hospedagem de luxo, experiencias exclusivas e restaurantes top."}
                  {result.classificacao === "mixed" && "Viajante adaptavel: mistura de experiencias econômicas e premium."}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {result && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hotel className="h-5 w-5" />
                  Hoteis Recomendados
                </CardTitle>
                <CardDescription>
                  Opcoes adaptadas ao seu perfil de viagem
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  {result.hoteis.map((hotel, idx) => (
                    <Card key={idx} className="border-2" data-testid={`card-hotel-${idx}`}>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold mb-1" data-testid={`text-hotel-name-${idx}`}>{hotel.nome}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{hotel.tipo}</p>
                        <Badge variant="outline" className="mb-3" data-testid={`badge-hotel-price-${idx}`}>
                          {hotel.priceRange}
                        </Badge>
                        <p className="text-sm">{hotel.descricao}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Map className="h-5 w-5" />
                  Atracoes por Dia
                </CardTitle>
                <CardDescription>
                  Sugestoes de atividades para cada dia da sua viagem
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {result.atracoesDiarias.map((item, idx) => (
                    <div key={idx} className="flex gap-4 pb-3 border-b last:border-0" data-testid={`item-attraction-day-${item.dia}`}>
                      <div className="flex-shrink-0">
                        <Badge variant="secondary" className="w-12 text-center" data-testid={`badge-day-${item.dia}`}>
                          Dia {item.dia}
                        </Badge>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`text-attraction-name-${idx}`}>{item.atracao}</p>
                        <p className="text-sm text-muted-foreground">{item.descricao}</p>
                        <Badge variant="outline" className="text-xs mt-2">{item.tipo}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
