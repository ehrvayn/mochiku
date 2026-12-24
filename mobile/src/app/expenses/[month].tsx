import { useQuery } from "@tanstack/react-query";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo } from "react";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LibraryItemRow from "../../components/LibraryItemRow";
import ExpensesEmptyState from "../../components/expenses/ExpensesEmptyState";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";
import ScreenHeader from "../../components/ui/ScreenHeader";
import { getExpenseItemsByMonth } from "../../db/expenses";
import { Item } from "../../types/item";
import { dateKeyFromTimestamp } from "../../utils/expenseDate";
import { formatPeso } from "../../utils/money";
import {
  currentMonthKey,
  monthLabel,
  shortDateLabelFromKey,
} from "../../utils/month";

const EMPTY_ITEMS: Item[] = [];

export default function ExpenseMonth() {
  const insets = useSafeAreaInsets();
  const { month: rawMonth } = useLocalSearchParams<{ month: string }>();
  // Internal links always pass YYYY-MM, but a hand-edited deep link should not
  // leave the screen showing one label with another month's items.
  const month =
    rawMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth)
      ? rawMonth
      : currentMonthKey();

  const {
    data: items = EMPTY_ITEMS,
    isLoading,
    refetch,
  } = useQuery<Item[]>({
    queryKey: ["expenseMonth", month],
    queryFn: () => getExpenseItemsByMonth(month),
    enabled: Boolean(month),
  });

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const totalMinor = useMemo(
    () => items.reduce((sum, item) => sum + (item.amount_minor ?? 0), 0),
    [items],
  );

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/expenses");

  return (
    <View className="flex-1 bg-cream">
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader
        eyebrow="Spending ledger"
        title={monthLabel(month)}
        subtitle={
          isLoading
            ? "Adding it up..."
            : `${items.length} ${items.length === 1 ? "item" : "items"} · ${formatPeso(totalMinor)}`
        }
        onBack={goBack}
        right={
          <View
            className="items-center rounded-2xl border-2 border-night bg-brand px-3 py-2"
            style={{ transform: [{ rotate: "-3deg" }] }}
          >
            <Text className="font-display text-2xl leading-none text-night">
              {isLoading ? "..." : items.length}
            </Text>
            <Text className="mt-1 text-[9px] font-body-bold uppercase tracking-widest text-night">
              {items.length === 1 ? "item" : "items"}
            </Text>
          </View>
        }
      />

      {isLoading ? (
        <View className="gap-3 px-5 pt-5">
          {[0, 1, 2].map((i) => (
            <Skeleton
              key={i}
              className="h-[102px] rounded-[24px] border-2 border-ink"
            />
          ))}
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 40,
            flexGrow: 1,
          }}
          ListEmptyComponent={
            <Reveal variant="fade">
              <ExpensesEmptyState
                compact
                mood="idle"
                title={`Nothing in ${monthLabel(month)}`}
                body="No bills or receipts with a readable amount landed in this month."
              />
            </Reveal>
          }
          renderItem={({ item, index }) => (
            <Reveal duration={220} delay={Math.min(index, 8) * 35}>
              <LibraryItemRow
                item={item}
                amountLabel={formatPeso(item.amount_minor ?? 0)}
                metaLabel={shortDateLabelFromKey(
                  item.expense_date ??
                    dateKeyFromTimestamp(item.created_at) ??
                    "",
                )}
                onPress={() =>
                  router.push({
                    pathname: "/item/[id]",
                    params: { id: item.id },
                  })
                }
              />
            </Reveal>
          )}
        />
      )}
    </View>
  );
}
