import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TravelerProfile } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

interface ProfileContextType {
  profile: TravelerProfile | null;
  isLoading: boolean;
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;
  updateProfile: (data: Partial<TravelerProfile>) => Promise<void>;
  createProfile: (data: Partial<TravelerProfile>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);

  const { data: serverProfile, isLoading, error } = useQuery<TravelerProfile | null>({
    queryKey: ["/api/profile"],
    enabled: !!user,
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<TravelerProfile>) => {
      const res = await apiRequest("POST", "/api/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<TravelerProfile> }) => {
      const res = await apiRequest("PATCH", `/api/profile/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  useEffect(() => {
    if (!isLoading && !serverProfile && user) {
      setShowOnboarding(true);
    } else {
      setShowOnboarding(false);
    }
  }, [isLoading, serverProfile, user]);

  const profile = serverProfile || null;

  const createProfile = useCallback(async (data: Partial<TravelerProfile>) => {
    await createMutation.mutateAsync(data);
    setShowOnboarding(false);
  }, [createMutation]);

  const updateProfile = useCallback(async (data: Partial<TravelerProfile>) => {
    if (profile?.id) {
      await updateMutation.mutateAsync({ id: profile.id, data });
    } else {
      await createProfile(data);
    }
  }, [profile, updateMutation, createProfile]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        isLoading,
        showOnboarding,
        setShowOnboarding,
        updateProfile,
        createProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}
