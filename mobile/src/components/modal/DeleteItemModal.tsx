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
  deleting: boolean;
  count?: number;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteItemModal({
  visible,
  deleting,
  count = 1,
  onCancel,
  onConfirm,
}: Props) {
  const plural = count > 1;
  const urgentInk = useThemeColor("urgent-ink", "#B0232D");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={deleting ? undefined : onCancel}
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
            className="h-16 w-16 items-center justify-center rounded-2xl border-2 border-ink bg-urgent-soft"
            style={{ transform: [{ rotate: "-4deg" }] }}
          >
            <Ionicons name="trash-outline" size={26} color={urgentInk} />
          </Animated.View>

          <View className="items-center gap-2">
            <Text className="text-center font-display text-[24px] leading-8 text-ink">
              {plural ? `Delete ${count} items?` : "Delete item?"}
            </Text>
            <Text className="text-center text-sm font-body-medium leading-relaxed text-ink-soft">
              {plural
                ? "These items and their details will be permanently removed. This can't be undone."
                : "This will permanently remove it and its details. This can't be undone."}
            </Text>
          </View>

          <View className="mt-1 w-full flex-row gap-3">
            <PressableScale
              scaleTo={0.96}
              disabled={deleting}
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityState={{ disabled: deleting }}
              containerClassName="flex-1"
              className="h-12 items-center justify-center rounded-full border-2 border-ink bg-cream"
            >
              <Text className="font-heading text-base text-ink">Cancel</Text>
            </PressableScale>

            <PressableScale
              scaleTo={0.96}
              disabled={deleting}
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityState={{ disabled: deleting, busy: deleting }}
              containerClassName="flex-1"
              className="h-12 flex-row items-center justify-center rounded-full border-2 border-ink bg-urgent"
              style={hardShadow}
            >
              {deleting ? (
                <ActivityIndicator color="#18131D" />
              ) : (
                <Text className="font-heading text-base text-night">Delete</Text>
              )}
            </PressableScale>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
