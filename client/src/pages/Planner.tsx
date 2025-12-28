import { useState, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Brain, Send, Loader2, Sparkles, MapPin, Coffee, Music, Book, Navigation } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmptyState } from "@/components/EmptyState";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "@/contexts/LocationContext";
import type { AiQuery } from "@shared/schema";

interface Suggestion {
  title: string;
  description: string;
  type: string;
  lat?: number;
  lng?: number;
}

export default function Planner() {
  const [context, setContext] = useState("");
  const [currentSuggestions, setCurrentSuggestions] = useState<Suggestion[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { lat, lng, hasLocation } = useLocation();

  const handleDirections = (suggestion: Suggestion) => {
    if (suggestion.lat && suggestion.lng) {
      const origin = hasLocation ? `${lat},${lng}` : "";
      const destination = `${suggestion.lat},${suggestion.lng}`;
      const url = origin
        ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`
        : `https://www.google.com/maps/search/?api=1&query=${destination}`;
      window.open(url, "_blank");
    } else {
      const query = encodeURIComponent(suggestion.title);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank");
    }
  };

  const { data: history } = useQuery<AiQuery[]>({
    queryKey: ["/api/ai-queries"],
  });

  const plannerMutation = useMutation({
    mutationFn: async (userContext: string) => {
      const result = await apiRequest("POST", "/api/planner", { context: userContext });
      return result.json();
    },
    onSuccess: (data) => {
      setCurrentSuggestions(data.suggestions || []);
      queryClient.invalidateQueries({ queryKey: ["/api/ai-queries"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (context.trim()) {
      plannerMutation.mutate(context.trim());
    }
  };

  const examplePrompts = [
    { text: "Estou em Paris, choveu e estou cansado", icon: Coffee },
    { text: "Procuro experiências autênticas em Lisboa longe dos turistas", icon: MapPin },
    { text: "Quero encontrar música ao vivo local em Buenos Aires", icon: Music },
    { text: "Busco uma livraria aconchegante para passar a tarde em Barcelona", icon: Book },
  ];

  const getSuggestionIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "relaxamento":
        return <Coffee className="h-5 w-5" />;
      case "cultura":
        return <Book className="h-5 w-5" />;
      case "música":
        return <Music className="h-5 w-5" />;
      default:
        return <Sparkles className="h-5 w-5" />;
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-planner-title">
            <Brain className="h-8 w-8 text-primary" />
            Planejador IA
          </h1>
          <p className="text-muted-foreground">
            Descreva sua situação e receba sugestões personalizadas de atividades "lado B" - experiências autênticas longe do turismo de massa.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                ref={textareaRef}
                placeholder="Ex: Estou em Paris, choveu e estou cansado. O que posso fazer de relaxante e autêntico por aqui?"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="min-h-[120px] text-base resize-none"
                data-testid="input-planner-context"
              />
              <div className="flex justify-between items-center gap-4 flex-wrap">
                <div className="flex flex-wrap gap-2">
                  {examplePrompts.map((prompt, index) => (
                    <Button
                      key={index}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setContext(prompt.text)}
                      disabled={plannerMutation.isPending}
                      data-testid={`button-example-${index}`}
                    >
                      <prompt.icon className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">{prompt.text.slice(0, 30)}...</span>
                      <span className="sm:hidden">{prompt.text.slice(0, 15)}...</span>
                    </Button>
                  ))}
                </div>
                <Button
                  type="submit"
                  disabled={plannerMutation.isPending || !context.trim()}
                  data-testid="button-submit-planner"
                >
                  {plannerMutation.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  ) : (
                    <Send className="h-5 w-5 mr-2" />
                  )}
                  Pedir Sugestões
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {plannerMutation.isPending && (
          <Card>
            <CardContent className="p-8">
              <div className="flex flex-col items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Consultando IA para sugestões personalizadas...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {currentSuggestions.length > 0 && !plannerMutation.isPending && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-yellow-500" />
                Sugestões para você
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {currentSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg bg-muted/50"
                    data-testid={`card-suggestion-${index}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                        {getSuggestionIcon(suggestion.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-semibold">{suggestion.title}</h3>
                          <Badge variant="secondary">{suggestion.type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDirections(suggestion)}
                          data-testid={`button-directions-${index}`}
                        >
                          <Navigation className="h-4 w-4 mr-1" />
                          Como Chegar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {!currentSuggestions.length && !plannerMutation.isPending && (
          <EmptyState
            icon={Brain}
            title="Seu assistente de viagem"
            description="Descreva onde você está, como está se sentindo e o que procura. A IA irá sugerir 3 atividades relaxantes e autênticas próximas a você."
          />
        )}

        {history && history.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Histórico de Consultas</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px]">
                <div className="space-y-3">
                  {history.slice(0, 5).map((query) => (
                    <div
                      key={query.id}
                      className="p-3 rounded-lg bg-muted/30 text-sm"
                      data-testid={`history-item-${query.id}`}
                    >
                      <p className="text-muted-foreground line-clamp-2">{query.userContext}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {query.destination && `${query.destination} • `}
                        {new Date(query.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
