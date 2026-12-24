import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Text, View } from "react-native";
import { softShadow } from "../../constants/tones";
import { useThemeColor } from "../../theme";
import Mochiku, { Mood } from "../Mochiku";

function MascotBubble({
  mood,
  bubble,
  children,
}: {
  mood: Mood;
  bubble: string;
  children: ReactNode;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <Mochiku mood={mood} height={132} width={104} />
      <View className="flex-1 justify-center">
        <View
          className={`relative rounded-[24px] border-2 p-4 ${bubble}`}
          style={softShadow}
        >
          {children}
          <View
            className={`absolute -left-2 top-6 h-3.5 w-3.5 rotate-45 border-b-2 border-l-2 ${bubble
              .split(" ")
              .filter((c) => c.startsWith("border-"))
              .join(" ")}`}
          />
        </View>
      </View>
    </View>
  );
}

export default function ReviewBanner({
  labels = [],
  reviewing = false,
}: {
  labels?: string[];
  reviewing?: boolean;
}) {
  const soonInk = useThemeColor("soon-ink", "#845200");

  if (labels.length === 0) {
    if (!reviewing) return null;
    return (
      <MascotBubble mood="happy" bubble="border-ink bg-paper">
        <Text className="font-heading text-sm text-ink">
          Everything looks clear!
        </Text>
        <Text className="mt-0.5 text-xs font-body-medium text-ink-soft">
          Tap confirm to save it to your shelf.
        </Text>
      </MascotBubble>
    );
  }

  if (!reviewing) {
    return (
      <View className="flex-row items-center gap-3 rounded-[20px] border-2 border-soon-ink/40 bg-soon-soft p-4">
        <Ionicons name="help-circle" size={20} color={soonInk} />
        <Text className="flex-1 text-xs font-body-bold text-soon-ink">
          {labels.length}{" "}
          {labels.length === 1 ? "detail needs" : "details need"} a quick check
        </Text>
      </View>
    );
  }

  return (
    <MascotBubble mood="confused" bubble="border-soon-ink bg-soon-soft">
      <Text className="font-heading text-sm text-soon-ink">
        Please check {labels.length === 1 ? "this" : "these"} first
      </Text>
      <Text className="mb-2.5 text-xs font-body-medium text-soon-ink/85">
        I wasn&apos;t completely sure about {labels.length === 1 ? "it" : "them"}.
      </Text>
      <View className="flex-row flex-wrap gap-1.5">
        {labels.map((label, index) => (
          <View
            key={`${label}-${index}`}
            className="rounded-full border border-dashed border-soon-ink bg-paper px-2.5 py-1"
          >
            <Text className="text-[11px] font-body-bold text-soon-ink">
              {label}
            </Text>
          </View>
        ))}
      </View>
    </MascotBubble>
  );
}
