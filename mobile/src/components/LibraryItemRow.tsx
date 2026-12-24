import { Ionicons } from "@expo/vector-icons";
import { Image, Text, View } from "react-native";
import { getCategory, useCategoryColors } from "../constants/categories";
import { getTone, softShadow } from "../constants/tones";
import { daysUntil } from "../hooks/useScheduleData";
import { Item } from "../types/item";
import PressableScale from "./ui/PressableScale";

export default function LibraryItemRow({
  item,
  isPicked = false,
  selecting = false,
  amountLabel,
  metaLabel,
  onPress,
  onLongPress,
}: {
  item: Item;
  isPicked?: boolean;
  selecting?: boolean;
  amountLabel?: string;
  metaLabel?: string;
  onPress: () => void;
  onLongPress?: () => void;
}) {
  const categoryColors = useCategoryColors();
  const category = getCategory(item.category);
  const cat = categoryColors[category.label];
  const tone = item.deadline_at ? getTone(daysUntil(item.deadline_at)) : null;

  return (
    <PressableScale
      scaleTo={0.97}
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      containerClassName="mb-3"
      className={`flex-row items-center gap-3 rounded-[24px] border-2 p-3 ${
        isPicked ? "border-brand bg-brand-soft" : "border-ink bg-paper"
      }`}
      style={softShadow}
    >
      <View className="relative">
        <Image
          source={{ uri: item.local_image_uri }}
          className={`h-[74px] w-[74px] rounded-2xl border-2 border-ink bg-cream ${
            isPicked ? "opacity-50" : ""
          }`}
          resizeMode="cover"
        />
        {isPicked && (
          <View className="absolute inset-0 items-center justify-center">
            <View className="h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-brand">
              <Ionicons name="checkmark" size={18} color="#18131D" />
            </View>
          </View>
        )}
        {!selecting && (
          <View
            className="absolute -left-1.5 -top-1.5 h-6 w-6 items-center justify-center rounded-full border-2 border-ink"
            style={{ backgroundColor: cat.bg }}
          >
            <Ionicons name={category.icon} size={11} color={cat.fg} />
          </View>
        )}
      </View>

      <View className="flex-1 gap-1.5">
        <Text className="text-base font-heading text-ink" numberOfLines={2}>
          {item.title ?? "Untitled"}
        </Text>
        <View className="flex-row flex-wrap items-center gap-2">
          {metaLabel && (
            <Text className="text-[11px] font-body-medium text-ink-faint">
              {metaLabel}
            </Text>
          )}
          <Text
            className="text-[10px] font-body-bold uppercase tracking-wide"
            style={{ color: cat.fg }}
          >
            {category.label}
          </Text>
          {tone && (
            <View className={`${tone.box} rounded-full px-2.5 py-0.5`}>
              <Text className={`text-[10px] font-body-bold ${tone.text}`}>
                {tone.label}
              </Text>
            </View>
          )}
        </View>
      </View>

      {!selecting && (
        <View className="items-end gap-2">
          {amountLabel && (
            <Text
              className="text-sm font-display text-ink"
              numberOfLines={1}
            >
              {amountLabel}
            </Text>
          )}
          <View className="h-7 w-7 items-center justify-center rounded-full bg-brand">
            <Ionicons name="arrow-forward" size={14} color="#18131D" />
          </View>
        </View>
      )}
    </PressableScale>
  );
}
