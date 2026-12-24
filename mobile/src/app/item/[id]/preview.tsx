import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  UIManager,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { hardShadow, softShadow } from "../../../constants/tones";
import { getItemById, getItemFields } from "../../../db/items";
import {
  exportPreparedItem,
  prepareItemExport,
  type PreparedItemExport,
} from "../../../services/share";
import { useThemeColor } from "../../../theme";
import type { ItemField } from "../../../types/item";
import PressableScale from "../../../components/ui/PressableScale";
import ScreenHeader from "../../../components/ui/ScreenHeader";

function loadWebView() {
  try {
    if (!UIManager.hasViewManagerConfig("RNCWebView")) return null;
    return require("react-native-webview")
      .WebView as typeof import("react-native-webview").WebView;
  } catch {
    return null;
  }
}

const WebView = loadWebView();

export default function ItemPreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const brand = useThemeColor("brand", "#FF7A33");
  const brandInk = useThemeColor("brand-ink", "#B03F0D");
  const urgentInk = useThemeColor("urgent-ink", "#B0232D");
  const [prepared, setPrepared] = useState<PreparedItemExport | null>(null);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data: item, isLoading: itemLoading } = useQuery({
    queryKey: ["item", id],
    queryFn: () => getItemById(id),
    enabled: !!id,
  });

  const { data: fields, isLoading: fieldsLoading } = useQuery<ItemField[]>({
    queryKey: ["itemFields", id],
    queryFn: () => getItemFields(id),
    enabled: !!id,
  });

  useEffect(() => {
    if (!item || fields === undefined) return;

    let active = true;
    setPrepared(null);
    setPrepareError(null);

    prepareItemExport(item, fields)
      .then((next) => {
        if (active) setPrepared(next);
      })
      .catch((error) => {
        if (active) {
          setPrepareError(
            error instanceof Error ? error.message : "Please try again.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [item, fields]);

  const isLoading = itemLoading || fieldsLoading;

  const goBack = () =>
    router.canGoBack()
      ? router.back()
      : router.replace({ pathname: "/item/[id]", params: { id: id ?? "" } });

  const handleExport = async () => {
    if (!prepared || isExporting) return;
    setIsExporting(true);
    try {
      await exportPreparedItem(prepared);
    } catch (error) {
      Alert.alert(
        "Couldn't export",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsExporting(false);
    }
  };

  const exportDisabled = !prepared || isExporting;

  return (
    <View className="flex-1 bg-cream">
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader
        eyebrow="Export and share"
        title="PDF preview"
        subtitle={
          isLoading
            ? "Building your file..."
            : !item
              ? "Item not found"
              : (item.title ?? "Untitled")
        }
        onBack={goBack}
      />

      {isLoading ? (
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator color={brand} />
          <Text className="font-body-medium text-ink-faint">
            Loading item...
          </Text>
        </View>
      ) : !item ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-center font-body-medium text-ink-soft">
            Item not found.
          </Text>
        </View>
      ) : (
        <>
          {prepared && WebView ? (
            <WebView
              originWhitelist={["*"]}
              source={{ html: prepared.html }}
              style={{ flex: 1, backgroundColor: "#E9E4DA" }}
              javaScriptEnabled={false}
              setSupportMultipleWindows={false}
              overScrollMode="never"
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View className="flex-1 items-center justify-center px-6">
              {!WebView ? (
                <>
                  <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl border-2 border-ink bg-brand-soft">
                    <Ionicons
                      name="construct-outline"
                      size={28}
                      color={brandInk}
                    />
                  </View>
                  <View className="w-full max-w-[320px] items-center gap-2 rounded-[26px] border-2 border-ink bg-paper p-5" style={softShadow}>
                    <Text className="text-center font-display text-xl leading-7 text-ink">
                      PDF preview needs a rebuilt app
                    </Text>
                    <Text className="text-center text-xs font-body-medium leading-relaxed text-ink-soft">
                      Run npx expo run:android or run:ios, then reopen this
                      screen.
                    </Text>
                  </View>
                </>
              ) : prepareError ? (
                <>
                  <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl border-2 border-ink bg-urgent-soft">
                    <Ionicons
                      name="alert-circle-outline"
                      size={28}
                      color={urgentInk}
                    />
                  </View>
                  <View className="w-full max-w-[320px] items-center gap-2 rounded-[26px] border-2 border-ink bg-paper p-5" style={softShadow}>
                    <Text className="text-center font-display text-xl leading-7 text-ink">
                      Couldn&apos;t build the preview
                    </Text>
                    <Text className="text-center text-xs font-body-medium leading-relaxed text-ink-soft">
                      {prepareError}
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <ActivityIndicator color={brand} />
                  <Text className="mt-3 font-body-medium text-ink-faint">
                    Building PDF preview...
                  </Text>
                </>
              )}
            </View>
          )}

          <View
            className="border-t-2 border-ink bg-paper px-5 pt-4"
            style={{ paddingBottom: insets.bottom + 16 }}
          >
            <PressableScale
              scaleTo={0.97}
              disabled={exportDisabled}
              onPress={handleExport}
              accessibilityRole="button"
              accessibilityLabel="Export PDF"
              accessibilityState={{
                disabled: exportDisabled,
                busy: isExporting,
              }}
              containerClassName="w-full"
              className={`flex-row items-center justify-center gap-2 rounded-full border-2 border-ink bg-brand py-4 ${
                exportDisabled ? "opacity-60" : ""
              }`}
              style={hardShadow}
            >
              {isExporting ? (
                <ActivityIndicator color="#18131D" />
              ) : (
                <>
                  <Ionicons name="share-outline" size={18} color="#18131D" />
                  <Text className="font-heading text-base text-night">
                    Export PDF
                  </Text>
                </>
              )}
            </PressableScale>
          </View>
        </>
      )}
    </View>
  );
}
