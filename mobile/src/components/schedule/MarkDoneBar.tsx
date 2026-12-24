import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  ReduceMotion,
} from "react-native-reanimated";
import { useThemeColor } from "../../theme";
import PressableScale from "../ui/PressableScale";

type Props = {
  selecting: boolean;
  pickedCount: number;
  allPicked: boolean;
  onExit: () => void;
  onToggleAll: () => void;
  onConfirm: () => void;
};

export default function MarkDoneBar({
  selecting,
  pickedCount,
  allPicked,
  onExit,
  onToggleAll,
  onConfirm,
}: Props) {
  const brandInk = useThemeColor("brand-ink", "#B03F0D");

  // Outside selection mode the bar has nothing to show. The long-press
  // hint used to live here as a standalone line between cards, which read as
  // an orphan; selection is now discovered by long-pressing a row.
  if (!selecting) return null;

  return (
    <Animated.View
      className="mb-4 px-5"
      entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutUp.duration(160).reduceMotion(ReduceMotion.System)}
    >
      <View className="gap-3 rounded-[26px] border-2 border-ink bg-paper px-4 py-3.5">
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <Text className="text-[10px] font-body-bold uppercase tracking-widest text-brand-ink">
              Selection mode
            </Text>
            <Text className="mt-0.5 text-base font-body-medium text-ink">
              {pickedCount === 0
                ? "Pick the items you're finished with"
                : `${pickedCount} ${pickedCount === 1 ? "deadline" : "deadlines"} picked`}
            </Text>
          </View>
          <PressableScale
            scaleTo={0.9}
            onPress={onExit}
            accessibilityRole="button"
            accessibilityLabel="Cancel marking as done"
            className="h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-cream"
          >
            <Ionicons name="close" size={18} color={brandInk} />
          </PressableScale>
        </View>

        <View className="flex-row items-center gap-2">
          <PressableScale
            scaleTo={0.95}
            onPress={onToggleAll}
            accessibilityRole="button"
            className="h-10 items-center justify-center rounded-full border-2 border-ink bg-cream px-4"
          >
            <Text className="text-sm font-body-bold text-ink">
              {allPicked ? "Clear" : "Select all"}
            </Text>
          </PressableScale>

          <PressableScale
            scaleTo={0.97}
            disabled={pickedCount === 0}
            onPress={onConfirm}
            accessibilityRole="button"
            accessibilityLabel="Mark selected as done"
            containerClassName="flex-1"
            className={`h-10 flex-row items-center justify-center gap-1.5 rounded-full border-2 border-ink ${
              pickedCount === 0 ? "bg-calm-soft" : "bg-calm"
            }`}
          >
            <Ionicons
              name="checkmark-done"
              size={17}
              color={pickedCount === 0 ? "#8E8499" : "#18131D"}
            />
            <Text
              className={`text-sm font-body-bold ${
                pickedCount === 0 ? "text-ink-faint" : "text-night"
              }`}
            >
              Mark as done
            </Text>
          </PressableScale>
        </View>
      </View>
    </Animated.View>
  );
}
