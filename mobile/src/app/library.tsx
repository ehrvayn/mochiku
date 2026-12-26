import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BackHandler,
  FlatList,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import DeleteItemModal from "../components/modal/DeleteItemModal";
import Mochiku from "../components/Mochiku";
import CategoryChips from "../components/library/CategoryChips";
import DraftPhotoCard from "../components/library/DraftPhotoCard";
import LibrarySubnav, { LibraryTab } from "../components/library/LibrarySubnav";
import {
  DraftsEmptyState,
  LibraryEmptyState,
} from "../components/library/LibraryEmptyStates";
import PhotoCard from "../components/item/PhotoCard";
import { CATEGORIES, getCategory } from "../constants/categories";
import { deleteItems } from "../db/items";
import {
  LIBRARY_KEY,
  refreshLibrary,
  removeFromLibraryCache,
  type LibraryData,
} from "../store/appCache";
import { useCacheEntry } from "../store/cache";
import {
  beginThemeToggleProbe,
  endThemeToggleProbe,
} from "../store/themeProbe";
import { syncReminders } from "../services/notifications";
import { processPendingUploads } from "../services/upload";
import { Item } from "../types/item";
import LibrarySkeleton from "../components/library/LibrarySkeleton";
import Reveal from "../components/ui/Reveal";
import ScreenHeader from "../components/ui/ScreenHeader";
import PressableScale from "../components/ui/PressableScale";

const DRAFTS_POLL_MS = 15000;

const EMPTY_ITEMS: Item[] = [];

