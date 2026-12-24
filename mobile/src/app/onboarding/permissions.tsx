import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import Storage from "expo-sqlite/kv-store";
import { useState } from "react";
import { Text, View } from "react-native";
import { useCameraPermissions } from "expo-camera";
import { OnboardingShell } from "../../components/onboarding/OnboardingShell";
import { updateUser } from "../../db/user";
import { softShadow } from "../../constants/tones";
import {
  getNotificationPermissionStatus,
  registerForNotificationsAsync,
  syncReminders,
} from "../../services/notifications";

const ASKED_KEY = "access_asked";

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

export default function Permissions() {
  const [, requestPermission] = useCameraPermissions();
  const [granting, setGranting] = useState(false);

  const handleFinish = async () => {
    if (granting) return;
    setGranting(true);
    try {
      await requestPermission();
      await registerForNotificationsAsync();
      const notif = await getNotificationPermissionStatus();
      if (notif === "granted") syncReminders();

      Storage.setItemSync(ASKED_KEY, "1");
      await updateUser({ onboarding_completed: true });
      router.replace("/");
    } finally {
      setGranting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OnboardingShell
        step={3}
        total={4}
        mood="happy"
        say="Last thing, I need permission to snap photos and send reminders. Without them I can't do much."
        ctaLabel="Allow access"
        onCta={handleFinish}
        loading={granting}
      >
        <View className="mt-8 gap-3">
          <PermissionRow
            icon="camera-outline"
            title="Camera"
            body="Reads bills, receipts, and forms you snap."
          />
          <PermissionRow
            icon="notifications-outline"
            title="Notifications"
            body="Nudges you the day before and on the due date."
          />
          <Text className="mt-1 px-1 text-center text-xs font-body-medium leading-relaxed text-ink-faint">
            You can change this anytime in your device settings.
          </Text>
        </View>
      </OnboardingShell>
    </>
  );
}
