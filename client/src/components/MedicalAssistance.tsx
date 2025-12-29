import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Hospital, AlertTriangle } from "lucide-react";

interface MedicalAssistanceProps {
  score: number;
}

export function MedicalAssistance({ score }: MedicalAssistanceProps) {
  const getScoreInfo = (score: number) => {
    if (score >= 8) {
      return {
        label: "Excelente",
        description: "Hospitais modernos, farmacias 24h, ambulancias rapidas",
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-500/10",
        icon: Hospital,
      };
    }
    if (score >= 5) {
      return {
        label: "Moderada",
        description: "Boa infraestrutura medica nas areas urbanas",
        color: "text-yellow-600 dark:text-yellow-400",
        bgColor: "bg-yellow-500/10",
        icon: Heart,
      };
    }
    return {
      label: "Limitada",
      description: "Infraestrutura medica basica, considere seguro viagem",
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-500/10",
      icon: AlertTriangle,
    };
  };

  const info = getScoreInfo(score);
  const Icon = info.icon;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Hospital className="h-5 w-5 text-red-500" />
          Assistencia Medica
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${info.bgColor}`}>
              <Icon className={`h-5 w-5 ${info.color}`} />
            </div>
            <div>
              <p className={`font-medium ${info.color}`}>{info.label}</p>
              <p className="text-sm text-muted-foreground">{info.description}</p>
            </div>
          </div>
          <Badge variant="outline" className={info.color} data-testid="badge-medical-score">
            {score}/10
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
