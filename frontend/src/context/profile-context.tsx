import { createContext, useContext, useState, type ReactNode } from "react";

export type ProfileData = {
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
};

const defaultProfile: ProfileData = {
  fullName: "Chelsea Mae",
  email: "chelsea@example.com",
  phone: "+63 912 345 6789",
  birthDate: "2003-06-15",
  gender: "Female",
};

type ProfileContextType = {
  profile: ProfileData;
  updateProfile: (data: ProfileData) => void;
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);

  const updateProfile = (data: ProfileData) => {
    setProfile(data);
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }

  return context;
}
