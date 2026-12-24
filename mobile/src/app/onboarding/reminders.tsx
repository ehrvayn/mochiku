import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { Platform, Text, View } from "react-native";
import { OnboardingShell } from "../../components/onboarding/OnboardingShell";
import PressableScale from "../../components/ui/PressableScale";
import { updateUser } from "../../db/user";
import { softShadow } from "../../constants/tones";

function toHHMM(date: Date) {
  const h = `${date.getHours()}`.padStart(2, "0");
  const m = `${date.getMinutes()}`.padStart(2, "0");
  return `${h}:${m}`;
}

export default function Reminders() {
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(9, 0, 0, 0);
    return d;
  });
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleValueChange = (_event: unknown, selected: Date) => {
    if (Platform.OS === "android") setShowAndroidPicker(false);
    setTime(selected);
  };

  const handleDismiss = () => {
    if (Platform.OS === "android") setShowAndroidPicker(false);
  };

  const handleContinue = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateUser({ reminder_time: toHHMM(time) });
      router.push("/onboarding/permissions");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OnboardingShell
        step={2}
        total={4}
        mood="thinking"
        say="When something has a deadline, I'll nudge you the day before and on the day itself, until it's handled. What time should I reach you?"
        ctaLabel="Continue"
        onCta={handleContinue}
        loading={saving}
        onBack={() => router.back()}
      >
        <View className="mt-8">
          <Text className="mb-2 text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
            Reminder time
          </Text>

          <PressableScale
            scaleTo={0.98}
            onPress={() => setShowAndroidPicker(true)}
            accessibilityRole="button"
            accessibilityLabel="Change reminder time"
            className="flex-row items-center justify-between rounded-2xl border-2 border-ink bg-paper px-4 py-4"
            style={softShadow}
          >
            {Platform.OS === "ios" ? (
              <DateTimePicker
                value={time}
                mode="time"
                display="compact"
                onValueChange={handleValueChange}
                onDismiss={handleDismiss}
                style={{ alignSelf: "flex-start" }}
              />
            ) : (
              <View>
                <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
                  Daily nudge
                </Text>
                <Text className="font-display text-3xl leading-tight text-ink">
                  {time.toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </Text>
              </View>
            )}
            <View className="h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-brand">
              <Ionicons name="time-outline" size={20} color="#18131D" />
            </View>
          </PressableScale>

          <Text className="mt-3 text-xs font-body-medium leading-relaxed text-ink-faint">
            You can change this later in Settings.
          </Text>

          {Platform.OS !== "ios" && showAndroidPicker && (
            <DateTimePicker
              value={time}
              mode="time"
              onValueChange={handleValueChange}
              onDismiss={handleDismiss}
            />
          )}
        </View>
      </OnboardingShell>
    </>
  );
}
