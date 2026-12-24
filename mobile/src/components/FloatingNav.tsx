import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hardShadow } from "../constants/tones";

const VISIBLE_ON = ["/schedule", "/library", "/expenses", "/settings"];

const ACTIVE_INK = "#18131D";

type NavGlyph =
  | { family: "ionicons"; name: keyof typeof Ionicons.glyphMap }
  | { family: "material"; name: keyof typeof MaterialCommunityIcons.glyphMap };

const ion = (name: keyof typeof Ionicons.glyphMap): NavGlyph => ({
  family: "ionicons",
  name,
});

// Ionicons has no peso glyph; MaterialCommunityIcons carries `currency-php`,
// which matches the Expenses tab better than a generic wallet.
const PESO: NavGlyph = { family: "material", name: "currency-php" };

function NavIcon({ glyph, color }: { glyph: NavGlyph; color: string }) {
  if (glyph.family === "material") {
    return <MaterialCommunityIcons name={glyph.name} size={22} color={color} />;
  }
  return <Ionicons name={glyph.name} size={22} color={color} />;
}

function NavItem({
  active,
  icon,
  label,
  onPress,
  idleColor,
}: {
  active: boolean;
  icon: NavGlyph;
  label: string;
  onPress: () => void;
  idleColor: string;
}) {
  const reduceMotion = useReducedMotion();
  const pressed = useSharedValue(0);
  const activeMix = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    activeMix.value = reduceMotion
      ? active
        ? 1
        : 0
      : withSpring(active ? 1 : 0, { damping: 16, stiffness: 260, mass: 0.7 });
  }, [active, activeMix, reduceMotion]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: activeMix.value,
    transform: [{ scale: 0.78 + activeMix.value * 0.22 }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: (1 - pressed.value * 0.14) * (0.92 + activeMix.value * 0.12) },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onPressIn={() => {
        if (!reduceMotion) pressed.value = withTiming(1, { duration: 90 });
      }}
      onPressOut={() => {
        if (!reduceMotion) {
          pressed.value = withSpring(0, {
            damping: 16,
            stiffness: 320,
            mass: 0.6,
          });
        }
      }}
      hitSlop={4}
      className="mb-2 h-11 w-12 items-center justify-center rounded-2xl"
    >
      <Animated.View
        pointerEvents="none"
        className="absolute inset-0 rounded-2xl bg-brand"
        style={pillStyle}
      />
      <Animated.View style={iconStyle}>
        <NavIcon glyph={icon} color={active ? ACTIVE_INK : idleColor} />
      </Animated.View>
    </Pressable>
  );
}

export default function FloatingNav() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const camPressed = useSharedValue(0);

  const navIdle = "rgba(255, 246, 232, 0.62)";

  const camStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - camPressed.value * 0.08 }],
  }));

  if (!VISIBLE_ON.includes(pathname)) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{ bottom: insets.bottom + 12, height: 88 }}
      className="absolute left-5 right-5"
      entering={FadeInDown.duration(280)
        .springify()
        .damping(18)
        .reduceMotion(ReduceMotion.System)}
    >
      <View
        className="absolute bottom-0 left-1 right-1 h-16 mx-3 rounded-[26px] border-2 border-brand/80 bg-night"
        style={hardShadow}
      />

      <View
        pointerEvents="box-none"
        className="absolute inset-0 flex-row items-end justify-between px-7"
      >
        <View className="flex-row ml-3 items-end gap-2">
          <NavItem
            active={pathname === "/library"}
            icon={ion("albums")}
            label="Library"
            idleColor={navIdle}
            onPress={() =>
              pathname !== "/library" && router.navigate("/library")
            }
          />
          <NavItem
            active={pathname === "/schedule"}
            icon={ion("calendar")}
            label="Schedule"
            idleColor={navIdle}
            onPress={() =>
              pathname !== "/schedule" && router.navigate("/schedule")
            }
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open camera"
          onPress={() => router.navigate("/")}
          onPressIn={() => {
            if (!reduceMotion)
              camPressed.value = withTiming(1, { duration: 90 });
          }}
          onPressOut={() => {
            if (!reduceMotion) {
              camPressed.value = withSpring(0, {
                damping: 16,
                stiffness: 320,
                mass: 0.6,
              });
            }
          }}
          className="mb-4"
        >
          <Animated.View
            className="h-[70px] w-[70px] items-center justify-center rounded-full border-[3px] border-night bg-brand"
            style={[hardShadow, camStyle]}
          >
            <View className="absolute inset-[7px] rounded-full border border-night/25" />
            <Ionicons name="camera" size={30} color={ACTIVE_INK} />
          </Animated.View>
        </Pressable>

        <View className="flex-row mr-3 items-end gap-2">
          <NavItem
            active={pathname === "/expenses"}
            icon={PESO}
            label="Expenses"
            idleColor={navIdle}
            onPress={() =>
              pathname !== "/expenses" && router.navigate("/expenses")
            }
          />
          <NavItem
            active={pathname === "/settings"}
            icon={ion("settings")}
            label="Settings"
            idleColor={navIdle}
            onPress={() =>
              pathname !== "/settings" && router.navigate("/settings")
            }
          />
        </View>
      </View>
    </Animated.View>
  );
}
