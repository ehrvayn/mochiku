import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Text, View } from "react-native";
import { getCategory, useCategoryColors } from "../../constants/categories";
import { getTone, hardShadow, softShadow } from "../../constants/tones";
import { DeadlineEntry, MONTHS } from "../../hooks/useScheduleData";
import { useThemeColor } from "../../theme";
import { Item } from "../../types/item";
import MascotMessage from "../MascotMessage";
import Mochiku, { Mood } from "../Mochiku";
import PressableScale from "../ui/PressableScale";

export type PickableProps = {
  selecting?: boolean;
  isPicked?: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

export const openItem = (id: string) =>
  router.push({ pathname: "/item/[id]", params: { id } });

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

function CategoryTag({ value, onDark = false }: { value: string | null; onDark?: boolean }) {
  const categoryColors = useCategoryColors();
  const category = getCategory(value);
  const c = categoryColors[category.label];
  return (
    <View
      className={`flex-row items-center gap-1.5 self-start rounded-full border px-2.5 py-1 ${
        onDark ? "border-white/20 bg-white/10" : "border-ink/15 bg-cream"
      }`}
      style={onDark ? undefined : { backgroundColor: c.bg, borderColor: c.fg + "33" }}
    >
      <Ionicons name={category.icon} size={11} color={c.fg} />
      <Text className="text-[10px] font-body-bold uppercase tracking-wide" style={{ color: c.fg }}>
        {category.label}
      </Text>
    </View>
  );
}

export function MascotHeader({
  message,
  mood,
  name,
}: {
  message: string;
  mood: Mood;
  name?: string | null;
}) {
  return (
    <View className="flex-row items-center gap-2.5">
      <View className="items-center justify-center">
        <Mochiku mood={mood} height={78} width={72} />
      </View>
      <View className="flex-1 justify-center">
        <View
          className="relative rounded-[22px] border-2 border-brand bg-white px-4 py-3.5"
          style={softShadow}
        >
          <MascotMessage
            message={message}
            name={name}
            className="text-sm font-heading leading-snug text-night"
          />
          <View className="absolute -left-[7px] top-6 h-3.5 w-3.5 rotate-45 border-b-2 border-l-2 border-brand bg-white" />
        </View>
      </View>
    </View>
  );
}

export function NextUpCard({
  entry,
  selecting,
  isPicked,
  onPress,
  onLongPress,
}: {
  entry: DeadlineEntry;
} & PickableProps) {
  const { item, days } = entry;
  const tone = getTone(days);
  const word = days === 0 ? "Now" : days === 1 ? "1" : String(days);

  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      className="flex-row overflow-hidden rounded-[28px] border-2 border-ink bg-paper"
      style={hardShadow}
    >
      <View
        className={`w-24 items-center justify-center px-2 py-5 ${tone.hero}`}
      >
        {selecting && isPicked ? (
          <View className="h-11 w-11 items-center justify-center rounded-full border-2 border-night bg-brand">
            <Ionicons name="checkmark" size={24} color="#18131D" />
          </View>
        ) : (
          <>
            <Text
              className={`font-display ${tone.heroText} ${
                days > 1 ? "text-5xl" : "text-2xl"
              }`}
              style={{ letterSpacing: -1 }}
              numberOfLines={1}
            >
              {word}
            </Text>
            <Text
              className={`mt-1 text-[9px] font-body-bold uppercase tracking-widest ${tone.heroSub}`}
            >
              {days === 0 || days === 1 ? "Due" : "Days left"}
            </Text>
          </>
        )}
      </View>

      <View className="flex-1 justify-center gap-2 px-4 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
            Next up
          </Text>
          <View className="h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-brand">
            <Ionicons name="arrow-forward" size={12} color="#18131D" />
          </View>
        </View>
        <Text
          className="text-[17px] font-heading leading-snug text-ink"
          numberOfLines={2}
        >
          {item.title ?? "Untitled"}
        </Text>
        <View className="flex-row items-center justify-between gap-2 pt-0.5">
          <Text className="text-[11px] font-body-bold text-ink-soft">
            {shortDate(item.deadline_at!)}
          </Text>
          <CategoryTag value={item.category} />
        </View>
      </View>
    </PressableScale>
  );
}

export function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="mb-3 px-5">
      <View className="flex-row items-center gap-2">
        <Text className="font-display text-[22px] leading-7 text-ink">
          {title}
        </Text>
      </View>
      {subtitle && (
        <Text className="mt-1 text-xs font-body-medium text-ink-faint">
          {subtitle}
        </Text>
      )}
    </View>
  );
}

