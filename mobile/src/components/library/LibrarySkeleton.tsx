import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Skeleton, { SkeletonCircle, SkeletonLines } from "../ui/Skeleton";

/**
 * Library skeleton. Mirrors the editorial header, chip row, and 3:4 two-column
 * card grid so the swap into real content does not reflow.
 */
export default function LibrarySkeleton({
  showHeader = true,
}: {
  showHeader?: boolean;
}) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardWidth = (width - 40 - 12) / 2;

  return (
    <View className="flex-1 bg-cream">
      {showHeader && (
        <View
          className="relative overflow-hidden rounded-b-[36px] border-b-[3px] border-brand bg-night px-5 pb-5"
          style={{ paddingTop: insets.top + 16 }}
        >
          <Skeleton className="mb-2 h-2.5 w-28 rounded-full" />
          <View className="flex-row items-end justify-between gap-3">
            <View className="gap-2">
              <Skeleton className="h-10 w-40 rounded-xl" />
              <Skeleton className="h-3 w-52 rounded-full" />
            </View>
            <SkeletonCircle size={58} />
          </View>
          <Skeleton className="mt-4 h-9 w-24 self-start rounded-full" />
          <Skeleton className="mt-3 h-12 w-full rounded-2xl" />
        </View>
      )}

      {/* Category chips row */}
      <View className="mt-5 flex-row gap-2 px-5 pb-4">
        {["All", "Receipt", "Bill", "Work"].map((_, i) => (
          <Skeleton
            key={i}
            className="h-10 rounded-full border-2 border-ink"
            style={{ width: i === 0 ? 72 : 96 }}
          />
        ))}
      </View>

      {/* Two-column card grid, mirroring the real FlatList row layout */}
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        {[0, 1].map((row) => (
          <View key={row} className="flex-row" style={{ gap: 12 }}>
            {[0, 1].map((col) => (
              <View key={col} style={{ width: cardWidth }}>
                <View className="overflow-hidden rounded-[26px] border-2 border-ink bg-paper">
                  <Skeleton
                    className="w-full rounded-none"
                    style={{ aspectRatio: 3 / 4 }}
                  />
                  <View className="gap-2 p-3.5">
                    <SkeletonLines count={2} className="h-3.5" />
                    <Skeleton className="h-5 w-24 self-start rounded-full" />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}
