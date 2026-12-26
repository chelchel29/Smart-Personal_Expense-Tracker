import { useState, type ComponentProps } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";

import { Colors } from "../theme/colors";
import { useProfile } from "@/context/profile-context";
import { apiRequest } from "@/services/api";

const C = Colors;

// Profile API response
type ProfileUpdateResponse = {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  phone: string | null;
  birth_date: string | null;
  gender: string | null;
  profile_image: string | null;
};

export default function EditProfileScreen() {
  const router = useRouter();

  const { profile, updateProfile } = useProfile();

  // Form states
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);

  const [birthDate, setBirthDate] = useState<Date | null>(() => {
    if (!profile.birthDate) return null;

    const parsed = new Date(`${profile.birthDate}T00:00:00`);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
  });

  const [gender, setGender] = useState(profile.gender);

  const [profileImage, setProfileImage] = useState(profile.profileImage);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Format birth date
  const formattedDate = birthDate
    ? birthDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Select date of birth";

  // Select profile picture
  async function pickProfileImage() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access to select a profile picture.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to select your profile picture.");
    }
  }

  // Save profile to backend
  async function handleSave() {
    if (isSaving) return;

    // Validate full name
    if (!fullName.trim()) {
      Alert.alert("Missing Information", "Please enter your full name.");
      return;
    }

    // Format date as YYYY-MM-DD
    const dateText = birthDate
      ? [
          birthDate.getFullYear(),
          String(birthDate.getMonth() + 1).padStart(2, "0"),
          String(birthDate.getDate()).padStart(2, "0"),
        ].join("-")
      : null;

    try {
      setIsSaving(true);

      // Send profile update request to FastAPI
      const response = await apiRequest<ProfileUpdateResponse>(
        "/auth/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            full_name: fullName.trim(),
            phone: phone.trim() || null,
            birth_date: dateText,
            gender: gender || null,
          }),
        },
        true,
      );

      // Update frontend profile after successful API response
      updateProfile({
        fullName: response.full_name,
        email: response.email,
        phone: response.phone ?? "",
        birthDate: response.birth_date ?? "",
        gender: response.gender ?? "",
        profileImage: response.profile_image ?? profileImage,
      });

      // Show success message
      Alert.alert("Success", "Your profile has been updated successfully.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Cancel editing
  function handleCancel() {
    router.back();
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={handleCancel}
            style={styles.backButton}
            disabled={isSaving}
          >
            <Ionicons name="chevron-back" size={28} color={C.text} />
          </Pressable>

          <Text style={styles.headerTitle}>Edit Profile</Text>

          <View style={styles.headerSpace} />
        </View>

        {/* Profile Picture */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarEmoji}>👩🏻</Text>
            )}
          </View>

          <Pressable
            style={styles.cameraButton}
            onPress={pickProfileImage}
            disabled={isSaving}
          >
            <Ionicons name="camera" size={19} color={C.primaryDark} />
          </Pressable>
        </View>

        {/* Form */}
        <View style={styles.formCard}>
          {/* Full Name */}
          <FormField
            icon="person"
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            editable={!isSaving}
          />

          {/* Email */}
          <FormField
            icon="mail"
            label="Email"
            value={profile.email}
            onChangeText={() => {}}
            placeholder="Your registered email"
            keyboardType="email-address"
            editable={false}
          />

          {/* Phone Number */}
          <FormField
            icon="call"
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
            editable={!isSaving}
          />

          {/* Date of Birth */}
          <View style={styles.fieldRow}>
            <View style={styles.fieldIcon}>
              <Ionicons name="calendar" size={21} color={C.primary} />
            </View>

            <View style={styles.fieldContent}>
              <Text style={styles.label}>Date of Birth</Text>

              <Pressable
                style={styles.selectInput}
                onPress={() => setShowDatePicker(true)}
                disabled={isSaving}
              >
                <Text style={styles.inputText}>{formattedDate}</Text>

                <Ionicons name="chevron-down" size={20} color={C.primary} />
              </Pressable>
            </View>
          </View>

          {/* Date Picker */}
          {showDatePicker && (
            <DateTimePicker
              value={birthDate ?? new Date(2000, 0, 1)}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(_, selectedDate) => {
                setShowDatePicker(false);

                if (selectedDate) {
                  setBirthDate(selectedDate);
                }
              }}
            />
          )}

          {/* Gender */}
          <View style={styles.fieldRow}>
            <View style={styles.fieldIcon}>
              <Ionicons name="female" size={21} color={C.primary} />
            </View>

            <View style={styles.fieldContent}>
              <Text style={styles.label}>Gender</Text>

              <Pressable
                style={styles.selectInput}
                onPress={() => setShowGenderPicker(!showGenderPicker)}
                disabled={isSaving}
              >
                <Text style={styles.inputText}>
                  {gender || "Select gender"}
                </Text>

                <Ionicons name="chevron-down" size={20} color={C.primary} />
              </Pressable>

              {/* Gender Dropdown */}
              {showGenderPicker && (
                <View style={styles.dropdown}>
                  {["Female", "Male", "Other", "Prefer not to say"].map(
                    (item) => (
                      <Pressable
                        key={item}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setGender(item);
                          setShowGenderPicker(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.inputText,
                            gender === item && styles.selectedGender,
                          ]}
                        >
                          {item}
                        </Text>

                        {gender === item && (
                          <Ionicons
                            name="checkmark"
                            size={18}
                            color={C.primary}
                          />
                        )}
                      </Pressable>
                    ),
                  )}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Save Changes Button */}
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.pressed,
            isSaving && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={C.surface} />

              <Text style={styles.saveText}>Saving...</Text>
            </View>
          ) : (
            <Text style={styles.saveText}>Save Changes</Text>
          )}
        </Pressable>

        {/* Cancel Button */}
        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.pressed,
          ]}
          onPress={handleCancel}
          disabled={isSaving}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Reusable Form Field
type FormFieldProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "email-address" | "phone-pad";
  editable?: boolean;
};

function FormField({
  icon,
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  editable = true,
}: FormFieldProps) {
  return (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIcon}>
        <Ionicons name={icon} size={21} color={C.primary} />
      </View>

      <View style={styles.fieldContent}>
        <Text style={styles.label}>{label}</Text>

        <TextInput
          style={[styles.textInput, !editable && styles.disabledInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.placeholder}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
          autoCorrect={false}
          editable={editable}
        />
      </View>
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  header: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 42,
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: C.text,
  },

  headerSpace: {
    width: 42,
  },

  avatarSection: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 12,
  },

  avatar: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: C.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 58,
  },

  avatarEmoji: {
    fontSize: 75,
  },

  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: "30%",
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: C.surface,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  formCard: {
    backgroundColor: C.surface,
    borderRadius: 23,
    padding: 14,
    gap: 15,
    marginTop: 5,
    elevation: 2,
    shadowColor: C.primary,
    shadowOpacity: 0.08,
    shadowRadius: 7,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  fieldIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: C.surfaceLight,
    alignItems: "center",
    justifyContent: "center",
  },

  fieldContent: {
    flex: 1,
    gap: 5,
  },

  label: {
    color: C.text,
    fontSize: 13,
    fontWeight: "600",
  },

  textInput: {
    height: 42,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    color: C.inputText,
    fontSize: 13,
    backgroundColor: C.surface,
  },

  disabledInput: {
    backgroundColor: C.surfaceLight,
    opacity: 0.8,
  },

  selectInput: {
    height: 42,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  inputText: {
    color: C.inputText,
    fontSize: 13,
  },

  dropdown: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    overflow: "hidden",
  },

  dropdownItem: {
    minHeight: 42,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceLight,
  },

  selectedGender: {
    color: C.primaryDark,
    fontWeight: "bold",
  },

  saveButton: {
    height: 48,
    borderRadius: 25,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },

  saveText: {
    color: C.surface,
    fontSize: 15,
    fontWeight: "bold",
  },

  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  cancelButton: {
    height: 48,
    borderRadius: 25,
    backgroundColor: C.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  cancelText: {
    color: C.text,
    fontSize: 15,
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.75,
  },
});
