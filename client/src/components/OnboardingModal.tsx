import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useProfile } from "@/contexts/ProfileContext";
import { Compass, DollarSign, Zap, Heart } from "lucide-react";

export function OnboardingModal() {
  const { showOnboarding, setShowOnboarding, createProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [estilo, setEstilo] = useState("medium");
  const [ritmo, setRitmo] = useState("normal");
  const [interesses, setInteresses] = useState<string[]>([]);
  const [sensibilidades, setSensibilidades] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleInteresse = (value: string) => {
    setInteresses(prev => 
      prev.includes(value) 
        ? prev.filter(i => i !== value) 
        : [...prev, value]
    );
  };

  const toggleSensibilidade = (value: string) => {
    setSensibilidades(prev => 
      prev.includes(value) 
        ? prev.filter(s => s !== value) 
        : [...prev, value]
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await createProfile({ estilo, ritmo, interesses, sensibilidades });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
      <DialogContent className="sm:max-w-md" data-testid="modal-onboarding">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-primary" />
            Configure seu Perfil de Viajante
          </DialogTitle>
          <DialogDescription>
            Personalize suas recomendações respondendo algumas perguntas rápidas.
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Estilo de Viagem (Orçamento)
              </Label>
              <RadioGroup value={estilo} onValueChange={setEstilo} data-testid="radio-estilo">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="font-normal cursor-pointer">
                    Econômico - Hostels, comida de rua, transporte público
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" />
                  <Label htmlFor="medium" className="font-normal cursor-pointer">
                    Moderado - Hotéis 3*, restaurantes, experiências balanceadas
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="high" />
                  <Label htmlFor="high" className="font-normal cursor-pointer">
                    Premium - Hotéis 5*, experiências exclusivas
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Ritmo de Viagem
              </Label>
              <RadioGroup value={ritmo} onValueChange={setRitmo} data-testid="radio-ritmo">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="leve" id="leve" />
                  <Label htmlFor="leve" className="font-normal cursor-pointer">
                    Leve - Poucas atividades por dia, mais descanso
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="normal" id="normal" />
                  <Label htmlFor="normal" className="font-normal cursor-pointer">
                    Normal - Equilíbrio entre atividades e descanso
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intenso" id="intenso" />
                  <Label htmlFor="intenso" className="font-normal cursor-pointer">
                    Intenso - Aproveitar ao máximo cada momento
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Interesses (selecione quantos quiser)
              </Label>
              <div className="grid grid-cols-2 gap-3" data-testid="checkbox-interesses">
                {["cultura", "comida", "natureza", "urbano"].map((interesse) => (
                  <div key={interesse} className="flex items-center space-x-2">
                    <Checkbox
                      id={interesse}
                      checked={interesses.includes(interesse)}
                      onCheckedChange={() => toggleInteresse(interesse)}
                    />
                    <Label htmlFor={interesse} className="font-normal cursor-pointer capitalize">
                      {interesse === "comida" ? "Gastronomia" : interesse}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Sensibilidades (o que te incomoda mais)</Label>
              <div className="grid grid-cols-1 gap-3" data-testid="checkbox-sensibilidades">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="cansaco"
                    checked={sensibilidades.includes("cansaço")}
                    onCheckedChange={() => toggleSensibilidade("cansaço")}
                  />
                  <Label htmlFor="cansaco" className="font-normal cursor-pointer">
                    Cansaço - Evitar longas caminhadas
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="assedio"
                    checked={sensibilidades.includes("assédio")}
                    onCheckedChange={() => toggleSensibilidade("assédio")}
                  />
                  <Label htmlFor="assedio" className="font-normal cursor-pointer">
                    Assédio - Evitar vendedores insistentes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="risco"
                    checked={sensibilidades.includes("risco")}
                    onCheckedChange={() => toggleSensibilidade("risco")}
                  />
                  <Label htmlFor="risco" className="font-normal cursor-pointer">
                    Risco - Priorizar segurança acima de tudo
                  </Label>
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-2">
          {step === 2 && (
            <Button variant="outline" onClick={() => setStep(1)} data-testid="button-back">
              Voltar
            </Button>
          )}
          {step === 1 ? (
            <Button onClick={() => setStep(2)} data-testid="button-next">
              Próximo
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting} data-testid="button-save-profile">
              {isSubmitting ? "Salvando..." : "Começar a explorar"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
