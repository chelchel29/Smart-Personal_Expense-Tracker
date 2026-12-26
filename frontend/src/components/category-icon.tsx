import { View, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { getCategoryIcon } from "@/constants/category-icons";

// Export this type for category-service.ts
export type CategoryIconName = keyof typeof Ionicons.glyphMap;

type Props = {
  category?: string;
  icon?: CategoryIconName;
  color?: string;
  background?: string;
  size?: number;
};

export default function CategoryIcon({
  category,
  icon,
  color,
  background,
  size = 44,
}: Props) {
  // Use saved icon/color/background when provided.
  // Otherwise, resolve them from the category name.
  const item = category ? getCategoryIcon(category) : null;

  const iconName = icon ?? item?.icon ?? "pricetag-outline";
  const iconColor = color ?? item?.color ?? "#E87AA4";
  const iconBackground = background ?? item?.background ?? "#FFF5F9";

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: iconBackground,
        },
      ]}
    >
      <Ionicons
        name={iconName as CategoryIconName}
        size={size * 0.52}
        color={iconColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
