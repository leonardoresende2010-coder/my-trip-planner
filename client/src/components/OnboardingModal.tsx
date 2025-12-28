import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/contexts/ProfileContext";
import { Progress } from "@/components/ui/progress";
import { queryClient } from "@/lib/queryClient";
import { 
  Compass, 
  DollarSign, 
  Zap, 
  Heart, 
  Users, 
  Calendar, 
  Thermometer,
  ChevronLeft,
  ChevronRight,
  Check,
  Baby,
  User,
  UserCircle
} from "lucide-react";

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
  { value: "quente", label: "Quente (25C+)" },
  { value: "ameno", label: "Ameno (15-25C)" },
  { value: "frio", label: "Frio (5-15C)" },
  { value: "muito_frio", label: "Muito Frio (<5C)" },
];

const SENSIBILIDADE_OPTIONS = [
  { value: "cansaco", label: "Evitar longas caminhadas", description: "Preferir passeios mais curtos" },
  { value: "assedio", label: "Evitar vendedores insistentes", description: "Lugares mais tranquilos" },
  { value: "risco", label: "Priorizar seguranca", description: "Areas mais seguras" },
  { value: "multidao", label: "Evitar multidoes", description: "Horarios e locais alternativos" },
];

const TOTAL_STEPS = 4;

