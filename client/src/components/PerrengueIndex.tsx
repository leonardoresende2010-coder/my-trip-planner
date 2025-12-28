import { AlertTriangle, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PerrengueIndexProps {
  vendedores: number;
  seguranca: number;
}

function getColorClass(value: number, inverted: boolean = false) {
  const effectiveValue = inverted ? 11 - value : value;
  if (effectiveValue <= 3) return "bg-green-500";
  if (effectiveValue <= 5) return "bg-yellow-500";
  if (effectiveValue <= 7) return "bg-orange-500";
  return "bg-red-500";
}

function getLabel(value: number, type: "vendedores" | "seguranca") {
  if (type === "vendedores") {
    if (value <= 2) return "Tranquilo";
    if (value <= 4) return "Moderado";
    if (value <= 6) return "Frequente";
    if (value <= 8) return "Intenso";
    return "Extremo";
  } else {
    if (value >= 8) return "Muito Seguro";
    if (value >= 6) return "Seguro";
    if (value >= 4) return "Atenção";
    if (value >= 2) return "Cuidado";
    return "Alto Risco";
  }
}

export function PerrengueIndex({ vendedores, seguranca }: PerrengueIndexProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Índice de Perrengue
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Assédio de Vendedores
            </span>
            <span className="text-sm text-muted-foreground" data-testid="text-vendedores-label">
              {getLabel(vendedores, "vendedores")}
            </span>
          </div>
          <div className="relative">
            <Progress value={vendedores * 10} className="h-3" />
            <div
              className={`absolute top-0 left-0 h-3 rounded-full transition-all ${getColorClass(vendedores)}`}
              style={{ width: `${vendedores * 10}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1</span>
            <span data-testid="text-vendedores-value">{vendedores.toFixed(1)}</span>
            <span>10</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Segurança
            </span>
            <span className="text-sm text-muted-foreground" data-testid="text-seguranca-label">
              {getLabel(seguranca, "seguranca")}
            </span>
          </div>
          <div className="relative">
            <Progress value={seguranca * 10} className="h-3" />
            <div
              className={`absolute top-0 left-0 h-3 rounded-full transition-all ${getColorClass(seguranca, true)}`}
              style={{ width: `${seguranca * 10}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1</span>
            <span data-testid="text-seguranca-value">{seguranca.toFixed(1)}</span>
            <span>10</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
