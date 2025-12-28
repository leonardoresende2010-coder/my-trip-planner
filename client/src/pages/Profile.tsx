import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/contexts/ProfileContext";
import { User, DollarSign, Zap, Heart, Shield, Save, Loader2, Calculator, AlertTriangle, CheckCircle, Users, Calendar, Thermometer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const INTERESSE_OPTIONS = [
  { value: "cultura", label: "Cultura" },
  { value: "gastronomia", label: "Gastronomia" },
  { value: "aventura", label: "Aventura" },
  { value: "praia", label: "Praia" },
  { value: "montanha", label: "Montanha" },
  { value: "vida_noturna", label: "Vida Noturna" },
  { value: "compras", label: "Compras" },
  { value: "natureza", label: "Natureza" },
  { value: "historia", label: "Historia" },
  { value: "arte", label: "Arte" },
];

const CLIMA_OPTIONS = [
  { value: "quente", label: "Quente" },
  { value: "ameno", label: "Ameno" },
  { value: "frio", label: "Frio" },
  { value: "muito_frio", label: "Muito Frio" },
];

const SENSIBILIDADE_OPTIONS = [
  { value: "cansaco", label: "Evitar longas caminhadas" },
  { value: "assedio", label: "Evitar vendedores insistentes" },
  { value: "risco", label: "Priorizar seguranca" },
  { value: "multidao", label: "Evitar multidoes" },
];

interface BudgetEvaluation {
  avaliacaoOrcamento: string;
  perfilRecomendado: string;
  dailyBudget: number;
  fits: boolean;
}

export default function Profile() {
  const { profile, updateProfile, isLoading } = useProfile();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    numAdultos: profile?.numAdultos || 1,
    numCriancas: profile?.numCriancas || 0,
    numHomens: profile?.numHomens || 0,
    numMulheres: profile?.numMulheres || 0,
    idadeMedia: profile?.idadeMedia || "adulto",
    duracaoDias: profile?.duracaoDias || 7,
    preferenciasClima: profile?.preferenciasClima || [],
    estilo: profile?.estilo || "medium",
    ritmo: profile?.ritmo || "normal",
    interesses: profile?.interesses || [],
    sensibilidades: profile?.sensibilidades || [],
    orcamentoDisponivel: profile?.orcamentoDisponivel || null,
    tipoViagem: profile?.tipoViagem || "medium",
  });

  const [budgetEval, setBudgetEval] = useState<BudgetEvaluation | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        numAdultos: profile.numAdultos,
        numCriancas: profile.numCriancas,
        numHomens: profile.numHomens,
        numMulheres: profile.numMulheres,
        idadeMedia: profile.idadeMedia,
        duracaoDias: profile.duracaoDias,
        preferenciasClima: profile.preferenciasClima,
        estilo: profile.estilo,
        ritmo: profile.ritmo,
        interesses: profile.interesses,
        sensibilidades: profile.sensibilidades,
        orcamentoDisponivel: profile.orcamentoDisponivel,
        tipoViagem: profile.tipoViagem,
      });
    }
  }, [profile]);

  const evaluateBudgetMutation = useMutation({
    mutationFn: async (data: { orcamento: number; duracao: number; numPessoas: number; estilo: string }) => {
      const res = await apiRequest("POST", "/api/budget/evaluate", data);
      return res.json();
    },
    onSuccess: (data) => {
      setBudgetEval(data);
    },
  });

  const handleEvaluateBudget = () => {
    if (formData.orcamentoDisponivel && formData.orcamentoDisponivel > 0) {
      evaluateBudgetMutation.mutate({
        orcamento: formData.orcamentoDisponivel,
        duracao: formData.duracaoDias,
        numPessoas: formData.numAdultos + formData.numCriancas,
        estilo: formData.estilo,
      });
    }
  };

  const toggleArray = (field: "interesses" | "sensibilidades" | "preferenciasClima", value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(i => i !== value)
        : [...prev[field], value],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        ...formData,
        avaliacaoOrcamento: budgetEval?.avaliacaoOrcamento,
        perfilRecomendado: budgetEval?.perfilRecomendado,
      });
      toast({
        title: "Perfil atualizado",
        description: "Suas preferencias foram salvas com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Nao foi possivel salvar o perfil.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-page-title">
            <User className="h-8 w-8 text-primary" />
            Meu Perfil
          </h1>
          <p className="text-muted-foreground">
            Configure suas preferencias para receber recomendacoes personalizadas.
          </p>
        </div>

        {profile && (
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline">{profile.estilo === "low" ? "Economico" : profile.estilo === "high" ? "Premium" : profile.estilo === "mixed" ? "Misto" : "Moderado"}</Badge>
            <Badge variant="outline">{profile.ritmo}</Badge>
            <Badge variant="secondary">{profile.numAdultos} adulto(s)</Badge>
            {profile.numCriancas > 0 && <Badge variant="secondary">{profile.numCriancas} crianca(s)</Badge>}
            <Badge variant="secondary">{profile.duracaoDias} dias</Badge>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              Grupo de Viagem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Adultos</Label>
                <div className="flex items-center gap-2">
                  <Button 
                    type="button" 
                    size="icon" 
                    variant="outline"
                    onClick={() => setFormData(p => ({ ...p, numAdultos: Math.max(1, p.numAdultos - 1) }))}
                  >
                    -
                  </Button>
                  <span className="w-8 text-center font-medium" data-testid="text-adultos">{formData.numAdultos}</span>
                  <Button 
                    type="button" 
                    size="icon" 
                    variant="outline"
                    onClick={() => setFormData(p => ({ ...p, numAdultos: p.numAdultos + 1 }))}
                  >
                    +
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Criancas</Label>
                <div className="flex items-center gap-2">
                  <Button 
                    type="button" 
                    size="icon" 
                    variant="outline"
                    onClick={() => setFormData(p => ({ ...p, numCriancas: Math.max(0, p.numCriancas - 1) }))}
                  >
                    -
                  </Button>
                  <span className="w-8 text-center font-medium" data-testid="text-criancas">{formData.numCriancas}</span>
                  <Button 
                    type="button" 
                    size="icon" 
                    variant="outline"
                    onClick={() => setFormData(p => ({ ...p, numCriancas: p.numCriancas + 1 }))}
                  >
                    +
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Faixa etaria predominante</Label>
              <RadioGroup value={formData.idadeMedia} onValueChange={(v) => setFormData(p => ({ ...p, idadeMedia: v }))} className="grid grid-cols-2 gap-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="crianca" id="crianca" />
                  <Label htmlFor="crianca" className="font-normal cursor-pointer text-sm">Criancas</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="jovem" id="jovem" />
                  <Label htmlFor="jovem" className="font-normal cursor-pointer text-sm">Jovens (18-30)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="adulto" id="adulto" />
                  <Label htmlFor="adulto" className="font-normal cursor-pointer text-sm">Adultos (30-60)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="senior" id="senior" />
                  <Label htmlFor="senior" className="font-normal cursor-pointer text-sm">Seniors (60+)</Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5" />
              Detalhes da Viagem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Duracao</Label>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={formData.duracaoDias}
                  onChange={(e) => setFormData(p => ({ ...p, duracaoDias: parseInt(e.target.value) || 1 }))}
                  className="w-24"
                  data-testid="input-duracao"
                />
                <span className="text-muted-foreground">dias</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground flex items-center gap-1">
                <Thermometer className="h-3 w-3" /> Clima preferido
              </Label>
              <div className="grid grid-cols-2 gap-2" data-testid="checkbox-clima">
                {CLIMA_OPTIONS.map((clima) => (
                  <div key={clima.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`clima-${clima.value}`}
                      checked={formData.preferenciasClima.includes(clima.value)}
                      onCheckedChange={() => toggleArray("preferenciasClima", clima.value)}
                    />
                    <Label htmlFor={`clima-${clima.value}`} className="font-normal cursor-pointer text-sm">
                      {clima.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="h-5 w-5" />
              Orcamento
            </CardTitle>
            <CardDescription>
              Informe seu orcamento total para avaliar a viabilidade
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground">R$</span>
              <Input
                type="number"
                min={0}
                placeholder="10000"
                value={formData.orcamentoDisponivel !== null ? formData.orcamentoDisponivel : ""}
                onChange={(e) => {
                  const val = e.target.value;
                  const parsed = parseFloat(val);
                  setFormData(p => ({ ...p, orcamentoDisponivel: val === "" ? null : (isNaN(parsed) ? null : parsed) }));
                }}
                className="w-32"
                data-testid="input-orcamento"
              />
              <Button 
                variant="outline" 
                onClick={handleEvaluateBudget}
                disabled={formData.orcamentoDisponivel === null || formData.orcamentoDisponivel <= 0 || evaluateBudgetMutation.isPending}
                data-testid="button-evaluate-budget"
              >
                {evaluateBudgetMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                ) : (
                  <Calculator className="h-4 w-4 mr-1" />
                )}
                Avaliar
              </Button>
            </div>

            {budgetEval && (
              <div className={`rounded-md p-4 space-y-2 ${budgetEval.fits ? "bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800" : "bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800"}`} data-testid="budget-evaluation-result">
                <div className="flex items-center gap-2">
                  {budgetEval.fits ? (
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  )}
                  <span className="font-medium">{budgetEval.avaliacaoOrcamento}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Orcamento diario por pessoa: R$ {budgetEval.dailyBudget.toFixed(2)}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Perfil recomendado: </span>
                  <Badge variant="secondary" data-testid="text-perfil-recomendado">
                    {budgetEval.perfilRecomendado === "low" ? "Economico" : budgetEval.perfilRecomendado === "high" ? "Premium" : "Moderado"}
                  </Badge>
                </p>
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-sm text-muted-foreground">Estilo de Viagem</Label>
              <RadioGroup 
                value={formData.estilo} 
                onValueChange={(v) => setFormData(prev => ({ ...prev, estilo: v, tipoViagem: v }))}
                data-testid="radio-estilo"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="font-normal cursor-pointer text-sm">
                    Economico - Hostels, comida de rua
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" />
                  <Label htmlFor="medium" className="font-normal cursor-pointer text-sm">
                    Moderado - Hoteis 3*, restaurantes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="high" />
                  <Label htmlFor="high" className="font-normal cursor-pointer text-sm">
                    Premium - Hoteis 5*, experiencias exclusivas
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="mixed" id="mixed" />
                  <Label htmlFor="mixed" className="font-normal cursor-pointer text-sm">
                    Misto - Combinar economias com momentos especiais
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="h-5 w-5" />
              Ritmo de Viagem
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup 
              value={formData.ritmo} 
              onValueChange={(v) => setFormData(prev => ({ ...prev, ritmo: v }))}
              data-testid="radio-ritmo"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="leve" id="leve" />
                <Label htmlFor="leve" className="font-normal cursor-pointer text-sm">
                  Leve - Poucas atividades, mais descanso
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="normal" id="normal" />
                <Label htmlFor="normal" className="font-normal cursor-pointer text-sm">
                  Normal - Equilibrio
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="intenso" id="intenso" />
                <Label htmlFor="intenso" className="font-normal cursor-pointer text-sm">
                  Intenso - Aproveitar ao maximo
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="h-5 w-5" />
              Interesses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3" data-testid="checkbox-interesses">
              {INTERESSE_OPTIONS.map(({ value, label }) => (
                <div key={value} className="flex items-center space-x-2">
                  <Checkbox
                    id={value}
                    checked={formData.interesses.includes(value)}
                    onCheckedChange={() => toggleArray("interesses", value)}
                  />
                  <Label htmlFor={value} className="font-normal cursor-pointer text-sm">
                    {label}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="h-5 w-5" />
              Sensibilidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3" data-testid="checkbox-sensibilidades">
              {SENSIBILIDADE_OPTIONS.map(({ value, label }) => (
                <div key={value} className="flex items-center space-x-2">
                  <Checkbox
                    id={value}
                    checked={formData.sensibilidades.includes(value)}
                    onCheckedChange={() => toggleArray("sensibilidades", value)}
                  />
                  <Label htmlFor={value} className="font-normal cursor-pointer text-sm">
                    {label}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={saving} className="w-full" data-testid="button-save-profile">
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Salvar Preferencias
        </Button>
      </div>
    </div>
  );
}
