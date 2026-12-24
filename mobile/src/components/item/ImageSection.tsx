import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Image, Modal, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { softShadow } from "../../constants/tones";
import PressableScale from "../ui/PressableScale";

export default function ImageSection({ uri }: { uri: string }) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const resetZoom = () => {
    scale.value = 1;
    savedScale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
  };

  const animateTo = (value: number) =>
    reduceMotion ? value : withTiming(value, { duration: 180 });

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.max(1, savedScale.value * e.scale);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (scale.value > 1) {
        translateX.value = savedTranslateX.value + e.translationX;
        translateY.value = savedTranslateY.value + e.translationY;
      }
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = animateTo(1);
        savedScale.value = 1;
        translateX.value = animateTo(0);
        translateY.value = animateTo(0);
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        scale.value = animateTo(2.5);
        savedScale.value = 2.5;
      }
    });

  const gestures = Gesture.Simultaneous(
    pinch,
    Gesture.Simultaneous(pan, doubleTap),
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <>
      <PressableScale
        scaleTo={0.985}
        accessibilityRole="button"
        accessibilityLabel="Snap preview. Tap to zoom."
        onPress={() => {
          resetZoom();
          setOpen(true);
        }}
        className="relative rounded-[28px] border-2 border-ink bg-paper p-2"
        style={softShadow}
      >
        <Image
          className="h-80 w-full rounded-[20px] bg-cream"
          source={{ uri }}
          resizeMode="contain"
        />
        <View className="absolute left-4 top-4 rounded-full border border-white/20 bg-night/85 px-3 py-1.5">
          <Text className="text-[10px] font-body-bold uppercase tracking-widest text-white">
            Original snap
          </Text>
        </View>
        <View className="absolute bottom-4 right-4 flex-row items-center gap-1.5 rounded-full border border-white/20 bg-night/85 px-3 py-1.5">
          <Ionicons name="expand-outline" size={13} color="#FFF6E8" />
          <Text className="text-xs font-body-bold text-white">Tap to zoom</Text>
        </View>
      </PressableScale>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View className="flex-1 items-center justify-center overflow-hidden bg-night">
            <GestureDetector gesture={gestures}>
              <View className="h-full w-full items-center justify-center">
                <Animated.Image
                  source={{ uri }}
                  resizeMode="contain"
                  style={[{ width: "100%", height: "100%" }, animatedStyle]}
                />
              </View>
            </GestureDetector>

            <View
              pointerEvents="box-none"
              className="absolute left-0 right-0 flex-row items-center justify-between px-5"
              style={{ top: insets.top + 12 }}
            >
              <View className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2">
                <Text className="text-[10px] font-body-bold uppercase tracking-widest text-white">
                  Pinch or double tap
                </Text>
              </View>
              <PressableScale
                scaleTo={0.9}
                onPress={() => setOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close image preview"
                className="h-11 w-11 items-center justify-center rounded-full border-2 border-white/25 bg-white/10"
              >
                <Ionicons name="close" size={22} color="#FFF6E8" />
              </PressableScale>
            </View>
          </View>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
