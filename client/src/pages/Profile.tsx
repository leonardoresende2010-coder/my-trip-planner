import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useProfile } from "@/contexts/ProfileContext";
import { User, DollarSign, Zap, Heart, Shield, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { profile, updateProfile, isLoading } = useProfile();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    estilo: profile?.estilo || "medium",
    ritmo: profile?.ritmo || "normal",
    interesses: profile?.interesses || [],
    sensibilidades: profile?.sensibilidades || [],
  });

  const toggleInteresse = (value: string) => {
    setFormData(prev => ({
      ...prev,
      interesses: prev.interesses.includes(value)
        ? prev.interesses.filter(i => i !== value)
        : [...prev.interesses, value],
    }));
  };

  const toggleSensibilidade = (value: string) => {
    setFormData(prev => ({
      ...prev,
      sensibilidades: prev.sensibilidades.includes(value)
        ? prev.sensibilidades.filter(s => s !== value)
        : [...prev.sensibilidades, value],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(formData);
      toast({
        title: "Perfil atualizado",
        description: "Suas preferências foram salvas com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível salvar o perfil.",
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
            Configure suas preferências para receber recomendações personalizadas.
          </p>
        </div>

        {profile && (
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline">{profile.estilo === "low" ? "Econômico" : profile.estilo === "high" ? "Premium" : "Moderado"}</Badge>
            <Badge variant="outline">{profile.ritmo}</Badge>
            {profile.interesses.map(i => (
              <Badge key={i} variant="secondary">{i}</Badge>
            ))}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="h-5 w-5" />
              Estilo de Viagem
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup 
              value={formData.estilo} 
              onValueChange={(v) => setFormData(prev => ({ ...prev, estilo: v }))}
              data-testid="radio-estilo"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="low" id="low" />
                <Label htmlFor="low" className="font-normal cursor-pointer">
                  Econômico - Hostels, comida de rua
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="medium" />
                <Label htmlFor="medium" className="font-normal cursor-pointer">
                  Moderado - Hotéis 3*, restaurantes
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="high" />
                <Label htmlFor="high" className="font-normal cursor-pointer">
                  Premium - Hotéis 5*, experiências exclusivas
                </Label>
              </div>
            </RadioGroup>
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
                <Label htmlFor="leve" className="font-normal cursor-pointer">
                  Leve - Poucas atividades, mais descanso
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="normal" id="normal" />
                <Label htmlFor="normal" className="font-normal cursor-pointer">
                  Normal - Equilíbrio
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="intenso" id="intenso" />
                <Label htmlFor="intenso" className="font-normal cursor-pointer">
                  Intenso - Aproveitar ao máximo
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
            <div className="grid grid-cols-2 gap-4" data-testid="checkbox-interesses">
              {[
                { id: "cultura", label: "Cultura" },
                { id: "comida", label: "Gastronomia" },
                { id: "natureza", label: "Natureza" },
                { id: "urbano", label: "Urbano" },
              ].map(({ id, label }) => (
                <div key={id} className="flex items-center space-x-2">
                  <Checkbox
                    id={id}
                    checked={formData.interesses.includes(id)}
                    onCheckedChange={() => toggleInteresse(id)}
                  />
                  <Label htmlFor={id} className="font-normal cursor-pointer">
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
              {[
                { id: "cansaço", label: "Cansaço - Evitar longas caminhadas" },
                { id: "assédio", label: "Assédio - Evitar vendedores insistentes" },
                { id: "risco", label: "Risco - Priorizar segurança" },
              ].map(({ id, label }) => (
                <div key={id} className="flex items-center space-x-2">
                  <Checkbox
                    id={id}
                    checked={formData.sensibilidades.includes(id)}
                    onCheckedChange={() => toggleSensibilidade(id)}
                  />
                  <Label htmlFor={id} className="font-normal cursor-pointer">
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
          Salvar Preferências
        </Button>
      </div>
    </div>
  );
}
