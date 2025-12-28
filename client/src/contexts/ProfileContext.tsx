import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TravelerProfile } from "@shared/schema";

interface ProfileContextType {
  profile: TravelerProfile | null;
  isLoading: boolean;
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;
  updateProfile: (data: Partial<TravelerProfile>) => Promise<void>;
  createProfile: (data: Partial<TravelerProfile>) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

const PROFILE_STORAGE_KEY = "perrengue.profile";

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [localProfile, setLocalProfile] = useState<TravelerProfile | null>(() => {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  const { data: serverProfile, isLoading } = useQuery<TravelerProfile | null>({
    queryKey: ["/api/profile"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<TravelerProfile>) => {
      const res = await apiRequest("POST", "/api/profile", data);
      return res.json();
    },
    onSuccess: (data) => {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data));
      setLocalProfile(data);
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<TravelerProfile> }) => {
      const res = await apiRequest("PATCH", `/api/profile/${id}`, data);
      return res.json();
    },
    onSuccess: (data) => {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data));
      setLocalProfile(data);
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });

  useEffect(() => {
    if (serverProfile) {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(serverProfile));
      setLocalProfile(serverProfile);
    }
  }, [serverProfile]);

  useEffect(() => {
    if (!isLoading && !serverProfile && !localProfile) {
      setShowOnboarding(true);
    }
  }, [isLoading, serverProfile, localProfile]);

  const profile = serverProfile || localProfile;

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