export default function Library() {
  const queryClient = useQueryClient();
  const { width } = useWindowDimensions();
  const cardWidth = (width - 40 - 12) / 2;

  const { data: cachedItems, settled } = useCacheEntry<LibraryData>(LIBRARY_KEY);

  const [tab, setTab] = useState<LibraryTab>("saved");
  const [selected, setSelected] = useState("All");
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [showDelete, setShowDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isLoading = !settled;
  const items = cachedItems ?? EMPTY_ITEMS;

  const load = useCallback(() => refreshLibrary(), []);

  const exitSelection = useCallback(() => {
    setSelecting(false);
    setPicked(new Set());
  }, []);

  const drafts = useMemo(
    () => items.filter((i) => i.status === "uploaded"),
    [items],
  );
  const saved = useMemo(
    () => items.filter((i) => i.status !== "uploaded"),
    [items],
  );

  useFocusEffect(
    useCallback(() => {
      beginThemeToggleProbe(`library focus (${items.length} items)`);
      load();
      processPendingUploads().then((count) => {
        if (count > 0) load();
      });
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (selecting) {
          exitSelection();
          return true;
        }
        return false;
      });
      return () => sub.remove();
    }, [load, selecting, exitSelection, items.length]),
  );

  useEffect(() => {
    endThemeToggleProbe();
  }, [items.length]);

  useEffect(() => {
    if (tab !== "drafts") return;
    const id = setInterval(() => {
      processPendingUploads().finally(() => load());
    }, DRAFTS_POLL_MS);
    return () => clearInterval(id);
  }, [tab, load]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { All: saved.length };
    CATEGORIES.forEach((c) => (result[c.label] = 0));
    saved.forEach((i) => {
      result[getCategory(i.category).label] += 1;
    });
    return result;
  }, [saved]);

  const filtered = useMemo(
    () =>
      selected === "All"
        ? saved
        : saved.filter((i) => getCategory(i.category).label === selected),
    [saved, selected],
  );

  const allPicked =
    filtered.length > 0 && filtered.every((i) => picked.has(i.id));

  const togglePick = (id: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () =>
    setPicked(allPicked ? new Set() : new Set(filtered.map((i) => i.id)));

  const handleTabChange = (next: LibraryTab) => {
    setTab(next);
    setSelected("All");
    if (next !== "saved") exitSelection();
  };

  const handlePress = (item: Item) => {
    if (selecting) togglePick(item.id);
    else router.push({ pathname: "/item/[id]", params: { id: item.id } });
  };

  const handleLongPress = (item: Item) => {
    if (!selecting) {
      setSelecting(true);
      setPicked(new Set([item.id]));
    }
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      const ids = Array.from(picked);
      await deleteItems(ids);
      await syncReminders();
      ids.forEach((id) => {
        queryClient.removeQueries({ queryKey: ["item", id] });
        queryClient.removeQueries({ queryKey: ["itemFields", id] });
      });
      removeFromLibraryCache(ids);
      await load();
      exitSelection();
    } finally {
      setIsDeleting(false);
      setShowDelete(false);
    }
  };

  const onDrafts = tab === "drafts";
  const totalCount = items.length;

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <LibrarySkeleton />
      </>
    );
  }

  const header = (
    <ScreenHeader
      eyebrow={
        selecting
          ? "Selection mode"
          : totalCount === 0
            ? "Your archive"
            : `${totalCount} ${totalCount === 1 ? "thing" : "things"} remembered`
      }
      title={selecting ? `${picked.size} selected` : "Library"}
      subtitle={
        selecting
          ? "Pick items to remove from your library"
          : "Bills, receipts, and papers, kept in one place"
      }
      right={
        !selecting && items.length > 0 ? (
          <Mochiku mood="idle" height={62} width={58} />
        ) : undefined
      }
    >
      {selecting ? (
        <View className="mt-4 flex-row items-center gap-2">
          {saved.length > 0 && (
            <PressableScale
              scaleTo={0.95}
              onPress={toggleAll}
              accessibilityRole="button"
              containerClassName="flex-1"
              className="h-10 items-center justify-center rounded-full border-2 border-white/30 bg-white/10"
            >
              <Text className="text-sm font-body-bold text-white">
                {allPicked ? "Clear" : "Select all"}
              </Text>
            </PressableScale>
          )}
          <PressableScale
            scaleTo={0.92}
            disabled={picked.size === 0}
            onPress={() => setShowDelete(true)}
            accessibilityRole="button"
            accessibilityLabel="Delete selected items"
            className={`h-10 w-10 items-center justify-center rounded-full border-2 border-white/30 ${
              picked.size === 0 ? "bg-white/10" : "bg-urgent"
            }`}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={picked.size === 0 ? "rgba(255,255,255,0.4)" : "#fff"}
            />
          </PressableScale>
          <PressableScale
            scaleTo={0.92}
            onPress={exitSelection}
            accessibilityRole="button"
            accessibilityLabel="Exit selection"
            className="h-10 w-10 items-center justify-center rounded-full border-2 border-white/30 bg-white/10"
          >
            <Ionicons name="close" size={20} color="#fff" />
          </PressableScale>
        </View>
      ) : (
        <View className="mt-4">
          {/* {!onDrafts && saved.length > 0 && (
            <PressableScale
              scaleTo={0.95}
              onPress={() => setSelecting(true)}
              accessibilityRole="button"
              containerClassName="mb-3 self-start"
              className="h-9 flex-row items-center gap-1.5 rounded-full border-2 border-night bg-brand px-3.5"
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={15}
                color="#18131D"
              />
              <Text className="text-xs font-body-bold text-night">
                Select
              </Text>
            </PressableScale>
          )} */}
          <LibrarySubnav
            tab={tab}
            onChange={handleTabChange}
            counts={{ saved: saved.length, drafts: drafts.length }}
          />
        </View>
      )}
    </ScreenHeader>
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-1 bg-cream">
        {header}

        {!onDrafts && saved.length > 0 && (
          <View className="pb-4 pt-5">
            <CategoryChips
              counts={counts}
              selected={selected}
              onSelect={setSelected}
            />
          </View>
        )}

        <FlatList
          key={`${tab}:${selected}`}
          data={onDrafts ? drafts : filtered}
          numColumns={2}
          keyExtractor={(item) => item.id}
          extraData={[selecting, picked, onDrafts]}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ paddingHorizontal: 20, gap: 12 }}
          contentContainerStyle={{ paddingBottom: 160 }}
          className={`${onDrafts ? "mt-5" : ""}`}
          ListEmptyComponent={
            onDrafts ? (
              <DraftsEmptyState />
            ) : (
              <LibraryEmptyState
                nothingAtAll={items.length === 0}
                filterLabel={selected}
              />
            )
          }
          renderItem={({ item, index }) => (
            <Reveal
              variant="zoom"
              duration={220}
              delay={Math.min(index, 8) * 30}
              style={{ width: cardWidth }}
            >
              {onDrafts ? (
                <DraftPhotoCard item={item} />
              ) : (
                <PhotoCard
                  item={item}
                  isPicked={picked.has(item.id)}
                  selecting={selecting}
                  onPress={() => handlePress(item)}
                  onLongPress={() => handleLongPress(item)}
                />
              )}
            </Reveal>
          )}
        />
      </View>

      <DeleteItemModal
        visible={showDelete}
        deleting={isDeleting}
        count={picked.size}
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
