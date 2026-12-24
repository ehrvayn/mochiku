import { ReactNode } from "react";
import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type Props = Omit<PressableProps, "style" | "className" | "children"> & {
  children?: ReactNode;
  /** Visual styles (surface, padding, radius). Applied to the scaled layer. */
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** Layout styles (margins, flex, width). Applied to the touch target. */
  containerClassName?: string;
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
};

/**
 * Pressable with a springy press-down scale. Layout stays on the outer touch
 * target so scaled cards never shift their neighbours, and the inner layer
 * owns the visuals. Reduced-motion users get the press without movement.
 */
export default function PressableScale({
  children,
  className,
  style,
  containerClassName,
  containerStyle,
  scaleTo = 0.97,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const pressed = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - (1 - scaleTo) * pressed.value }],
  }));

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        if (!reduceMotion && !disabled) {
          pressed.value = withTiming(1, { duration: 90 });
        }
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        if (!reduceMotion) {
          pressed.value = withSpring(0, {
            damping: 18,
            stiffness: 320,
            mass: 0.6,
          });
        }
        onPressOut?.(event);
      }}
      className={containerClassName}
      style={containerStyle}
    >
      <Animated.View className={className} style={[style, animatedStyle]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
