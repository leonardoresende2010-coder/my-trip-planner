import { createContext, useContext, useState, useCallback } from "react";

interface LocationContextType {
  lat: number | null;
  lng: number | null;
  error: string | null;
  loading: boolean;
  hasLocation: boolean;
  requestLocation: () => void;
}

const LocationContext = createContext<LocationContextType | null>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocalização não suportada pelo navegador");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setError(null);
        setLoading(false);
      },
      (err) => {
        let errorMessage = "Erro ao obter localização";
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMessage = "Permissão de localização negada";
            break;
          case err.POSITION_UNAVAILABLE:
            errorMessage = "Localização indisponível";
            break;
          case err.TIMEOUT:
            errorMessage = "Tempo esgotado ao obter localização";
            break;
        }
        setError(errorMessage);
        setLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, []);

  return (
    <LocationContext.Provider
      value={{
        lat,
        lng,
        error,
        loading,
        hasLocation: lat !== null && lng !== null,
        requestLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
}
