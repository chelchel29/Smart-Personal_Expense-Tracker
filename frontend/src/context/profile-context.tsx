import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { apiRequest, getAccessToken } from "@/services/api";

// ========================================
// PROFILE TYPES
// ========================================

export type ProfileData = {
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  profileImage: string | null;
};

type AuthenticatedUser = {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  phone: string | null;
  birth_date: string | null;
  gender: string | null;
  profile_image: string | null;
};

// ========================================
// DEFAULT PROFILE
// ========================================

const defaultProfile: ProfileData = {
  fullName: "",
  email: "",
  phone: "",
  birthDate: "",
  gender: "",
  profileImage: null,
};

// ========================================
// CONTEXT TYPE
// ========================================

type ProfileContextType = {
  profile: ProfileData;
  updateProfile: (data: ProfileData) => void;
  refreshProfile: () => Promise<void>;
  clearProfile: () => Promise<void>;
  isProfileLoaded: boolean;
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

// Each account gets its own local profile storage
const PROFILE_STORAGE_PREFIX = "@expense_tracker/user_profile:";

function getProfileStorageKey(userId: number) {
  return `${PROFILE_STORAGE_PREFIX}${userId}`;
}

// ========================================
// PROFILE PROVIDER
// ========================================

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);

  const [isProfileLoaded, setIsProfileLoaded] = useState(false);

  // Remember currently authenticated user ID
  const currentUserId = useRef<number | null>(null);

  // ========================================
  // REFRESH PROFILE FROM FASTAPI
  // ========================================

  const refreshProfile = useCallback(async () => {
    const token = await getAccessToken();

    // No logged-in user
    if (!token) {
      currentUserId.current = null;
      setProfile(defaultProfile);
      return;
    }

    // Get authenticated user from PostgreSQL
    const user = await apiRequest<AuthenticatedUser>(
      "/auth/me",
      {
        method: "GET",
      },
      true,
    );

    // Load this user's own local profile information
    const storageKey = getProfileStorageKey(user.id);

    const savedProfile = await AsyncStorage.getItem(storageKey);

    let localProfile: Partial<ProfileData> = {};

    if (savedProfile) {
      try {
        localProfile = JSON.parse(savedProfile);
      } catch {
        console.error("Invalid saved profile data.");
      }
    }

    // Set authenticated user ID
    currentUserId.current = user.id;

    // Combine backend information and local profile picture
    setProfile({
      fullName: user.full_name,
      email: user.email,
      phone: user.phone ?? "",
      birthDate: user.birth_date ?? "",
      gender: user.gender ?? "",

      profileImage:
        typeof localProfile.profileImage === "string"
          ? localProfile.profileImage
          : (user.profile_image ?? null),
    });
  }, []);

  // ========================================
  // LOAD PROFILE WHEN APP STARTS
  // ========================================

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        await refreshProfile();
      } catch (error) {
        console.error("Failed to load profile:", error);
      } finally {
        if (active) {
          setIsProfileLoaded(true);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [refreshProfile]);

  // ========================================
  // UPDATE PROFILE
  // ========================================

  const updateProfile = (data: ProfileData) => {
    setProfile(data);

    const userId = currentUserId.current;

    // Do not save under a shared account key
    if (userId === null) {
      console.warn("No authenticated user for profile storage.");
      return;
    }

    const storageKey = getProfileStorageKey(userId);

    // Save profile picture separately for this user
    AsyncStorage.setItem(
      storageKey,
      JSON.stringify({
        profileImage: data.profileImage,
      }),
    ).catch((error) => {
      console.error("Failed to save profile image:", error);
    });
  };

  // ========================================
  // CLEAR PROFILE ON LOGOUT
  // ========================================

  const clearProfile = async () => {
    // Clear only in-memory profile information
    currentUserId.current = null;

    setProfile(defaultProfile);

    // IMPORTANT:
    // Do not delete the user's saved profile image.
    // It must remain available when the same user logs in again.
  };

  // ========================================
  // PROVIDER
  // ========================================

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
        refreshProfile,
        clearProfile,
        isProfileLoaded,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

// ========================================
// CUSTOM HOOK
// ========================================

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }

  return context;
}