export function OnboardingModal() {
  const { showOnboarding, setShowOnboarding, createProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [numAdultos, setNumAdultos] = useState(1);
  const [numCriancas, setNumCriancas] = useState(0);
  const [numHomens, setNumHomens] = useState(0);
  const [numMulheres, setNumMulheres] = useState(0);
  const [idadeMedia, setIdadeMedia] = useState("adulto");

  const [duracaoDias, setDuracaoDias] = useState(7);
  const [preferenciasClima, setPreferenciasClima] = useState<string[]>([]);
  const [estilo, setEstilo] = useState("medium");
  const [ritmo, setRitmo] = useState("normal");

  const [interesses, setInteresses] = useState<string[]>([]);
  const [sensibilidades, setSensibilidades] = useState<string[]>([]);

  const toggleArray = (arr: string[], value: string, setter: (arr: string[]) => void) => {
    setter(arr.includes(value) ? arr.filter(i => i !== value) : [...arr, value]);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const perfilCompleto = calculateCompletion();
      await createProfile({
        numAdultos,
        numCriancas,
        numHomens,
        numMulheres,
        idadeMedia,
        duracaoDias,
        preferenciasClima,
        estilo,
        ritmo,
        interesses,
        sensibilidades,
        perfilCompleto,
        tipoViagem: estilo,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/destinations/suggestions"] });
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateCompletion = () => {
    let score = 0;
    if (numAdultos > 0) score += 15;
    if (idadeMedia) score += 10;
    if (duracaoDias > 0) score += 15;
    if (preferenciasClima.length > 0) score += 15;
    if (estilo) score += 10;
    if (ritmo) score += 10;
    if (interesses.length > 0) score += 15;
    if (sensibilidades.length > 0) score += 10;
    return Math.min(100, score);
  };

  const canProceed = () => {
    switch (step) {
      case 1: return numAdultos > 0;
      case 2: return duracaoDias > 0;
      case 3: return interesses.length > 0;
      case 4: return true;
      default: return true;
    }
  };

  const progressValue = (step / TOTAL_STEPS) * 100;

  return (
    <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto" data-testid="modal-onboarding">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-primary" />
            Configure seu Perfil de Viajante
          </DialogTitle>
          <DialogDescription>
            Etapa {step} de {TOTAL_STEPS} - Personalize suas recomendacoes
          </DialogDescription>
          <Progress value={progressValue} className="mt-2" />
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-5 py-2">
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <Users className="h-4 w-4" />
                Quem vai viajar?
              </Label>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adultos" className="text-sm text-muted-foreground">Adultos</Label>
                  <div className="flex items-center gap-2">
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumAdultos(Math.max(1, numAdultos - 1))}
                      data-testid="button-adultos-minus"
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-medium" data-testid="text-adultos">{numAdultos}</span>
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumAdultos(numAdultos + 1)}
                      data-testid="button-adultos-plus"
                    >
                      +
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="criancas" className="text-sm text-muted-foreground flex items-center gap-1">
                    <Baby className="h-3 w-3" /> Criancas
                  </Label>
                  <div className="flex items-center gap-2">
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumCriancas(Math.max(0, numCriancas - 1))}
                      data-testid="button-criancas-minus"
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-medium" data-testid="text-criancas">{numCriancas}</span>
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumCriancas(numCriancas + 1)}
                      data-testid="button-criancas-plus"
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3" /> Homens
                  </Label>
                  <div className="flex items-center gap-2">
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumHomens(Math.max(0, numHomens - 1))}
                      data-testid="button-homens-minus"
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-medium" data-testid="text-homens">{numHomens}</span>
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumHomens(numHomens + 1)}
                      data-testid="button-homens-plus"
                    >
                      +
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground flex items-center gap-1">
                    <UserCircle className="h-3 w-3" /> Mulheres
                  </Label>
                  <div className="flex items-center gap-2">
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumMulheres(Math.max(0, numMulheres - 1))}
                      data-testid="button-mulheres-minus"
                    >
                      -
                    </Button>
                    <span className="w-8 text-center font-medium" data-testid="text-mulheres">{numMulheres}</span>
                    <Button 
                      type="button" 
                      size="icon" 
                      variant="outline"
                      onClick={() => setNumMulheres(numMulheres + 1)}
                      data-testid="button-mulheres-plus"
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm text-muted-foreground">Faixa etaria predominante</Label>
              <RadioGroup value={idadeMedia} onValueChange={setIdadeMedia} className="grid grid-cols-2 gap-2" data-testid="radio-idade">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="crianca" id="crianca" />
                  <Label htmlFor="crianca" className="font-normal cursor-pointer">Criancas</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="jovem" id="jovem" />
                  <Label htmlFor="jovem" className="font-normal cursor-pointer">Jovens (18-30)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="adulto" id="adulto" />
                  <Label htmlFor="adulto" className="font-normal cursor-pointer">Adultos (30-60)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="senior" id="senior" />
                  <Label htmlFor="senior" className="font-normal cursor-pointer">Seniors (60+)</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 py-2">
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <Calendar className="h-4 w-4" />
                Duracao da viagem
              </Label>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={duracaoDias}
                  onChange={(e) => setDuracaoDias(parseInt(e.target.value) || 1)}
                  className="w-24"
                  data-testid="input-duracao"
                />
                <span className="text-muted-foreground">dias</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <Thermometer className="h-4 w-4" />
                Preferencias de clima (selecione quantas quiser)
              </Label>
              <div className="grid grid-cols-2 gap-2" data-testid="checkbox-clima">
                {CLIMA_OPTIONS.map((clima) => (
                  <div key={clima.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={clima.value}
                      checked={preferenciasClima.includes(clima.value)}
                      onCheckedChange={() => toggleArray(preferenciasClima, clima.value, setPreferenciasClima)}
                    />
                    <Label htmlFor={clima.value} className="font-normal cursor-pointer text-sm">
                      {clima.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <DollarSign className="h-4 w-4" />
                Estilo de Viagem
              </Label>
              <RadioGroup value={estilo} onValueChange={setEstilo} data-testid="radio-estilo">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="font-normal cursor-pointer text-sm">
                    Economico - Hostels, comida de rua, transporte publico
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" />
                  <Label htmlFor="medium" className="font-normal cursor-pointer text-sm">
                    Moderado - Hoteis 3*, restaurantes, experiencias balanceadas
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

            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <Zap className="h-4 w-4" />
                Ritmo de Viagem
              </Label>
              <RadioGroup value={ritmo} onValueChange={setRitmo} data-testid="radio-ritmo">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="leve" id="leve" />
                  <Label htmlFor="leve" className="font-normal cursor-pointer text-sm">
                    Leve - Poucas atividades, mais descanso
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="normal" id="normal" />
                  <Label htmlFor="normal" className="font-normal cursor-pointer text-sm">
                    Normal - Equilibrio entre atividades e descanso
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intenso" id="intenso" />
                  <Label htmlFor="intenso" className="font-normal cursor-pointer text-sm">
                    Intenso - Aproveitar ao maximo cada momento
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 py-2">
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-base font-medium">
                <Heart className="h-4 w-4" />
                O que voce mais gosta? (selecione quantas quiser)
              </Label>
              <div className="grid grid-cols-2 gap-2" data-testid="checkbox-interesses">
                {INTERESSE_OPTIONS.map((interesse) => (
                  <div key={interesse.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={interesse.value}
                      checked={interesses.includes(interesse.value)}
                      onCheckedChange={() => toggleArray(interesses, interesse.value, setInteresses)}
                    />
                    <Label htmlFor={interesse.value} className="font-normal cursor-pointer text-sm">
                      {interesse.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5 py-2">
            <div className="space-y-3">
              <Label className="text-base font-medium">
                O que mais te incomoda em viagens?
              </Label>
              <div className="space-y-3" data-testid="checkbox-sensibilidades">
                {SENSIBILIDADE_OPTIONS.map((sens) => (
                  <div key={sens.value} className="flex items-start space-x-2">
                    <Checkbox
                      id={sens.value}
                      checked={sensibilidades.includes(sens.value)}
                      onCheckedChange={() => toggleArray(sensibilidades, sens.value, setSensibilidades)}
                      className="mt-0.5"
                    />
                    <div>
                      <Label htmlFor={sens.value} className="font-normal cursor-pointer text-sm">
                        {sens.label}
                      </Label>
                      <p className="text-xs text-muted-foreground">{sens.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md bg-muted p-3 space-y-2">
              <p className="text-sm font-medium">Resumo do seu perfil:</p>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Grupo: {numAdultos} adulto(s){numCriancas > 0 ? `, ${numCriancas} crianca(s)` : ""}</p>
                <p>Duracao: {duracaoDias} dias</p>
                <p>Estilo: {estilo === "low" ? "Economico" : estilo === "medium" ? "Moderado" : estilo === "high" ? "Premium" : "Misto"}</p>
                <p>Ritmo: {ritmo === "leve" ? "Leve" : ritmo === "normal" ? "Normal" : "Intenso"}</p>
                {interesses.length > 0 && (
                  <p>Interesses: {interesses.map(i => INTERESSE_OPTIONS.find(o => o.value === i)?.label).join(", ")}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-2 justify-between sm:justify-between">
          <Button 
            variant="outline" 
            onClick={() => setStep(s => s - 1)} 
            disabled={step === 1}
            data-testid="button-back"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Voltar
          </Button>
          
          {step < TOTAL_STEPS ? (
            <Button 
              onClick={() => setStep(s => s + 1)} 
              disabled={!canProceed()}
              data-testid="button-next"
            >
              Proximo
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting}
              data-testid="button-save-profile"
            >
              {isSubmitting ? "Salvando..." : (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Comecar a explorar
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
