import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Modal, Text, View } from "react-native";
import Animated, {
  FadeIn,
  ReduceMotion,
  ZoomIn,
} from "react-native-reanimated";
import { hardShadow, softShadow } from "../../constants/tones";
import { useThemeColor } from "../../theme";
import PressableScale from "../ui/PressableScale";

type Props = {
  visible: boolean;
  marking: boolean;
  count: number;
  /** Shown instead of the generic copy when exactly one item is selected. */
  title?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function MarkAsDoneModal({
  visible,
  marking,
  count,
  title,
  onCancel,
  onConfirm,
}: Props) {
  const plural = count > 1;
  const calmInk = useThemeColor("calm-ink", "#157054");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={marking ? undefined : onCancel}
    >
      <View className="flex-1 items-center justify-center bg-black/60 px-6">
        <Animated.View
          key={visible ? "open" : "closed"}
          entering={ZoomIn.duration(220)
            .springify()
            .damping(18)
            .reduceMotion(ReduceMotion.System)}
          className="w-full items-center gap-4 rounded-[28px] border-2 border-ink bg-paper p-6"
          style={softShadow}
        >
          <Animated.View
            entering={FadeIn.duration(260)
              .delay(60)
              .reduceMotion(ReduceMotion.System)}
            className="h-16 w-16 items-center justify-center rounded-2xl border-2 border-ink bg-calm-soft"
            style={{ transform: [{ rotate: "4deg" }] }}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={26}
              color={calmInk}
            />
          </Animated.View>

          <View className="items-center gap-2">
            <Text className="text-center font-display text-[24px] leading-8 text-ink">
              {plural ? `Mark ${count} items as done?` : "Mark as done?"}
            </Text>
            {!plural && !!title && (
              <Text className="text-center text-sm font-heading text-ink-soft">
                &quot;{title}&quot;
              </Text>
            )}
            <Text className="text-center text-sm font-body-medium leading-relaxed text-ink-soft">
              {plural
                ? "They will leave your schedule list and stop reminding you."
                : "It will leave your schedule list and stop reminding you."}
            </Text>
          </View>

          <View className="mt-1 w-full flex-row gap-3">
            <PressableScale
              scaleTo={0.96}
              disabled={marking}
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityState={{ disabled: marking }}
              containerClassName="flex-1"
              className="h-12 items-center justify-center rounded-full border-2 border-ink bg-cream"
            >
              <Text className="font-heading text-base text-ink">Cancel</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.96}
              disabled={marking}
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityState={{ disabled: marking, busy: marking }}
              containerClassName="flex-1"
              className="h-12 flex-row items-center justify-center rounded-full border-2 border-ink bg-calm"
              style={hardShadow}
            >
              {marking ? (
                <ActivityIndicator color="#18131D" />
              ) : (
                <Text className="font-heading text-base text-night">
                  Mark as done
                </Text>
              )}
            </PressableScale>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
