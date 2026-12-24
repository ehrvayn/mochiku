import { router, Stack } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { OnboardingShell } from "../../components/onboarding/OnboardingShell";
import { updateUser } from "../../db/user";
import { softShadow } from "../../constants/tones";
import { useThemeColor } from "../../theme";

export default function Name() {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const inkFaint = useThemeColor("ink-faint", "#6F657D");

  const trimmed = name.trim();
  const canContinue = trimmed.length > 0 && !saving;

  const handleContinue = async () => {
    if (!canContinue) return;
    setSaving(true);
    try {
      await updateUser({ name: trimmed });
      router.push("/onboarding/reminders");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OnboardingShell
        step={1}
        total={4}
        mood="idle"
        say="What should I call you? I'll use your name so a reminder feels like a nudge from a friend, not a stranger."
        ctaLabel="Continue"
        onCta={handleContinue}
        ctaDisabled={!canContinue}
        loading={saving}
        onBack={() => router.back()}
      >
        <View className="mt-8">
          <Text className="mb-2 text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
            Your name
          </Text>
          <TextInput
            className="rounded-2xl border-2 border-ink bg-paper px-4 py-4 text-lg font-heading text-ink"
            style={softShadow}
            value={name}
            onChangeText={setName}
            placeholder="Type your name"
            placeholderTextColor={inkFaint}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={handleContinue}
            maxLength={40}
            accessibilityLabel="Your name"
          />
        </View>
      </OnboardingShell>
    </>
  );
}
