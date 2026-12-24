import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Storage from "expo-sqlite/kv-store";
import { useEffect, useRef, useState } from "react";
import { savePhotoPermanently } from "../services/photos";
import { getUploadMessage, uploadPhoto, warmServer } from "../services/upload";
import { getActiveCooldown, getCooldownMessage } from "../services/cooldown";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AllowAccess } from "../components/AllowAccess";
import Mochiku, { Mood } from "../components/Mochiku";
import { insertItem, saveExtractedData } from "../db/items";
import {
  CameraType,
  CameraView,
  FlashMode,
  useCameraPermissions,
} from "expo-camera";
import {
  ActivityIndicator,
  Animated,
  AppState,
  Linking,
  Text,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import PressableScale from "../components/ui/PressableScale";
import Reveal from "../components/ui/Reveal";

import {
  getNotificationPermissionStatus,
  registerForNotificationsAsync,
  syncReminders,
} from "../services/notifications";
import { useThemeColor } from "../theme";

type Status = "idle" | "processing" | "done" | "error";
type ActiveStatus = Exclude<Status, "idle">;
type NotifStatus = "granted" | "denied" | "undetermined";

const ASKED_KEY = "access_asked";

const STATUS_COPY: Record<ActiveStatus, string> = {
  processing: "Reading your photo...",
  done: "Saved to your library",
  error: "Saved to drafts",
};

const STATUS_MOOD: Record<ActiveStatus, Mood> = {
  processing: "thinking",
  done: "happy",
  error: "worried",
};

const SNAP_COOLDOWN_MS = 3000;

const ZOOM_STEPS = [
  { label: "1x", value: 0 },
  { label: "2x", value: 0.15 },
  { label: "3x", value: 0.3 },
];

function Corner({ className }: { className: string }) {
  return <View className={`absolute w-9 h-9 border-brand ${className}`} />;
}

function StatusPopup({
  status,
  message,
}: {
  status: ActiveStatus;
  message: string;
}) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReducedMotion();
  const brand = useThemeColor("brand", "#FF8A4C");
  const calmInk = useThemeColor("calm-ink", "#1F8A6B");
  const soonInk = useThemeColor("soon-ink", "#9A6400");

  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(1);
      opacity.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scale, opacity, reduceMotion]);

  const busy = status === "processing";

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(15,14,19,0.55)",
        opacity,
      }}
    >
      <Animated.View
        style={{ alignItems: "center", gap: 12, transform: [{ scale }] }}
      >
        <Mochiku mood={STATUS_MOOD[status]} height={200} width={140} />

        <View className="max-w-[310px] flex-row items-center gap-2 rounded-[22px] border-2 border-ink bg-paper px-5 py-3.5">
          {busy && <ActivityIndicator size="small" color={brand} />}
          {status === "done" && (
            <Ionicons name="checkmark-circle" size={20} color={calmInk} />
          )}
          {status === "error" && (
            <Ionicons name="alert-circle" size={20} color={soonInk} />
          )}
          <Text className="flex-shrink text-center text-sm font-body-bold text-ink">
            {status === "error" && message ? message : STATUS_COPY[status]}
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const brandTint = useThemeColor("brand", "#FF8A4C");
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [notifStatus, setNotifStatus] = useState<NotifStatus | null>(null);
  const [asked, setAsked] = useState(
    () => Storage.getItemSync(ASKED_KEY) === "1",
  );
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState("");
  const [zoom, setZoom] = useState(0);
  const [cooling, setCooling] = useState(false);
  const zoomStart = useRef(0);
  const latestCapture = useRef(0);

  const pinch = Gesture.Pinch()
    .runOnJS(true)
    .onStart(() => {
      zoomStart.current = zoom;
    })
    .onUpdate((e) => {
      const next = zoomStart.current + (e.scale - 1) * 0.5;
      setZoom(Math.min(1, Math.max(0, next)));
    });

  useEffect(() => {
    getNotificationPermissionStatus().then(setNotifStatus);
    warmServer();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        getPermission();
        warmServer();
        getNotificationPermissionStatus().then((s) => {
          setNotifStatus(s);
          if (s === "granted") syncReminders();
        });
      }
    });
    return () => sub.remove();
  }, [getPermission]);

  const handleAllowAll = async () => {
    const cam = await requestPermission();
    await registerForNotificationsAsync();
    const notif = await getNotificationPermissionStatus();
    setNotifStatus(notif);
    if (notif === "granted") syncReminders();
    Storage.setItemSync(ASKED_KEY, "1");
    setAsked(true);
    if (!cam.granted && !cam.canAskAgain) Linking.openSettings();
  };

  if (!permission || notifStatus === null) {
    return (
      <View className="flex-1 bg-night">
        <StatusBar style="light" />
        <Stack.Screen options={{ headerShown: false }} />
      </View>
    );
  }

  if (!permission.granted || (!asked && notifStatus !== "granted")) {
    return (
      <View className="flex-1 bg-cream">
        <StatusBar style="dark" />
        <Stack.Screen options={{ headerShown: false }} />
        <AllowAccess onAllow={handleAllowAll} />
      </View>
    );
  }

  const busy = status === "processing";
  const locked = cooling;

  const finishCapture = (id: number) => {
    setTimeout(() => {
      setStatus((s) => (id === latestCapture.current ? "idle" : s));
    }, 2500);
  };

  const processPhoto = async (uri: string) => {
    const cooldown = getActiveCooldown();

    const permanentUri = savePhotoPermanently(uri);
    const itemId = await insertItem(permanentUri);
    const captureId = ++latestCapture.current;
    setErrorText("");

    if (cooldown) {
      setErrorText(getCooldownMessage(cooldown.code, cooldown.remaining));
      setStatus("error");
      finishCapture(captureId);
      return;
    }

    setStatus("processing");

    warmServer();

    try {
      const result = await uploadPhoto(permanentUri);

      if (!result.ok) {
        setErrorText("Couldn't read that photo. Saved to drafts.");
        setStatus("error");
        finishCapture(captureId);
        return;
      }

      await saveExtractedData(itemId, result.extracted);
      await syncReminders();
      setStatus("done");
    } catch (error) {
      const nowCooling = getActiveCooldown();
      setErrorText(
        nowCooling
          ? getCooldownMessage(nowCooling.code, nowCooling.remaining)
          : getUploadMessage(error),
      );
      setStatus("error");
    } finally {
      finishCapture(captureId);
    }
  };

  const snap = async () => {
    if (locked) return;
    setCooling(true);
    setTimeout(() => setCooling(false), SNAP_COOLDOWN_MS);

    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
    if (!photo) return;
    await processPhoto(photo.uri);
  };

  const pickFromGallery = async () => {
    if (locked) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (result.canceled) return;
    await processPhoto(result.assets[0].uri);
  };

  const flip = () => {
    setZoom(0);
    setFacing(facing === "back" ? "front" : "back");
  };

  return (
    <View className="flex-1 bg-night">
      <StatusBar style="light" />
      <Stack.Screen options={{ headerShown: false }} />

      <GestureDetector gesture={pinch}>
        <View style={{ flex: 1 }}>
          <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            facing={facing}
            flash={flash}
            zoom={zoom}
          />
        </View>
      </GestureDetector>

      <View
        pointerEvents="box-none"
        className="absolute inset-0"
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <Reveal variant="fade" duration={240}>
          <View className="flex-row items-center justify-between px-5">
            <PressableScale
              scaleTo={0.9}
              onPress={() => setFlash(flash === "off" ? "on" : "off")}
              accessibilityRole="button"
              accessibilityLabel={
                flash === "on" ? "Turn flash off" : "Turn flash on"
              }
              className={`h-12 w-12 items-center justify-center rounded-full border-2 ${
                flash === "on"
                  ? "border-night bg-brand"
                  : "border-white/30 bg-black/50"
              }`}
            >
              <Ionicons
                name={flash === "on" ? "flash" : "flash-off"}
                size={19}
                color={flash === "on" ? "#18131D" : "#FFF6E8"}
              />
            </PressableScale>

            <View
              accessible={false}
              className="flex-row items-center gap-2 rounded-full border-2 border-night bg-brand px-4 py-2"
            >
              <View className="h-2 w-2 rounded-full bg-night" />
              <Text className="font-display text-xs uppercase tracking-widest text-night">
                Mochiku
              </Text>
            </View>

            <PressableScale
              scaleTo={0.9}
              onPress={() => router.push("/library")}
              accessibilityRole="button"
              accessibilityLabel="Open library"
              className="h-12 w-12 items-center justify-center rounded-full border-2 border-white/30 bg-black/50"
            >
              <Ionicons name="albums-outline" size={20} color="#FFF6E8" />
            </PressableScale>
          </View>
        </Reveal>

        <View
          pointerEvents="none"
          className="flex-1 items-center justify-center px-8"
        >
          <Reveal
            variant="zoom"
            delay={80}
            className="flex items-center justify-center w-full"
          >
            <View className="aspect-[3/4] w-full max-h-[70%]">
              <Corner className="left-0 top-0 rounded-tl-2xl border-l-4 border-t-4" />
              <Corner className="right-0 top-0 rounded-tr-2xl border-r-4 border-t-4" />
              <Corner className="bottom-0 left-0 rounded-bl-2xl border-b-4 border-l-4" />
              <Corner className="bottom-0 right-0 rounded-br-2xl border-b-4 border-r-4" />
            </View>
          </Reveal>

          <View className="mt-5 h-10 items-center justify-center">
            {status === "idle" && (
              <View className="rounded-full border border-white/25 bg-black/50 px-4 py-2">
                <Text className="text-xs font-body-bold text-white/90">
                  Fit the document inside the frame
                </Text>
              </View>
            )}
          </View>
        </View>

        <Reveal variant="down" delay={120}>
          <View className="mb-5 flex-row justify-center gap-2">
            {ZOOM_STEPS.map((z) => {
              const active = Math.abs(zoom - z.value) < 0.07;
              return (
                <PressableScale
                  key={z.label}
                  scaleTo={0.88}
                  onPress={() => setZoom(z.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Zoom ${z.label}`}
                  className={`h-10 w-12 items-center justify-center rounded-full border-2 ${
                    active
                      ? "border-night bg-brand"
                      : "border-white/30 bg-black/50"
                  }`}
                >
                  <Text
                    className={`text-sm font-body-bold ${
                      active ? "text-night" : "text-white"
                    }`}
                  >
                    {z.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>

          <View className="flex-row items-center justify-between px-8">
            <PressableScale
              scaleTo={0.9}
              disabled={locked}
              onPress={pickFromGallery}
              accessibilityRole="button"
              accessibilityLabel="Pick from gallery"
              className="h-14 w-14 items-center justify-center rounded-full border-2 border-white/30 bg-black/50"
            >
              <Ionicons name="images-outline" size={22} color="#FFF6E8" />
            </PressableScale>

            <PressableScale
              scaleTo={0.9}
              disabled={locked}
              onPress={snap}
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              accessibilityState={{ disabled: locked, busy }}
              className="h-[86px] w-[86px] items-center justify-center rounded-full border-4 border-white bg-black/40"
            >
              <View
                className={`h-[66px] w-[66px] items-center justify-center rounded-full border-2 border-night ${
                  locked ? "bg-brand/50" : "bg-brand"
                }`}
              >
                {busy ? (
                  <ActivityIndicator color="#18131D" />
                ) : (
                  <Ionicons name="camera" size={28} color="#18131D" />
                )}
              </View>
            </PressableScale>

            <PressableScale
              scaleTo={0.9}
              onPress={flip}
              accessibilityRole="button"
              accessibilityLabel="Flip camera"
              className="h-14 w-14 items-center justify-center rounded-full border-2 border-white/30 bg-black/50"
            >
              <Ionicons
                name="camera-reverse-outline"
                size={24}
                color="#FFF6E8"
              />
            </PressableScale>
          </View>
        </Reveal>
      </View>

      {status !== "idle" && <StatusPopup status={status} message={errorText} />}
    </View>
  );
}
