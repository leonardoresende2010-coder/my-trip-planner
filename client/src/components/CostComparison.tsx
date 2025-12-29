import { DollarSign, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CostComparisonProps {
  custoLow: number;
  custoMedium: number;
  custoHigh: number;
}

const BASELINE_BRAZIL = {
  low: 150,
  medium: 300,
  high: 600,
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function getComparisonInfo(value: number, baseline: number) {
  const ratio = value / baseline;
  const percentage = Math.round((ratio - 1) * 100);
  
  if (ratio < 0.9) {
    return {
      icon: <TrendingDown className="h-4 w-4" />,
      label: `${Math.abs(percentage)}% mais barato`,
      variant: "default" as const,
      className: "bg-green-600",
    };
  }
  if (ratio > 1.1) {
    return {
      icon: <TrendingUp className="h-4 w-4" />,
      label: `${percentage}% mais caro`,
      variant: "destructive" as const,
      className: "",
    };
  }
  return {
    icon: <Minus className="h-4 w-4" />,
    label: "Similar ao Brasil",
    variant: "secondary" as const,
    className: "",
  };
}

export function CostComparison({ custoLow, custoMedium, custoHigh }: CostComparisonProps) {
  const costs = [
    { label: "Low Cost", value: custoLow, baseline: BASELINE_BRAZIL.low, description: "Hostels, comida de rua" },
    { label: "Medium", value: custoMedium, baseline: BASELINE_BRAZIL.medium, description: "Hotel 3*, restaurantes" },
    { label: "High End", value: custoHigh, baseline: BASELINE_BRAZIL.high, description: "Hotel 5*, experiências premium" },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <DollarSign className="h-5 w-5 text-green-500" />
          Custo de Viagem (por dia)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-xs text-muted-foreground mb-2">
            Comparado ao baseline Brasil (São Paulo)
          </div>
          
          {costs.map((cost, index) => {
            const comparison = getComparisonInfo(cost.value, cost.baseline);
            return (
              <div
                key={cost.label}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                data-testid={`card-cost-${cost.label.toLowerCase().replace(/\s/g, "-")}`}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{cost.label}</span>
                  <span className="text-xs text-muted-foreground">{cost.description}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-lg font-semibold" data-testid={`text-cost-value-${index}`}>
                    {formatCurrency(cost.value)}
                  </span>
                  <Badge variant={comparison.variant} className={comparison.className}>
                    <span className="flex items-center gap-1">
                      {comparison.icon}
                      {comparison.label}
                    </span>
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
