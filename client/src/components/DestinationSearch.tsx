import { useState } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DestinationSearchProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

export function DestinationSearch({ onSearch, isLoading }: DestinationSearchProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const popularDestinations = [
    "Paris",
    "Buenos Aires",
    "Lisboa",
    "Barcelona",
    "Nova York",
    "Tóquio",
  ];

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Digite uma cidade ou país..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 h-12 text-base"
            data-testid="input-destination-search"
          />
        </div>
        <Button type="submit" size="lg" disabled={isLoading || !query.trim()} data-testid="button-search">
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <Search className="h-5 w-5 mr-2" />
              Buscar
            </>
          )}
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-muted-foreground">Populares:</span>
        {popularDestinations.map((dest) => (
          <Button
            key={dest}
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery(dest);
              onSearch(dest);
            }}
            disabled={isLoading}
            data-testid={`button-popular-${dest.toLowerCase().replace(/\s/g, "-")}`}
          >
            {dest}
          </Button>
        ))}
      </div>
    </div>
  );
}
