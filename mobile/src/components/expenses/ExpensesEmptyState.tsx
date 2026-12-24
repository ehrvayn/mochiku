import { Text, View } from "react-native";
import Mochiku, { Mood } from "../Mochiku";
import Reveal from "../ui/Reveal";

export default function ExpensesEmptyState({
  title = "Nothing to add up yet",
  body = "Snap a bill or receipt and I'll keep the monthly total for you.",
  mood = "sleeping",
  compact = false,
}: {
  title?: string;
  body?: string;
  mood?: Mood;
  compact?: boolean;
}) {
  const size = compact ? 160 : 190;

  return (
    <Reveal variant="fade" duration={260}>
      <View className="items-center gap-3 px-10 pt-14">
        <View className="items-center justify-center rounded-full border-2 border-ink bg-brand-soft p-3">
          <Mochiku mood={mood} height={size} width={size} />
        </View>
        <View className="mt-2 flex-row items-center gap-2">
            <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
            All clear
          </Text>
        </View>
        <Text className="text-center font-display text-xl leading-7 text-ink">
          {title}
        </Text>
        <Text className="text-center text-sm font-body-medium text-ink-soft">
          {body}
        </Text>
      </View>
    </Reveal>
  );
}
