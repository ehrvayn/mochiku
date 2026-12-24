import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  ReduceMotion,
  SlideInDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { softShadow } from "../../constants/tones";
import { useThemeColor } from "../../theme";
import PressableScale from "../ui/PressableScale";

type BusyAction = "save" | "delete" | null;

type Props = {
  title: string;
  canEdit: boolean;
  busyAction: BusyAction;
  onEdit: () => void;
  onExport: () => void;
  onDelete: () => void;
  /** Icon colour for the trigger, so it reads on dark headers. */
  tint?: string;
};

type MenuRowProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  danger?: boolean;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

function MenuRow({
  icon,
  label,
  danger = false,
  loading = false,
  disabled = false,
  onPress,
}: MenuRowProps) {
  const inkSoft = useThemeColor("ink-soft", "#5C5269");

  return (
    <PressableScale
      scaleTo={0.98}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      containerClassName="mb-2"
      className={`flex-row items-center gap-3 rounded-2xl border-2 border-ink px-3 py-3 ${
        danger ? "bg-urgent" : "bg-cream"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <View className="h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-brand">
        {loading ? (
          <ActivityIndicator size="small" color="#18131D" />
        ) : (
          <Ionicons name={icon} size={19} color="#18131D" />
        )}
      </View>
      <Text
        className={`flex-1 text-[15px] font-heading ${
          danger ? "text-night" : "text-ink"
        }`}
      >
        {label}
      </Text>
      <Ionicons
        name="chevron-forward"
        size={17}
        color={danger ? "#18131D" : inkSoft}
      />
    </PressableScale>
  );
}

export default function ItemActionsMenu({
  title,
  canEdit,
  busyAction,
  onEdit,
  onExport,
  onDelete,
  tint,
}: Props) {
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const ink = useThemeColor("ink", "#1F1828");
  const triggerColor = tint ?? ink;

  const close = () => setVisible(false);

  const run = (action: () => void) => {
    close();
    setTimeout(action, 250);
  };

  const busy = busyAction !== null;

  return (
    <>
      <PressableScale
        scaleTo={0.88}
        disabled={busy}
        onPress={() => setVisible(true)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Item actions"
        className="p-1.5"
      >
        {busy ? (
          <ActivityIndicator size="small" color={triggerColor} />
        ) : (
          <Ionicons name="menu-outline" size={26} color={triggerColor} />
        )}
      </PressableScale>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <View className="flex-1 justify-end bg-black/55">
          <Pressable className="flex-1" onPress={close} />

          <Animated.View
            key={visible ? "open" : "closed"}
            entering={FadeIn.duration(100).reduceMotion(ReduceMotion.System)}
            className="rounded-t-[30px] border-t-2 border-ink bg-paper px-4 pt-3"
            style={[{ paddingBottom: insets.bottom + 16 }, softShadow]}
          >
            <Animated.View
              entering={SlideInDown.springify()
                .damping(20)
                .stiffness(220)
                .reduceMotion(ReduceMotion.System)}
            >
              <View className="mb-4 h-1 w-10 self-center rounded-full bg-ink/20" />

              <View className="mb-3 flex-row items-center gap-2 px-1">
                        <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
                  Item actions
                </Text>
              </View>
              <Text
                className="mb-4 px-1 font-display text-[22px] leading-7 text-ink"
                numberOfLines={1}
              >
                {title}
              </Text>

              {canEdit && (
                <MenuRow
                  icon="pencil-outline"
                  label="Edit item"
                  loading={busyAction === "save"}
                  disabled={busy}
                  onPress={() => run(onEdit)}
                />
              )}

              <MenuRow
                icon="share-outline"
                label="Export and share"
                disabled={busy}
                onPress={() => run(onExport)}
              />

              <MenuRow
                icon="trash-outline"
                label={busyAction === "delete" ? "Deleting..." : "Delete item"}
                danger
                loading={busyAction === "delete"}
                disabled={busy}
                onPress={() => run(onDelete)}
              />

              <PressableScale
                scaleTo={0.97}
                disabled={busy}
                onPress={close}
                accessibilityRole="button"
                containerClassName="mt-1"
                className="items-center rounded-2xl border-2 border-ink bg-paper py-3.5"
              >
                <Text className="text-base font-body-bold text-ink">Cancel</Text>
              </PressableScale>

              <View className="h-1" />
            </Animated.View>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}
