import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export type LibraryTab = "saved" | "drafts";

const TABS: { key: LibraryTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "saved", label: "Saved", icon: "albums-outline" },
  { key: "drafts", label: "Drafts", icon: "hourglass-outline" },
];

/** Segmented control designed for the dark editorial header. */
export default function LibrarySubnav({
  tab,
  onChange,
  counts,
}: {
  tab: LibraryTab;
  onChange: (tab: LibraryTab) => void;
  counts: Record<LibraryTab, number>;
}) {
  const reduceMotion = useReducedMotion();

  const [trackWidth, setTrackWidth] = useState(0);
  const index = TABS.findIndex((t) => t.key === tab);
  const progress = useSharedValue(index < 0 ? 0 : index);
  const pillWidth = trackWidth > 0 ? (trackWidth - 8) / TABS.length : 0;

  useEffect(() => {
    const next = Math.max(0, index);
    progress.value = reduceMotion
      ? next
      : withSpring(next, { damping: 18, stiffness: 240, mass: 0.7 });
  }, [index, progress, reduceMotion]);

  const pillStyle = useAnimatedStyle(() => ({
    width: pillWidth,
    transform: [{ translateX: progress.value * pillWidth }],
  }));

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width)}
      className="flex-row items-center rounded-2xl border-2 border-white/20 bg-white/10 p-1"
    >
      {pillWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          className="absolute left-1 top-1 bottom-1 rounded-xl bg-brand"
          style={pillStyle}
        />
      )}
      {TABS.map(({ key, label, icon }) => {
        const active = tab === key;
        const count = counts[key] ?? 0;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(key)}
            className="h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl"
          >
            <Ionicons
              name={icon}
              size={14}
              color={active ? "#18131D" : "rgba(255,246,232,0.7)"}
            />
            <Text
              className="text-sm font-body-bold"
              style={{ color: active ? "#18131D" : "rgba(255,246,232,0.85)" }}
            >
              {label}
            </Text>
            {count > 0 && (
              <View
                className="h-[18px] min-w-[18px] items-center justify-center rounded-full px-1"
                style={{
                  backgroundColor: active
                    ? "rgba(24,19,29,0.16)"
                    : "rgba(255,255,255,0.14)",
                }}
              >
                <Text
                  className="text-[10px] font-body-bold"
                  style={{
                    color: active ? "#18131D" : "rgba(255,246,232,0.85)",
                  }}
                >
                  {count}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
