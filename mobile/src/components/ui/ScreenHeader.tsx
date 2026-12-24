import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PressableScale from "./PressableScale";
import Reveal from "./Reveal";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
  children?: ReactNode;
  /** Extra bottom padding for headers that host a segmented control. */
  bottomClassName?: string;
};

/**
 * Editorial screen header: deep ink slab, oversized display title, orange
 * kicker and a rising-sun ring motif on the right edge.
 */
export default function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  right,
  onBack,
  children,
  bottomClassName = "pb-5",
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="relative overflow-hidden rounded-b-[36px] border-b-[3px] border-brand bg-night"
      style={{ paddingTop: insets.top + 16 }}
    >
      <View
        pointerEvents="none"
        className="absolute -right-14 -top-10 h-48 w-48 rounded-full border-[22px] border-brand/25"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-8 right-28 h-16 w-16 rounded-full bg-brand/15"
      />

      <View className={`px-5 ${bottomClassName}`}>
        {onBack && (
          <Reveal variant="fade" duration={200}>
            <PressableScale
              scaleTo={0.9}
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              containerClassName="mb-4 self-start"
              className="h-11 w-11 items-center justify-center rounded-full border-2 border-white/25 bg-white/10"
            >
              <Ionicons name="arrow-back" size={20} color="#FFF6E8" />
            </PressableScale>
          </Reveal>
        )}

        <Reveal variant="fade" duration={240} delay={onBack ? 40 : 0}>
          <View className="flex-row items-end justify-between gap-3">
            <View className="flex-1">
              <View className="mb-2 flex-row items-center gap-2">
                <Text className="text-[10px] font-body-bold uppercase tracking-widest text-white/70">
                  {eyebrow}
                </Text>
              </View>
              <Text
                className="font-display text-white"
                style={{ fontSize: 40, lineHeight: 42, letterSpacing: -0.8 }}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text className="mt-1.5 text-xs font-body-medium text-white/70">
                  {subtitle}
                </Text>
              ) : null}
            </View>
            {right}
          </View>
        </Reveal>
        {children}
      </View>
    </View>
  );
}
