import { Cloud, Heart, Sun, CloudRain, Snowflake, Thermometer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ClimateCardProps {
  clima: string;
  receptividade: string;
}

function getClimaIcon(clima: string) {
  const lower = clima.toLowerCase();
  if (lower.includes("tropical") || lower.includes("quente")) {
    return <Sun className="h-8 w-8 text-yellow-500" />;
  }
  if (lower.includes("chuv") || lower.includes("úmido")) {
    return <CloudRain className="h-8 w-8 text-blue-500" />;
  }
  if (lower.includes("frio") || lower.includes("neve")) {
    return <Snowflake className="h-8 w-8 text-cyan-400" />;
  }
  if (lower.includes("temperado") || lower.includes("ameno")) {
    return <Thermometer className="h-8 w-8 text-green-500" />;
  }
  return <Cloud className="h-8 w-8 text-gray-500" />;
}

function getReceptividadeBadge(receptividade: string) {
  const lower = receptividade.toLowerCase();
  if (lower.includes("muito") && lower.includes("acolhedor")) {
    return <Badge variant="default" className="bg-green-600">Muito Acolhedor</Badge>;
  }
  if (lower.includes("acolhedor") || lower.includes("amigável")) {
    return <Badge variant="default" className="bg-green-500">Acolhedor</Badge>;
  }
  if (lower.includes("neutro") || lower.includes("reservado")) {
    return <Badge variant="secondary">Neutro</Badge>;
  }
  if (lower.includes("frio") || lower.includes("distante")) {
    return <Badge variant="outline">Reservado</Badge>;
  }
  return <Badge variant="secondary">{receptividade}</Badge>;
}

export function ClimateCard({ clima, receptividade }: ClimateCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Cloud className="h-5 w-5 text-blue-500" />
          Clima e Receptividade
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50">
            {getClimaIcon(clima)}
            <span className="text-sm font-medium" data-testid="text-clima">
              {clima}
            </span>
            <span className="text-xs text-muted-foreground">Clima Típico</span>
          </div>

          <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50">
            <Heart className="h-8 w-8 text-pink-500" />
            <div data-testid="text-receptividade">
              {getReceptividadeBadge(receptividade)}
            </div>
            <span className="text-xs text-muted-foreground">Receptividade</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
