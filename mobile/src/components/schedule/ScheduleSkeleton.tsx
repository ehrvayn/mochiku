import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Skeleton, { SkeletonCircle, SkeletonLines } from "../ui/Skeleton";

export default function ScheduleSkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-cream">
      <View
        className="relative overflow-hidden rounded-b-[36px] border-b-[3px] border-brand bg-night px-5 pb-5"
        style={{ paddingTop: insets.top + 16 }}
      >
        <Skeleton className="mb-2 h-2.5 w-36 rounded-full" />
        <View className="flex-row items-end justify-between gap-3">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-[70px] w-14 rounded-2xl" />
        </View>
        <View className="mt-5 flex-row items-center gap-2.5">
          <SkeletonCircle size={72} />
          <View className="flex-1 rounded-[22px] border-2 border-brand bg-paper p-4">
            <SkeletonLines count={3} />
          </View>
        </View>
      </View>

      <View className="px-5 pb-4 pt-5">
        <View className="rounded-[28px] border-2 border-ink bg-paper px-4 pb-4 pt-4">
          <View className="mb-4 flex-row items-center justify-between">
            <Skeleton className="h-3 w-24 rounded-full" />
            <Skeleton className="h-3 w-28 rounded-full" />
          </View>
          <View className="flex-row justify-between">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <View key={i} className="items-center gap-1.5">
                <Skeleton className="h-2.5 w-3 rounded-full" />
                <Skeleton className="h-9 w-9 rounded-xl" />
                <Skeleton className="h-1.5 w-1.5 rounded-full" />
              </View>
            ))}
          </View>
          <View className="mt-4 gap-2 border-t-2 border-dashed border-line pt-3">
            <Skeleton className="h-3 w-32 rounded-full" />
            <Skeleton className="h-8 w-full rounded-xl" />
          </View>
        </View>
      </View>

      <View className="px-5 pb-6">
        <View
          className="flex-row overflow-hidden rounded-[28px] border-2 border-ink bg-paper"
          style={{ height: 118 }}
        >
          <Skeleton className="w-24 rounded-none" />
          <View className="flex-1 justify-center gap-2 p-4">
            <Skeleton className="h-2.5 w-16 rounded-full" />
            <SkeletonLines count={2} className="h-4" />
            <View className="flex-row items-center justify-between pt-1">
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </View>
          </View>
        </View>
      </View>

      <View className="gap-3 px-5">
        <Skeleton className="h-4 w-24 rounded-full" />
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            className="flex-row items-center gap-3.5 rounded-[26px] border-2 border-ink bg-paper px-4 py-3.5"
          >
            <Skeleton className="h-12 w-12 rounded-xl" />
            <View className="flex-1 gap-2">
              <SkeletonLines count={2} />
              <Skeleton className="h-5 w-16 self-start rounded-full" />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
