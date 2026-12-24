import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Skeleton, {
  SkeletonCircle,
  SkeletonLines,
} from "../ui/Skeleton";

export default function ExpensesSkeleton() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-cream">
      <View
        className="relative overflow-hidden rounded-b-[36px] border-b-[3px] border-brand bg-night px-5 pb-5"
        style={{ paddingTop: insets.top + 16 }}
      >
        <Skeleton className="mb-2 h-2.5 w-32 rounded-full" />
        <View className="flex-row items-end justify-between gap-3">
          <View className="gap-2">
            <Skeleton className="h-10 w-44 rounded-xl" />
            <Skeleton className="h-3 w-36 rounded-full" />
          </View>
          <Skeleton className="h-[70px] w-14 rounded-2xl" />
        </View>
      </View>

      <View
        className="mx-5 mb-2 mt-4 justify-between rounded-[20px] border-2 border-ink bg-paper p-5"
        style={{ aspectRatio: 1.586 }}
      >
        <Skeleton className="h-7 w-10 rounded-lg" />
        <View className="gap-2">
          <Skeleton className="h-3 w-32 rounded-full" />
          <Skeleton className="h-9 w-48 rounded-xl" />
          <Skeleton className="h-3 w-28 rounded-full" />
        </View>
        <Skeleton className="h-3 w-24 rounded-full" />
      </View>

      <View className="mx-5 mt-4 gap-4 rounded-[26px] border-2 border-ink bg-paper p-5">
        <View className="gap-1.5">
          <Skeleton className="h-2.5 w-20 rounded-full" />
          <Skeleton className="h-6 w-32 rounded-lg" />
        </View>
        <Skeleton className="h-3 w-full rounded-full" />
        <SkeletonLines count={2} className="h-3.5" />
      </View>

      <View className="mb-3 mt-8 flex-row items-center justify-between px-5">
        <Skeleton className="h-6 w-36 rounded-lg" />
        <SkeletonCircle size={24} />
      </View>
      {[0, 1].map((i) => (
        <Skeleton
          key={i}
          className="mx-5 mt-3 h-[78px] rounded-[24px] border-2 border-ink"
        />
      ))}
    </View>
  );
}
