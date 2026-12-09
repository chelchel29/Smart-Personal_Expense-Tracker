import { View, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { getCategoryIcon } from "@/constants/category-icons";

type Props = {
  category: string;
  size?: number;
};

export default function CategoryIcon({ category, size = 44 }: Props) {
  const item = getCategoryIcon(category);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: item.background,
        },
      ]}
    >
      <Ionicons name={item.icon} size={size * 0.52} color={item.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
