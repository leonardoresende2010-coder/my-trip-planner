import { createContext, useContext, useState, ReactNode } from "react";

interface SelectedDestination {
  city: string;
  country: string;
}

interface DestinationContextType {
  selectedDestination: SelectedDestination | null;
  setSelectedDestination: (destination: SelectedDestination | null) => void;
  clearDestination: () => void;
}

const DestinationContext = createContext<DestinationContextType | undefined>(undefined);

export function DestinationProvider({ children }: { children: ReactNode }) {
  const [selectedDestination, setSelectedDestination] = useState<SelectedDestination | null>(null);

  const clearDestination = () => setSelectedDestination(null);

  return (
    <DestinationContext.Provider value={{ selectedDestination, setSelectedDestination, clearDestination }}>
      {children}
    </DestinationContext.Provider>
  );
}

export function useDestination() {
  const context = useContext(DestinationContext);
  if (context === undefined) {
    throw new Error("useDestination must be used within a DestinationProvider");
  }
  return context;
}
