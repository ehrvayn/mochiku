import { Ionicons } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import EditableHeader from "../../components/item/Editableheader";
import FieldRow, { formatKey } from "../../components/item/Fieldrow";
import ReviewBanner from "../../components/item/Reviewbanner";
import ImageSection from "../../components/item/ImageSection";
import ItemActionsMenu from "../../components/item/ItemActionsMenu";
import DeleteItemModal from "../../components/modal/DeleteItemModal";
import { getCategory, useCategoryColors } from "../../constants/categories";
import { getTone, hardShadow, softShadow } from "../../constants/tones";
import {
  confirmItem,
  deleteItem,
  getItemById,
  getItemFields,
  updateItem,
  updateItemField,
  updateItemStatus,
} from "../../db/items";
import { daysUntil } from "../../hooks/useScheduleData";
import {
  removeFromLibraryCache,
  resyncAfterStatusChange,
} from "../../store/appCache";
import { syncReminders } from "../../services/notifications";
import { useThemeColor } from "../../theme";
import { ItemField } from "../../types/item";
import PressableScale from "../../components/ui/PressableScale";
import Reveal from "../../components/ui/Reveal";
import ScreenHeader from "../../components/ui/ScreenHeader";

const LOW_CONFIDENCE = 0.7;

export default function Review() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const brand = useThemeColor("brand", "#FF7A33");
  const brandInk = useThemeColor("brand-ink", "#B03F0D");
  const categoryColors = useCategoryColors();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editedValues, setEditedValues] = useState<Record<number, string>>({});
  const [editedTitle, setEditedTitle] = useState("");
  const [editedDeadline, setEditedDeadline] = useState<Date | null>(null);
  const queryClient = useQueryClient();

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/library");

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
    if (fields) {
      const initial: Record<number, string> = {};
      fields.forEach((f) => {
        initial[f.id] = f.value ?? "";
      });
      setEditedValues(initial);
    }
  }, [fields]);

  useEffect(() => {
    if (item) {
      setEditedTitle(item.title ?? "");
      setEditedDeadline(item.deadline_at ? new Date(item.deadline_at) : null);
    }
  }, [item]);

  if (itemLoading || fieldsLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View className="flex-1 bg-cream">
          <ScreenHeader
            eyebrow="Mochiku archive"
            title="Item"
            subtitle="Fetching the details"
            onBack={goBack}
          />
          <View className="flex-1 items-center justify-center gap-3">
            <ActivityIndicator color={brand} />
            <Text className="font-body-medium text-ink-faint">
              Loading details...
            </Text>
          </View>
        </View>
      </>
    );
  }

  if (!item) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View className="flex-1 bg-cream">
          <ScreenHeader
            eyebrow="Mochiku archive"
            title="Item"
            subtitle="Not found"
            onBack={goBack}
          />
          <View className="flex-1 items-center justify-center gap-3 px-8">
            <View className="h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-brand-soft">
              <Ionicons name="search-outline" size={24} color={brandInk} />
            </View>
            <Text className="text-center font-body-medium text-ink-soft">
              Item not found.
            </Text>
          </View>
        </View>
      </>
    );
  }

  const isOverdue = item.deadline_at
    ? new Date(item.deadline_at) < new Date(Date.now())
    : false;

  const needsReview = item.status === "pending_review" && !isOverdue;
  const fieldsEditable = needsReview || isEditing;

  const tone = item.deadline_at ? getTone(daysUntil(item.deadline_at)) : null;
  const category = getCategory(item.category);
  const cat = categoryColors[category.label];

  const isLow = (f: ItemField) =>
    f.confidence !== null &&
    f.confidence < LOW_CONFIDENCE &&
    !f.user_edited &&
    (editedValues[f.id] ?? "") === (f.value ?? "");

  const deadlineLow =
    needsReview &&
    (item.deadline_confidence ?? 1) < LOW_CONFIDENCE &&
    !!item.deadline_at &&
    editedDeadline?.getTime() === new Date(item.deadline_at).getTime();

  const lowLabels = Array.from(
    new Set([
      ...(deadlineLow ? ["Deadline"] : []),
      ...(fields ?? []).filter(isLow).map((f) => formatKey(f.key)),
    ]),
  );

  const handleSave = async () => {
    if (!fields || isSaving) return;
    setIsSaving(true);
    try {
      await updateItem(id, {
        title: editedTitle.trim() || null,
        deadline: editedDeadline ? editedDeadline.toISOString() : null,
      });

      for (const field of fields) {
        const newValue = editedValues[field.id];
        if (newValue !== undefined && newValue !== (field.value ?? "")) {
          await updateItemField(field.id, newValue, id);
        }
      }

      if (editedDeadline) {
        await confirmItem(id);
      } else if (item.status === "pending_review") {
        await updateItemStatus(id, "stored");
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["item", id] }),
        queryClient.invalidateQueries({ queryKey: ["itemFields", id] }),
      ]);
      // Status just changed, so this item moves between Library's Saved and
      // Drafts tabs and may enter Schedule's upcoming list.
      resyncAfterStatusChange();
      await syncReminders();
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteItem(id);
      await syncReminders();
      setShowDelete(false);
      router.back();
      queryClient.removeQueries({ queryKey: ["item", id] });
      queryClient.removeQueries({ queryKey: ["itemFields", id] });
      removeFromLibraryCache([id]);
    } catch {
      setIsDeleting(false);
      setShowDelete(false);
    }
  };

  const editingSaved = !needsReview && isEditing;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-1 bg-cream">
        <ScreenHeader
          eyebrow={needsReview ? "Review snap" : "Saved item"}
          title={needsReview ? "Check details" : "Item overview"}
          subtitle={category.label}
          onBack={goBack}
          right={
            editingSaved ? (
              <PressableScale
                scaleTo={0.94}
                disabled={isSaving}
                onPress={handleSave}
                accessibilityRole="button"
                accessibilityLabel="Save changes"
                className="rounded-full border-2 border-night bg-brand px-4 py-2"
              >
                <Text className="text-sm font-body-bold text-night">
                  {isSaving ? "Saving..." : "Save"}
                </Text>
              </PressableScale>
            ) : (
              <ItemActionsMenu
                title={item.title ?? "Untitled"}
                canEdit={!needsReview}
                busyAction={isSaving ? "save" : isDeleting ? "delete" : null}
                tint="#FFF6E8"
                onEdit={() => setIsEditing(true)}
                onExport={() =>
                  router.push({
                    pathname: "/item/[id]/preview",
                    params: { id },
                  })
                }
                onDelete={() => setShowDelete(true)}
              />
            )
          }
        />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: 48,
            gap: 18,
          }}
          showsVerticalScrollIndicator={false}
        >
          {needsReview && (
            <Reveal variant="fade">
              <ReviewBanner labels={lowLabels} reviewing />
            </Reveal>
          )}

          {item.local_image_uri && (
            <Reveal variant="zoom" delay={40}>
              <ImageSection uri={item.local_image_uri} />
            </Reveal>
          )}

          {fieldsEditable ? (
            <Reveal delay={90}>
              <View
                className="rounded-[26px] border-2 border-ink bg-paper p-5"
                style={softShadow}
              >
                <View className="mb-3 flex-row items-center gap-2">
                            <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
                    Basics
                  </Text>
                </View>
                <EditableHeader
                  title={editedTitle}
                  onTitleChange={setEditedTitle}
                  deadline={editedDeadline}
                  onDeadlineChange={setEditedDeadline}
                  deadlineLow={deadlineLow}
                />
              </View>
            </Reveal>
          ) : (
            <Reveal
              delay={90}
              className="gap-3 rounded-[26px] border-2 border-ink bg-paper p-5"
              style={softShadow}
            >
              <View className="flex-row items-center gap-2">
                        <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
                  Saved details
                </Text>
              </View>

              <View className="flex-row flex-wrap items-center gap-2">
                <View
                  className="flex-row items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1"
                  style={{ backgroundColor: cat.bg }}
                >
                  <Ionicons name={category.icon} size={12} color={cat.fg} />
                  <Text
                    className="text-[11px] font-body-bold uppercase tracking-wide"
                    style={{ color: cat.fg }}
                  >
                    {category.label}
                  </Text>
                </View>
                {tone && (
                  <View className={`${tone.box} rounded-full px-3 py-1`}>
                    <Text className={`text-[11px] font-body-bold ${tone.text}`}>
                      {tone.label}
                    </Text>
                  </View>
                )}
              </View>

              <Text className="font-display text-[28px] leading-8 text-ink">
                {item.title ?? "Untitled"}
              </Text>

              {item.deadline_at && (
                <View className="flex-row items-center gap-2">
                  <Ionicons
                    name="calendar-outline"
                    size={15}
                    color={brandInk}
                  />
                  <Text className="text-xs font-body-medium text-ink-soft">
                    Due {new Date(item.deadline_at).toDateString()}
                  </Text>
                </View>
              )}
            </Reveal>
          )}

          {!needsReview && lowLabels.length > 0 && (
            <Reveal variant="fade" delay={120}>
              <ReviewBanner labels={lowLabels} reviewing={false} />
            </Reveal>
          )}

          {fields && fields.length > 0 && (
            <Reveal delay={140}>
              <View
                className="gap-4 rounded-[26px] border-2 border-ink bg-paper p-5"
                style={softShadow}
              >
                <View>
                  <View className="mb-1.5 flex-row items-center gap-2">
                                <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
                      Scanned fields
                    </Text>
                  </View>
                  <Text className="font-display text-[22px] leading-7 text-ink">
                    Extracted information
                  </Text>
                </View>
                <View className="gap-3.5">
                  {fields.map((field) => (
                    <FieldRow
                      key={field.id}
                      field={field}
                      value={editedValues[field.id] ?? ""}
                      editable={fieldsEditable}
                      low={isLow(field)}
                      onChange={(text) =>
                        setEditedValues((prev) => ({
                          ...prev,
                          [field.id]: text,
                        }))
                      }
                    />
                  ))}
                </View>
              </View>
            </Reveal>
          )}

          {needsReview && (
            <Reveal delay={180} className="mt-2">
              <PressableScale
                scaleTo={0.97}
                containerClassName="w-full"
                className="flex-row items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brand py-4"
                style={[hardShadow, isSaving ? { opacity: 0.65 } : null]}
                accessibilityRole="button"
                accessibilityState={{ disabled: isSaving, busy: isSaving }}
                disabled={isSaving}
                onPress={handleSave}
              >
                <Ionicons name="checkmark-circle" size={19} color="#18131D" />
                <Text className="font-heading text-base text-night">
                  {isSaving
                    ? "Saving..."
                    : lowLabels.length > 0
                      ? "Confirm details anyway"
                      : "Confirm and save"}
                </Text>
              </PressableScale>
            </Reveal>
          )}
        </ScrollView>
      </View>

      <DeleteItemModal
        visible={showDelete}
        deleting={isDeleting}
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
