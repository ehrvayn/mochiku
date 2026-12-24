import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { getCategory, useCategoryColors } from "../../constants/categories";
import type { IconName } from "../../constants/categories";
import { useThemeColor } from "../../theme";
import { formatPeso } from "../../utils/money";
import { monthLabel } from "../../utils/month";

type Props = {
  month: string;
  totalMinor: number;
  billMinor: number;
  receiptMinor: number;
  count: number;
  onPress?: () => void;
};

const CARD_RADIUS = 20;
// ISO/IEC 7810 ID-1: the same 85.60 x 53.98 mm proportion as a real card.
const CARD_RATIO = 1.586;

// The card is an object, not a theme surface, so its extruded edges and chip
// keep fixed warm tones in both appearances. The face itself follows
// brand-deep so the card still belongs to the app's palette.
const EDGE_FAR = "#451905";
const EDGE_NEAR = "#64280B";
const FACE_SECONDARY = "#FFE8D6";
const CHIP_BODY = "#F3CB82";
const CHIP_LINE = "rgba(122, 74, 16, 0.55)";

export default function ExpenseSummary({
  month,
  totalMinor,
  billMinor,
  receiptMinor,
  count,
  onPress,
}: Props) {
  const categoryColors = useCategoryColors();
  const faceColor = useThemeColor("brand-deep", "#8A3A0D");
  const bill = getCategory("bill");
  const receipt = getCategory("receipt");
  const billColors = categoryColors[bill.label];
  const receiptColors = categoryColors[receipt.label];

  const pressed = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  // Pressing nudges the card down against the page for touch feedback. With
  // reduced motion it simply stays put.
  const handlePressIn = () => {
    if (reduceMotion) return;
    pressed.value = withTiming(1, { duration: 130 });
  };
  const handlePressOut = () => {
    if (reduceMotion) return;
    pressed.value = withSpring(0, { damping: 16, stiffness: 200, mass: 0.7 });
  };

  const cardStyle = useAnimatedStyle(() => {
    const p = pressed.value;
    return {
      transform: [{ scale: 1 - 0.02 * p }, { translateY: 4 * p }],
    };
  });

  return (
    <View>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!onPress}
        accessibilityRole={onPress ? "button" : undefined}
        accessibilityLabel={`${monthLabel(month)} total, ${formatPeso(totalMinor)}${
          onPress ? ". Tap to view items." : ""
        }`}
        accessible
        style={styles.hitArea}
      >
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: EDGE_FAR, shadowColor: EDGE_FAR },
            cardStyle,
          ]}
        >
          {/* Extruded edges sit inside the card so the silhouette stays
              rounded on Android, where a parent radius clips its children. */}
          <View style={styles.edgeFar} />
          <View style={styles.edgeNear} />

          <View style={[styles.face, { backgroundColor: faceColor }]}>
            <View pointerEvents="none" style={styles.sunRing} />
            <View pointerEvents="none" style={styles.sheen} />

            <View className="flex-row items-start justify-between">
              <View style={styles.chip}>
                <View style={[styles.chipV, { left: 11 }]} />
                <View style={[styles.chipV, { right: 11 }]} />
                <View style={[styles.chipH, { top: 8 }]} />
                <View style={[styles.chipH, { bottom: 8 }]} />
                <View style={styles.chipPad} />
              </View>
              <Text
                className="font-display text-white"
                style={styles.wordmark}
              >
                Mochiku
              </Text>
            </View>

            <View>
              <Text className="font-body-medium" style={styles.eyebrow}>
                This month · {monthLabel(month)}
              </Text>
              <Text
                className="font-display text-white"
                style={styles.amount}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {formatPeso(totalMinor)}
              </Text>
            </View>

            <View className="flex-row items-end justify-between">
              <Text
                className="font-body-medium flex-1 pr-3"
                style={styles.count}
                numberOfLines={2}
              >
                {count === 0
                  ? "No bills or receipts this month yet"
                  : `${count} ${count === 1 ? "bill or receipt" : "bills and receipts"}`}
              </Text>
              {onPress && (
                <View className="flex-row items-center gap-1">
                  <Text className="text-xs font-body-bold text-white">
                    View items
                  </Text>
                  <Ionicons name="chevron-forward" size={12} color="#fff" />
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      </Pressable>

      {totalMinor > 0 && (
        <View className="mx-5 mt-4 rounded-[26px] border-2 border-ink bg-paper p-5">
          <View className="mb-3 flex-row items-center gap-2">
                <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
              Breakdown
            </Text>
          </View>
          <Text className="mb-3 font-display text-[22px] leading-7 text-ink">
            By category
          </Text>

          <View className="h-3 flex-row overflow-hidden rounded-full border-2 border-ink bg-cream">
            {billMinor > 0 && (
              <View
                style={{ flex: billMinor, backgroundColor: billColors.fg }}
              />
            )}
            {receiptMinor > 0 && (
              <View
                style={{
                  flex: receiptMinor,
                  backgroundColor: receiptColors.fg,
                }}
              />
            )}
          </View>

          <View className="mt-4 gap-3.5">
            <BreakdownRow
              icon={bill.icon}
              label={bill.label}
              amountMinor={billMinor}
              totalMinor={totalMinor}
              bg={billColors.bg}
              fg={billColors.fg}
            />
            <BreakdownRow
              icon={receipt.icon}
              label={receipt.label}
              amountMinor={receiptMinor}
              totalMinor={totalMinor}
              bg={receiptColors.bg}
              fg={receiptColors.fg}
            />
          </View>
        </View>
      )}
    </View>
  );
}

