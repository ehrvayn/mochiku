import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { softShadow } from "../../constants/tones";
import { formatPeso } from "../../utils/money";
import PressableScale from "../ui/PressableScale";

export default function ExpenseMonthRow({
  label,
  totalMinor,
  count,
  onPress,
}: {
  label: string;
  totalMinor: number;
  count: number;
  onPress: () => void;
}) {
  return (
    <PressableScale
      scaleTo={0.975}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${formatPeso(totalMinor)}, ${count} ${
        count === 1 ? "item" : "items"
      }`}
      containerClassName="mx-5 mb-3"
      className="flex-row items-center justify-between rounded-[24px] border-2 border-ink bg-paper px-4 py-4"
      style={softShadow}
    >
      <View className="flex-1 flex-row items-center gap-3.5">
        <View className="h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-brand">
          <Ionicons name="calendar-outline" size={18} color="#18131D" />
        </View>
        <View className="flex-1">
          <Text className="text-[17px] font-heading text-ink">{label}</Text>
          <Text className="mt-0.5 text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
            {count} {count === 1 ? "item" : "items"}
          </Text>
        </View>
      </View>

      <View className="ml-3 flex-row items-center gap-2">
        <Text
          className="font-display text-base text-ink"
          numberOfLines={1}
        >
          {formatPeso(totalMinor)}
        </Text>
        <Ionicons name="arrow-forward" size={16} color="#B03F0D" />
      </View>
    </PressableScale>
  );
}
