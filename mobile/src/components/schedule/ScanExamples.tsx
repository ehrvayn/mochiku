import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { CATEGORIES, useCategoryColors } from "../../constants/categories";
import { softShadow } from "../../constants/tones";

type Example = {
  icon: (typeof CATEGORIES)[number]["icon"];
  title: string;
  category: string;
  index: string;
};

const EXAMPLES: Example[] = [
  {
    icon: CATEGORIES[0].icon,
    title: "A bill",
    category: CATEGORIES[0].label,
    index: "01",
  },
  {
    icon: CATEGORIES[1].icon,
    title: "A receipt",
    category: CATEGORIES[1].label,
    index: "02",
  },
  {
    icon: CATEGORIES[2].icon,
    title: "A form",
    category: CATEGORIES[2].label,
    index: "03",
  },
];

function MockPage({ accent, index }: { accent: string; index: string }) {
  return (
    <View className="aspect-[3/4] w-full justify-center gap-2 overflow-hidden rounded-2xl border-2 border-ink bg-cream p-2.5">
      <Text
        className="absolute right-2 top-1.5 font-display text-[10px]"
        style={{ color: accent }}
      >
        {index}
      </Text>
      <View className="h-1.5 w-1/2 rounded-full bg-ink/20" />
      <View className="h-1.5 w-full rounded-full bg-ink/15" />
      <View
        className="h-2 w-4/5 rounded-full"
        style={{ backgroundColor: accent }}
      />
      <View className="h-1.5 w-2/3 rounded-full bg-ink/15" />
      <View className="h-1.5 w-1/3 rounded-full bg-ink/10" />
    </View>
  );
}

export default function ScanExamples() {
  const categoryColors = useCategoryColors();

  return (
    <View
      className="w-full rounded-[28px] border-2 border-ink bg-paper px-5 py-5"
      style={softShadow}
    >
      <View className="mb-2 flex-row items-center gap-2">
        <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
          Start here
        </Text>
      </View>
      <Text className="font-display text-[24px] leading-[28px] text-ink">
        <Text className="text-brand-ink">Items</Text> with deadlines will show up
        here.
      </Text>
      <View className="my-4 border-t-2 border-dashed border-line" />
      <Text className="mb-4 text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
        Examples of what Mochiku can read
      </Text>

      <View className="flex-row gap-3">
        {EXAMPLES.map((e) => {
          const category =
            CATEGORIES.find((c) => c.label === e.category) ?? CATEGORIES[0];
          const accent = categoryColors[category.label].fg;

          return (
            <View key={e.title} className="flex-1 gap-2.5">
              <MockPage accent={accent} index={e.index} />

              <View className="flex-row items-center gap-1.5">
                <Ionicons name={e.icon} size={12} color={accent} />
                <Text className="text-[11px] font-body-bold text-ink">
                  {e.title}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