function BreakdownRow({
  icon,
  label,
  amountMinor,
  totalMinor,
  bg,
  fg,
}: {
  icon: IconName;
  label: string;
  amountMinor: number;
  totalMinor: number;
  bg: string;
  fg: string;
}) {
  const percent =
    totalMinor > 0 ? Math.round((amountMinor / totalMinor) * 100) : 0;

  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-2.5">
        <View
          className="h-8 w-8 items-center justify-center rounded-xl border-2 border-ink"
          style={{ backgroundColor: bg }}
        >
          <Ionicons name={icon} size={14} color={fg} />
        </View>
        <View>
          <Text className="text-sm font-body-bold text-ink">{label}</Text>
          <Text className="text-[10px] font-body-bold uppercase tracking-wide text-ink-faint">
            {percent}% of month
          </Text>
        </View>
      </View>

      <Text className="text-base font-display text-ink">
        {formatPeso(amountMinor)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  card: {
    width: "100%",
    aspectRatio: CARD_RATIO,
    borderRadius: CARD_RADIUS,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 10, height: 16 },
    elevation: 12,
  },
  edgeFar: {
    position: "absolute",
    left: 6,
    top: 6,
    right: 0,
    bottom: 0,
    borderRadius: CARD_RADIUS,
    backgroundColor: EDGE_FAR,
  },
  edgeNear: {
    position: "absolute",
    left: 3,
    top: 3,
    right: 3,
    bottom: 3,
    borderRadius: CARD_RADIUS,
    backgroundColor: EDGE_NEAR,
  },
  face: {
    position: "absolute",
    left: 0,
    top: 0,
    right: 6,
    bottom: 6,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: "rgba(255, 236, 220, 0.16)",
    padding: 20,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  // A cream rising-sun ring is the card's watermark: a quiet motif on the
  // right edge that replaces a generic stock-network logo.
  sunRing: {
    position: "absolute",
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 30,
    borderColor: "rgba(255, 233, 219, 0.09)",
    right: -58,
    top: -70,
  },
  sheen: {
    position: "absolute",
    width: 520,
    height: 76,
    top: 46,
    left: -90,
    backgroundColor: "rgba(255, 255, 255, 0.055)",
    transform: [{ rotate: "-14deg" }],
  },
  chip: {
    width: 38,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D9A64F",
    backgroundColor: CHIP_BODY,
    overflow: "hidden",
  },
  chipV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: CHIP_LINE,
  },
  chipH: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: CHIP_LINE,
  },
  chipPad: {
    position: "absolute",
    left: 11,
    top: 8,
    width: 16,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: CHIP_LINE,
    backgroundColor: CHIP_BODY,
  },
  wordmark: {
    fontSize: 17,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  eyebrow: {
    fontSize: 11,
    color: FACE_SECONDARY,
  },
  amount: {
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: 0.2,
    marginTop: 2,
    textShadowColor: "rgba(43, 20, 8, 0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  count: {
    fontSize: 11,
    lineHeight: 14,
    color: FACE_SECONDARY,
  },
});
