import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";

import { Colors } from "../theme/colors";
import { useProfile } from "@/context/profile-context";

const C = Colors;

export default function EditProfileScreen() {
  const router = useRouter();

  const { profile, updateProfile } = useProfile();

  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [birthDate, setBirthDate] = useState(
    new Date(profile.birthDate + "T00:00:00"),
  );
  const [gender, setGender] = useState(profile.gender);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);

  const formattedDate = birthDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  function handleSave() {
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      Alert.alert(
        "Missing Information",
        "Please complete all required fields.",
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      birthDate: [
        birthDate.getFullYear(),
        String(birthDate.getMonth() + 1).padStart(2, "0"),
        String(birthDate.getDate()).padStart(2, "0"),
      ].join("-"),
      gender,
    });

    console.log("UPDATED PROFILE:", {
      fullName,
      email,
      phone,
      gender,
    });

    Alert.alert("Success", "Your profile has been updated successfully.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }
  function handleCancel() {
    router.back();
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleCancel} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={C.text} />
          </Pressable>

          <Text style={styles.headerTitle}>Edit Profile</Text>

          <View style={styles.headerSpace} />
        </View>

        {/* Profile Picture */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👩🏻</Text>
          </View>

          <Pressable
            style={styles.cameraButton}
            onPress={() =>
              Alert.alert(
                "Profile Picture",
                "Photo selection will be added soon.",
              )
            }
          >
            <Ionicons name="camera" size={19} color={C.primaryDark} />
          </Pressable>
        </View>

        {/* Form */}
        <View style={styles.formCard}>
          <FormField
            icon="person"
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
          />

          <FormField
            icon="mail"
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
          />

          <FormField
            icon="call"
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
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
              >
                <Text style={styles.inputText}>{formattedDate}</Text>
                <Ionicons name="chevron-down" size={20} color={C.primary} />
              </Pressable>
            </View>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={birthDate}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(_, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) setBirthDate(selectedDate);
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
              >
                <Text style={styles.inputText}>{gender}</Text>
                <Ionicons name="chevron-down" size={20} color={C.primary} />
              </Pressable>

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

        {/* Buttons */}
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.pressed,
          ]}
          onPress={handleSave}
        >
          <Text style={styles.saveText}>Save Changes</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.pressed,
          ]}
          onPress={handleCancel}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Reusable form field
type FormFieldProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "email-address" | "phone-pad";
};

function FormField({
  icon,
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
}: FormFieldProps) {
  return (
    <View style={styles.fieldRow}>
      <View style={styles.fieldIcon}>
        <Ionicons name={icon} size={21} color={C.primary} />
      </View>

      <View style={styles.fieldContent}>
        <Text style={styles.label}>{label}</Text>

        <TextInput
          style={styles.textInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.placeholder}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
        />
      </View>
    </View>
  );
}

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
    shadowOffset: { width: 0, height: 2 },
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
