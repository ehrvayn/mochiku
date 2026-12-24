import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hardShadow, softShadow } from "../constants/tones";
import Mochiku from "./Mochiku";
import PressableScale from "./ui/PressableScale";

type AllowAccessProps = {
  onAllow: () => void;
};

function PermissionRow({
  icon,
  title,
  body,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}) {
  return (
    <View
      className="flex-row items-center gap-3 rounded-[22px] border-2 border-ink bg-paper p-3.5"
      style={softShadow}
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-brand">
        <Ionicons name={icon} size={20} color="#18131D" />
      </View>
      <View className="flex-1">
        <Text className="font-heading text-base text-ink">{title}</Text>
        <Text className="mt-0.5 text-xs font-body-medium leading-snug text-ink-soft">
          {body}
        </Text>
      </View>
    </View>
  );
}

/**
 * Shared camera + notification permission prompt. Used by the camera screen's
 * permission fallback; owns its own safe area and layout.
 */
export function AllowAccess({ onAllow }: AllowAccessProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-cream"
      style={{
        paddingTop: insets.top + 18,
        paddingBottom: insets.bottom + 20,
      }}
    >
      <View className="px-6">
        <View className="mb-2 flex-row items-center gap-2">
            <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
            Before we start
          </Text>
        </View>
        <Text className="font-display text-[38px] leading-[42px] text-ink">
          Let Mochiku see{"\n"}and remind you.
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 22,
          paddingBottom: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center">
          <View className="relative h-[132px] w-[112px] items-center justify-center">
            <View className="absolute h-[96px] w-[96px] rounded-full border-2 border-ink bg-brand" />
            <Mochiku mood="worried" height={132} width={112} />
          </View>
          <View className="-ml-1 flex-1">
            <View
              className="relative rounded-[24px] border-2 border-night bg-night p-4"
              style={softShadow}
            >
              <Text className="text-[15px] font-heading leading-snug text-white">
                mochiku needs your camera to scan your images, and notifications
                to remind you before something&apos;s due.
              </Text>
              <View className="absolute -left-[9px] top-8 h-4 w-4 rotate-45 bg-night" />
            </View>
          </View>
        </View>

        <View className="mt-6 gap-3">
          <PermissionRow
            icon="camera-outline"
            title="Camera"
            body="Reads bills, receipts, and forms you snap."
          />
          <PermissionRow
            icon="notifications-outline"
            title="Reminders"
            body="Nudges you the day before and on the due date."
          />
        </View>
      </ScrollView>

      <View className="px-6">
        <PressableScale
          scaleTo={0.97}
          onPress={onAllow}
          accessibilityRole="button"
          containerClassName="w-full"
          className="flex-row items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brand py-4"
          style={hardShadow}
        >
          <Text className="font-heading text-base text-night">Allow access</Text>
          <Ionicons name="arrow-forward" size={18} color="#18131D" />
        </PressableScale>
      </View>
    </View>
  );
}
