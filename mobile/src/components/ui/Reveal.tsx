import { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  ReduceMotion,
  ZoomIn,
} from "react-native-reanimated";

type Props = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
  variant?: "down" | "fade" | "zoom";
};

/** Entrance animation that yields to the system reduced-motion preference. */
export default function Reveal({
  children,
  delay = 0,
  duration = 240,
  className,
  style,
  variant = "down",
}: Props) {
  const entering =
    variant === "zoom"
      ? ZoomIn.duration(duration)
      : variant === "fade"
        ? FadeIn.duration(duration)
        : FadeInDown.duration(duration);

  return (
    <Animated.View
      entering={entering.delay(delay).reduceMotion(ReduceMotion.System)}
      className={className}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
