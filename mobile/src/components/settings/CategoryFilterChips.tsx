import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { CATEGORIES } from "../../constants/categories";
import { softShadow } from "../../constants/tones";
import { useThemeColor } from "../../theme";
import PressableScale from "../ui/PressableScale";

type Props = {
  selected: Set<string> | null;
  onChange: (next: Set<string> | null) => void;
};

export default function CategoryFilterChips({ selected, onChange }: Props) {
  const brandInk = useThemeColor("brand-ink", "#B03F0D");
  const inkSoft = useThemeColor("ink-soft", "#5C5269");

  const allOn = selected === null;
  const chosen = selected ?? new Set(CATEGORIES.map((c) => c.label));
  const isOn = (label: string) => allOn || chosen.has(label);

  const toggle = (label: string) => {
    const next = new Set(
      isOn(label) ? [...chosen].filter((c) => c !== label) : [...chosen, label],
    );
    onChange(next);
  };

  const setAll = () => {
    if (allOn) onChange(new Set<string>());
    else onChange(null);
  };

  return (
    <View
      className="gap-3 rounded-[24px] border-2 border-ink bg-paper px-4 py-4"
      style={softShadow}
    >
      <Text className="text-xs font-body-medium leading-relaxed text-ink-faint">
        {allOn
          ? "Choose what categories you want Mochiku to remind you."
          : chosen.size === 0
            ? "No reminders will be scheduled. Your deadlines still show up on Schedule."
            : `Only ${[...chosen].join(", ")} will remind you.`}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <Chip
          label="All"
          icon="apps-outline"
          on={allOn}
          onPress={setAll}
          brandInk={brandInk}
          inkSoft={inkSoft}
        />
        {CATEGORIES.map((c) => (
          <Chip
            key={c.label}
            label={c.label}
            icon={isOn(c.label) ? "checkmark-circle" : c.icon}
            on={isOn(c.label)}
            onPress={() => toggle(c.label)}
            brandInk={brandInk}
            inkSoft={inkSoft}
          />
        ))}
      </View>
    </View>
  );
}

function Chip({
  label,
  icon,
  on,
  onPress,
  brandInk,
  inkSoft,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  on: boolean;
  onPress: () => void;
  brandInk: string;
  inkSoft: string;
}) {
  return (
    <PressableScale
      scaleTo={0.93}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      className={`h-9 flex-row items-center gap-1.5 rounded-full border-2 px-3 ${
        on ? "border-ink bg-brand-soft" : "border-line bg-cream"
      }`}
    >
      <Ionicons name={icon} size={13} color={on ? brandInk : inkSoft} />
      <Text
        className={`text-xs font-body-bold ${
          on ? "text-brand-ink" : "text-ink-soft"
        }`}
      >
        {label}
      </Text>
    </PressableScale>
  );
}
