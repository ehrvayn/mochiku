import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Stack } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  updateUser,
  getUser,
  parseNotifyCategories,
} from "../db/user";
import CategoryFilterChips from "../components/settings/CategoryFilterChips";
import { isMascotLang, MASCOT_LANGS, type MascotLang } from "../constants/i18n";
import { softShadow } from "../constants/tones";
import { syncReminders } from "../services/notifications";
import { isDarkPreferred, storeAppearance, useThemeColor } from "../theme";
import {
  beginThemeToggleProbe,
  endThemeToggleProbe,
} from "../store/themeProbe";
import PressableScale from "../components/ui/PressableScale";
import Reveal from "../components/ui/Reveal";
import ScreenHeader from "../components/ui/ScreenHeader";

function parseHHMM(value: string | undefined) {
  const d = new Date();
  const [h, m] = (value ?? "09:00").split(":").map(Number);
  d.setHours(Number.isFinite(h) ? h : 9, Number.isFinite(m) ? m : 0, 0, 0);
  return d;
}

function toHHMM(date: Date) {
  const h = `${date.getHours()}`.padStart(2, "0");
  const m = `${date.getMinutes()}`.padStart(2, "0");
  return `${h}:${m}`;
}

type SettingsSnapshot = {
  time: Date;
  categories: Set<string> | null;
  lang: MascotLang;
};

function settingsKey(
  time: Date,
  categories: Set<string> | null,
  lang: MascotLang,
) {
  return [
    toHHMM(time),
    categories === null ? "all" : [...categories].sort().join(","),
    lang,
  ].join("|");
}

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <View className="mb-2 flex-row items-center gap-2">
      <Text className="text-[10px] font-body-bold uppercase tracking-widest text-brand-ink">
        {index} / {label}
      </Text>
    </View>
  );
}

