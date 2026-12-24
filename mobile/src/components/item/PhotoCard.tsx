import { Ionicons } from "@expo/vector-icons";
import { Image, Text, View } from "react-native";
import { getCategory, useCategoryColors } from "../../constants/categories";
import { getTone, softShadow } from "../../constants/tones";
import { daysUntil } from "../../hooks/useScheduleData";
import { Item } from "../../types/item";
import PressableScale from "../ui/PressableScale";

export default function PhotoCard({
  item,
  isPicked,
  onPress,
  onLongPress,
  isOnDrafts,
}: {
  item: Item;
  isPicked: boolean;
  selecting?: boolean;
  tall?: boolean;
  onPress: () => void;
  onLongPress: () => void;
  isOnDrafts?: boolean;
}) {
  const categoryColors = useCategoryColors();
  const category = getCategory(item.category);
  const cat = categoryColors[category.label];
  const tone = item.deadline_at ? getTone(daysUntil(item.deadline_at)) : null;

  return (
    <PressableScale
      scaleTo={0.96}
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      containerClassName="mb-4"
      className={`overflow-hidden rounded-[26px] border-2 bg-paper ${
        isPicked ? "border-brand" : "border-ink"
      }`}
      style={softShadow}
    >
      <View>
        <Image
          source={{ uri: item.local_image_uri }}
          style={{ width: "100%", aspectRatio: 3 / 4 }}
          className={isPicked ? "opacity-60" : ""}
          resizeMode="cover"
        />

        {tone && (
          <View
            className={`absolute left-2.5 top-2.5 rounded-full border border-ink/20 px-2.5 py-1 ${tone.box}`}
          >
            <Text className={`text-[10px] font-body-bold uppercase tracking-wide ${tone.text}`}>
              {tone.label}
            </Text>
          </View>
        )}

        {isPicked && (
          <View className="absolute inset-0 items-center justify-center">
            <View className="h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-brand">
              <Ionicons name="checkmark" size={20} color="#18131D" />
            </View>
          </View>
        )}
      </View>

      {!isOnDrafts && (
        <View className="gap-2 p-3.5">
          <Text
            className="text-[15px] font-heading leading-snug text-ink"
            numberOfLines={2}
          >
            {item.title ?? "Untitled"}
          </Text>
          <View
            className="flex-row items-center gap-1 self-start rounded-full border px-2 py-0.5"
            style={{ backgroundColor: cat.bg, borderColor: cat.fg + "33" }}
          >
            <Ionicons name={category.icon} size={11} color={cat.fg} />
            <Text
              className="text-[10px] font-body-bold uppercase tracking-wide"
              style={{ color: cat.fg }}
            >
              {category.label}
            </Text>
          </View>
        </View>
      )}
    </PressableScale>
  );
}
