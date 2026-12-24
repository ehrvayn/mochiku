import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { Stack } from "expo-router";
import { ReactNode, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hardShadow, softShadow } from "../../constants/tones";
import { useThemeColor } from "../../theme";
import Mochiku, { Mood } from "../Mochiku";
import PressableScale from "../ui/PressableScale";
import Reveal from "../ui/Reveal";

function ProgressSegment({ lit }: { lit: boolean }) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(lit ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? lit
        ? 1
        : 0
      : withSpring(lit ? 1 : 0, { damping: 18, stiffness: 220, mass: 0.6 });
  }, [lit, progress, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    flex: 1,
    opacity: 0.18 + progress.value * 0.82,
    transform: [{ scaleY: 1 + progress.value * 0.35 }],
  }));

  return <Animated.View className="h-1.5 rounded-full bg-brand" style={style} />;
}

type OnboardingShellProps = {
  step: number;
  total: number;
  mood: Mood;
  say: string;
  children?: ReactNode;
  ctaLabel: string;
  onCta: () => void;
  ctaDisabled?: boolean;
  loading?: boolean;
  onBack?: () => void;
};

export function OnboardingShell({
  step,
  total,
  mood,
  say,
  children,
  ctaLabel,
  onCta,
  ctaDisabled = false,
  loading = false,
  onBack,
}: OnboardingShellProps) {
  const insets = useSafeAreaInsets();
  const ink = useThemeColor("ink", "#1F1828");
  const disabled = ctaDisabled || loading;

  return (
    <View className="flex-1 bg-cream">
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingTop: insets.top + 16,
            paddingBottom: 24,
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center justify-between px-6">
            {onBack ? (
              <PressableScale
                scaleTo={0.9}
                onPress={onBack}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                className="h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-paper"
              >
                <Ionicons name="chevron-back" size={20} color={ink} />
              </PressableScale>
            ) : (
              <View className="h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-brand">
                <Text className="font-display text-lg leading-none text-night">
                  M
                </Text>
              </View>
            )}

            <View className="flex-row items-center gap-2 rounded-full border-2 border-ink bg-paper px-3.5 py-1.5">
              <View className="h-2 w-2 rounded-full bg-brand" />
              <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink">
                Step {step + 1} / {total}
              </Text>
            </View>
          </View>

          <Reveal variant="fade" duration={260} className="mt-8">
            <View className="flex-row items-center px-6">
              <View className="relative h-[142px] w-[124px] items-center justify-center">
                <View className="absolute h-[104px] w-[104px] rounded-full border-2 border-ink bg-brand" />
                <Mochiku mood={mood} height={142} width={124} />
              </View>

              <View className="-ml-2 flex-1 justify-center">
                <View
                  className="relative rounded-[24px] border-2 border-night bg-night p-4"
                  style={softShadow}
                >
                  <Text className="text-[15px] font-heading leading-snug text-white">
                    {say}
                  </Text>
                  <View className="absolute -left-[9px] top-8 h-4 w-4 rotate-45 bg-night" />
                </View>
              </View>
            </View>
          </Reveal>

          <View className="mt-7 flex-row gap-1.5 px-6">
            {Array.from({ length: total }).map((_, i) => (
              <ProgressSegment key={i} lit={i <= step} />
            ))}
          </View>

          <Reveal delay={90} className="flex-1 px-6">
            {children}
          </Reveal>
        </ScrollView>

        <Animated.View
          className="px-6"
          style={{ paddingBottom: insets.bottom + 20 }}
          entering={FadeIn.duration(260)
            .delay(160)
            .reduceMotion(ReduceMotion.System)}
        >
          <PressableScale
            scaleTo={0.97}
            onPress={onCta}
            disabled={disabled}
            accessibilityRole="button"
            containerClassName="w-full"
            className={`flex-row items-center justify-center gap-2 rounded-2xl border-2 border-ink py-4 ${
              disabled ? "bg-brand-soft" : "bg-brand"
            }`}
            style={hardShadow}
          >
            <Text
              className={`font-heading text-base ${
                disabled ? "text-ink-faint" : "text-night"
              }`}
            >
              {loading ? "One moment..." : ctaLabel}
            </Text>
            {!loading && (
              <Ionicons
                name="arrow-forward"
                size={18}
                color={disabled ? "#6F657D" : "#18131D"}
              />
            )}
          </PressableScale>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