export function ReviewCard({ item }: { item: Item }) {
  const inkFaint = useThemeColor("ink-faint", "#7A7088");

  return (
    <PressableScale
      scaleTo={0.97}
      accessibilityRole="button"
      onPress={() => openItem(item.id)}
      containerClassName="w-72"
      className="flex-row items-center gap-3.5 rounded-[26px] border-2 border-ink bg-paper p-3.5"
      style={softShadow}
    >
      <Image
        source={{ uri: item.local_image_uri }}
        className="h-16 w-16 rounded-2xl border-2 border-ink bg-cream"
        resizeMode="cover"
      />
      <View className="flex-1 gap-2">
        <Text
          className="text-sm font-heading text-ink"
          numberOfLines={1}
        >
          {item.title ?? "Untitled"}
        </Text>
        <View className="flex-row items-center gap-1.5 self-start rounded-full border border-soon-ink/30 bg-soon-soft px-2.5 py-1">
          <View className="h-1.5 w-1.5 rounded-full bg-soon" />
          <Text
            className="text-[10px] font-body-bold uppercase tracking-wide text-soon-ink"
            numberOfLines={1}
          >
            {item.deadline_at
              ? `Check ${shortDate(item.deadline_at)}`
              : "Needs date"}
          </Text>
        </View>
      </View>
      <View className="h-7 w-7 items-center justify-center rounded-full bg-brand">
        <Ionicons name="arrow-forward" size={14} color="#18131D" />
      </View>
    </PressableScale>
  );
}

function DeadlineRow({
  entry,
  first,
  selecting,
  isPicked,
  onPress,
  onLongPress,
}: {
  entry: DeadlineEntry;
  first: boolean;
} & PickableProps) {
  const { item, days } = entry;
  const date = new Date(item.deadline_at!);
  const tone = getTone(days);
  const picked = !!selecting && !!isPicked;

  return (
    <PressableScale
      scaleTo={0.985}
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      containerClassName={first ? "" : "border-t-2 border-line"}
      className={`flex-row items-center gap-3.5 px-4 py-3.5 ${
        picked ? "bg-brand-soft" : "bg-paper"
      }`}
    >
      {picked ? (
        <View className="h-11 w-11 items-center justify-center">
          <View className="h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-brand">
            <Ionicons name="checkmark" size={16} color="#18131D" />
          </View>
        </View>
      ) : (
        <View className="w-12 items-center justify-center rounded-xl border-2 border-ink bg-cream py-1.5">
          <Text className="text-[9px] font-body-bold uppercase tracking-wide text-ink-faint">
            {MONTHS[date.getMonth()]}
          </Text>
          <Text className="font-display text-lg leading-tight text-ink">
            {date.getDate()}
          </Text>
        </View>
      )}

      <View className="flex-1 flex-col items-start gap-1.5">
        <Text
          className="text-sm font-heading text-ink"
          numberOfLines={1}
        >
          {item.title ?? "Untitled"}
        </Text>
        <CategoryTag value={item.category} />
      </View>

      <View className="items-end">
        {tone.isOverdue && (
          <Text className={`text-[10px] font-body-bold uppercase tracking-wide ${tone.text}`}>
            Overdue by
          </Text>
        )}
        <Text className={`text-lg font-display leading-tight ${tone.text}`}>
          {tone.label}
        </Text>
        {!tone.isOverdue && (
          <Text className={`text-[10px] font-body-bold uppercase tracking-wide ${tone.text}`}>
            days left
          </Text>
        )}
      </View>
    </PressableScale>
  );
}

export function DeadlineGroup({
  title,
  items,
  selecting,
  picked,
  onPress,
  onLongPress,
}: {
  title: string;
  items: DeadlineEntry[];
  selecting?: boolean;
  picked: Set<string>;
  onPress: (item: Item) => void;
  onLongPress: (item: Item) => void;
}) {
  const overdue = title === "Overdue";
  return (
    <View className="mb-6 px-5">
      <View className="mb-2 flex-row items-center gap-2 px-1">
        <View
          className={`h-2.5 w-2.5 rounded-[3px] ${
            overdue ? "bg-urgent" : "bg-brand"
          }`}
        />
        <Text
          className={`text-[11px] font-body-bold uppercase tracking-widest ${
            overdue ? "text-urgent-ink" : "text-ink"
          }`}
        >
          {title}
        </Text>
      </View>
      <View
        className="overflow-hidden rounded-[26px] border-2 border-ink bg-paper"
        style={softShadow}
      >
        {items.map((e, i) => (
          <DeadlineRow
            key={e.item.id}
            entry={e}
            first={i === 0}
            selecting={selecting}
            isPicked={picked.has(e.item.id)}
            onPress={() => onPress(e.item)}
            onLongPress={() => onLongPress(e.item)}
          />
        ))}
      </View>
    </View>
  );
}