export default function Settings() {
  const insets = useSafeAreaInsets();
  const [time, setTime] = useState(() => parseHHMM("09:00"));
  const [showPicker, setShowPicker] = useState(false);
  const [dark, setDark] = useState(isDarkPreferred);
  const [categories, setCategories] = useState<Set<string> | null>(null);
  const [lang, setLang] = useState<MascotLang>("en");
  const [name, setName] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const lastSaved = useRef<string | null>(null);
  const pending = useRef<SettingsSnapshot | null>(null);
  const saveQueue = useRef(Promise.resolve());
  const brandColor = useThemeColor("brand", "#FF7A33");
  const brandInk = useThemeColor("brand-ink", "#B03F0D");
  const lineColor = useThemeColor("line", "#E6D5BC");
  const inkFaint = useThemeColor("ink-faint", "#7A7088");

  const persist = useCallback((snapshot: SettingsSnapshot) => {
    const key = settingsKey(
      snapshot.time,
      snapshot.categories,
      snapshot.lang,
    );

    saveQueue.current = saveQueue.current.then(async () => {
      try {
        await updateUser({
          reminder_time: toHHMM(snapshot.time),
          notify_categories:
            snapshot.categories === null ? null : [...snapshot.categories],
          mascot_lang: snapshot.lang,
        });
        await syncReminders();
        lastSaved.current = key;
      } catch (error) {
        console.log("settings autosave failed:", error);
      }
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    getUser().then((user) => {
      if (cancelled || !user) return;

      const nextTime = parseHHMM(user.reminder_time);
      const nextCategories = parseNotifyCategories(user.notify_categories);
      const nextLang = isMascotLang(user.mascot_lang) ? user.mascot_lang : "en";

      setTime(nextTime);
      setCategories(nextCategories);
      setLang(nextLang);
      setName(user.name);
      lastSaved.current = settingsKey(nextTime, nextCategories, nextLang);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;

    const key = settingsKey(time, categories, lang);
    if (key === lastSaved.current) {
      pending.current = null;
      return;
    }

    pending.current = {
      time: new Date(time),
      categories,
      lang,
    };

    const timer = setTimeout(() => {
      const snapshot = pending.current;
      pending.current = null;
      if (snapshot) persist(snapshot);
    }, 300);

    return () => clearTimeout(timer);
  }, [loaded, time, categories, lang, persist]);

  useEffect(() => {
    return () => {
      const snapshot = pending.current;
      pending.current = null;
      if (snapshot) persist(snapshot);
    };
  }, [persist]);

  const handleValueChange = (_e: unknown, selected: Date) => {
    if (Platform.OS === "android") setShowPicker(false);
    setTime(selected);
  };

  const handleDismiss = () => {
    if (Platform.OS === "android") setShowPicker(false);
  };

  const handleDarkChange = (next: boolean) => {
    beginThemeToggleProbe(`settings -> ${next ? "dark" : "light"}`);
    setDark(next);
    storeAppearance(next ? "dark" : "light");
    endThemeToggleProbe();
  };

  const beginNameEdit = () => {
    setDraftName(name);
    setEditingName(true);
  };

  const cancelNameEdit = () => {
    setEditingName(false);
    setDraftName("");
  };

  const saveName = async () => {
    const next = draftName.trim();
    if (!next || savingName) return;

    setSavingName(true);
    try {
      await updateUser({ name: next });
      setName(next);
      setEditingName(false);
      setDraftName("");
    } catch (error) {
      console.log("rename failed:", error);
    } finally {
      setSavingName(false);
    }
  };

  return (
    <View className="flex-1 bg-cream">
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader
        eyebrow="Preferences"
        title="Settings"
        subtitle="How Mochiku should behave"
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 136,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Reveal className="mb-7">
          <SectionLabel index="01" label="Your name" />

          <View
            className="overflow-hidden rounded-[24px] border-2 border-ink bg-paper"
            style={softShadow}
          >
            {editingName ? (
              <View className="gap-3 px-4 py-4">
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={saveName}
                  placeholder="Your name"
                  placeholderTextColor={inkFaint}
                  maxLength={40}
                  accessibilityLabel="Your name"
                  className="rounded-xl border-2 border-ink bg-cream px-3.5 py-2.5 font-body-medium text-base text-ink"
                />
                <View className="flex-row gap-2">
                  <PressableScale
                    scaleTo={0.96}
                    onPress={cancelNameEdit}
                    accessibilityRole="button"
                    containerClassName="flex-1"
                    className="items-center rounded-full border-2 border-ink bg-cream py-2.5"
                  >
                    <Text className="font-body-bold text-sm text-ink">
                      Cancel
                    </Text>
                  </PressableScale>
                  <PressableScale
                    scaleTo={0.96}
                    disabled={!draftName.trim() || savingName}
                    onPress={saveName}
                    accessibilityRole="button"
                    containerClassName="flex-1"
                    className={`items-center rounded-full border-2 border-ink py-2.5 ${
                      !draftName.trim() || savingName ? "bg-brand-soft" : "bg-brand"
                    }`}
                  >
                    <Text
                      className={`font-body-bold text-sm ${
                        !draftName.trim() || savingName
                          ? "text-ink-faint"
                          : "text-night"
                      }`}
                    >
                      {savingName ? "Saving…" : "Save"}
                    </Text>
                  </PressableScale>
                </View>
              </View>
            ) : (
              <PressableScale
                scaleTo={0.985}
                onPress={beginNameEdit}
                accessibilityRole="button"
                accessibilityLabel={`Name, ${name || "not set"}. Tap to change.`}
                className="flex-row items-center justify-between px-4 py-4"
              >
                <View className="flex-row items-center gap-3">
                  <View className="h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-brand">
                    <Ionicons name="person-outline" size={18} color="#18131D" />
                  </View>
                  <View>
                    <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
                      Mochiku calls you
                    </Text>
                    <Text className="font-display text-lg text-ink">
                      {name || "Friend"}
                    </Text>
                  </View>
                </View>
                <View className="h-8 w-8 items-center justify-center rounded-full border-2 border-ink">
                  <Ionicons name="pencil-outline" size={14} color={brandInk} />
                </View>
              </PressableScale>
            )}
          </View>
        </Reveal>

        <Reveal delay={50} className="mb-7">
          <SectionLabel index="02" label="Appearance" />

          <View
            className="flex-row items-center justify-between rounded-[24px] border-2 border-ink bg-paper px-4 py-3.5"
            style={softShadow}
          >
            <View>
              <Text className="font-heading text-base text-ink">
                {dark ? "Night mode" : "Day mode"}
              </Text>
              <Text className="mt-0.5 text-xs font-body-medium text-ink-faint">
                {dark ? "Warm dark surfaces" : "Warm cream paper"}
              </Text>
            </View>
            <Switch
              value={dark}
              onValueChange={handleDarkChange}
              trackColor={{ false: lineColor, true: brandColor }}
              thumbColor="white"
              ios_backgroundColor={lineColor}
            />
          </View>
        </Reveal>

        <Reveal delay={90} className="mb-7">
          <SectionLabel index="03" label="Reminder time" />

          <PressableScale
            scaleTo={0.985}
            onPress={() => setShowPicker(true)}
            accessibilityRole="button"
            className="flex-row items-center justify-between rounded-[24px] border-2 border-ink bg-paper px-4 py-3.5"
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
                <Text className="font-display text-xl text-ink">
                  {time.toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </Text>
              </View>
            )}
            <View className="h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-brand-soft">
              <Ionicons name="time-outline" size={19} color={brandInk} />
            </View>
          </PressableScale>
        </Reveal>

        {Platform.OS !== "ios" && showPicker && (
          <DateTimePicker
            value={time}
            mode="time"
            is24Hour={false}
            onValueChange={handleValueChange}
            onDismiss={handleDismiss}
          />
        )}

        <Reveal delay={120} className="mb-7">
          <SectionLabel index="04" label="Remind me about" />
          <CategoryFilterChips
            selected={categories}
            onChange={(next) => {
              setCategories(next);
            }}
          />
        </Reveal>

        <Reveal delay={160} className="mb-7">
          <SectionLabel index="05" label="Mochiku's language" />
          <View
            className="mb-3 overflow-hidden rounded-[24px] border-2 border-ink bg-paper"
            style={softShadow}
          >
            {MASCOT_LANGS.map((l, i) => {
              const active = lang === l.code;
              return (
                <View key={l.code}>
                  {i > 0 && <View className="mx-4 h-0.5 bg-line" />}
                  <PressableScale
                    scaleTo={0.985}
                    onPress={() => {
                      setLang(l.code);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    className={`flex-row items-center justify-between px-4 py-3.5 ${
                      active ? "bg-brand-soft" : "bg-paper"
                    }`}
                  >
                    <Text
                      className={`font-heading text-base ${
                        active ? "text-ink" : "text-ink-soft"
                      }`}
                    >
                      {l.label}
                    </Text>
                    <View
                      className={`h-6 w-6 items-center justify-center rounded-full border-2 border-ink ${
                        active ? "bg-brand" : "bg-transparent"
                      }`}
                    >
                      {active && (
                        <Ionicons name="checkmark" size={14} color="#18131D" />
                      )}
                    </View>
                  </PressableScale>
                </View>
              );
            })}
          </View>
          <Text className="text-xs font-body-medium leading-relaxed text-ink-faint">
            This changes what Mochiku says when he greets you. The rest of the
            app stays in English.
          </Text>
        </Reveal>

        <View className="flex-row items-start gap-2 border-t-2 border-dashed border-line px-1 pt-5">
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={inkFaint}
            style={{ marginTop: 1 }}
          />
          <Text className="flex-1 text-xs font-body-medium leading-relaxed text-ink-faint">
            Everything Mochiku remembers stays on this device.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
