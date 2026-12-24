import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text } from "react-native";
import { CATEGORIES, useCategoryColors } from "../../constants/categories";
import { useThemeColor } from "../../theme";
import PressableScale from "../ui/PressableScale";

export default function CategoryChips({
  counts,
  selected,
  onSelect,
}: {
  counts: Record<string, number>;
  selected: string;
  onSelect: (label: string) => void;
}) {
  const categoryColors = useCategoryColors();
  const brand = useThemeColor("brand", "#FF7A33");
  const ink = useThemeColor("ink", "#1F1828");
  const inkFaint = useThemeColor("ink-faint", "#7A7088");

  const chips = [
    { label: "All", icon: "apps-outline" as const },
    ...CATEGORIES.map((c) => ({ label: c.label, icon: c.icon })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
    >
      {chips.map(({ label, icon }) => {
        const active = selected === label;
        const count = counts[label] ?? 0;
        const empty = count === 0;
        const cat = label === "All" ? undefined : categoryColors[label];

        const activeBg = cat?.bg ?? brand;
        const activeFg = cat?.fg ?? "#18131D";

        return (
          <PressableScale
            key={label}
            scaleTo={0.93}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(label)}
            className={`h-10 flex-row items-center gap-1.5 rounded-full border-2 px-3.5 ${
              active
                ? "border-ink"
                : empty
                  ? "border-line bg-transparent opacity-55"
                  : "border-line bg-paper"
            }`}
            style={active ? { backgroundColor: activeBg } : undefined}
          >
            <Ionicons
              name={icon}
              size={13}
              color={active ? activeFg : empty ? inkFaint : ink}
            />
            <Text
              className={`text-sm font-body-bold ${
                active ? "" : empty ? "text-ink-faint" : "text-ink"
              }`}
              style={active ? { color: activeFg } : undefined}
            >
              {label}
            </Text>
            <Text
              className={`text-xs font-body-bold ${
                active ? "" : empty ? "text-ink-faint" : "text-ink-faint"
              }`}
              style={active ? { color: activeFg } : undefined}
            >
              {count}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
