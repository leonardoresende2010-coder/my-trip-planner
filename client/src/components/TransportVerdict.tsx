import { Car, Bus, Smartphone, Check, X, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TransportVerdictProps {
  recomendado: string;
  descricao?: string | null;
}

function getTransportIcon(transport: string) {
  const lower = transport.toLowerCase();
  if (lower.includes("uber") || lower.includes("táxi") || lower.includes("taxi") || lower.includes("app")) {
    return <Smartphone className="h-6 w-6" />;
  }
  if (lower.includes("carro") || lower.includes("aluguel") || lower.includes("rent")) {
    return <Car className="h-6 w-6" />;
  }
  return <Bus className="h-6 w-6" />;
}

function getTransportOptions(recomendado: string) {
  const lower = recomendado.toLowerCase();
  return [
    {
      name: "Transporte Público",
      icon: <Bus className="h-5 w-5" />,
      recommended: lower.includes("público") || lower.includes("metro") || lower.includes("ônibus"),
    },
    {
      name: "Uber/Táxi",
      icon: <Smartphone className="h-5 w-5" />,
      recommended: lower.includes("uber") || lower.includes("táxi") || lower.includes("taxi") || lower.includes("app"),
    },
    {
      name: "Aluguel de Carro",
      icon: <Car className="h-5 w-5" />,
      recommended: lower.includes("carro") || lower.includes("aluguel") || lower.includes("rent"),
    },
  ];
}

export function TransportVerdict({ recomendado, descricao }: TransportVerdictProps) {
  const options = getTransportOptions(recomendado);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Car className="h-5 w-5 text-purple-500" />
          Veredito de Transporte
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              {getTransportIcon(recomendado)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold" data-testid="text-transport-recomendado">
                  {recomendado}
                </span>
                <Badge variant="default" className="bg-green-600">Recomendado</Badge>
              </div>
              {descricao && (
                <p className="text-sm text-muted-foreground mt-1" data-testid="text-transport-descricao">
                  {descricao}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {options.map((option) => (
              <div
                key={option.name}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg ${
                  option.recommended
                    ? "bg-green-500/10 border border-green-500/20"
                    : "bg-muted/50"
                }`}
              >
                <div className={option.recommended ? "text-green-600" : "text-muted-foreground"}>
                  {option.icon}
                </div>
                <span className="text-xs text-center font-medium">{option.name}</span>
                {option.recommended ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
