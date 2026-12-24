import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Text, TextInput, View } from "react-native";
import { useThemeColor } from "../../theme";
import PressableScale from "../ui/PressableScale";

export default function EditableHeader({
  title,
  onTitleChange,
  deadline,
  onDeadlineChange,
  deadlineLow,
}: {
  title: string;
  onTitleChange: (text: string) => void;
  deadline: Date | null;
  onDeadlineChange: (date: Date) => void;
  deadlineLow: boolean;
}) {
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);
  const brandInk = useThemeColor("brand-ink", "#B03F0D");
  const inkFaint = useThemeColor("ink-faint", "#6F657D");
  const soonInk = useThemeColor("soon-ink", "#845200");

  const handleValueChange = (_event: unknown, date: Date) => {
    setShowAndroidPicker(false);
    onDeadlineChange(date);
  };

  const handleDismiss = () => {
    setShowAndroidPicker(false);
  };

  return (
    <View className="gap-4">
      <View className="gap-2">
        <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
          Title
        </Text>
        <TextInput
          className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 text-lg font-heading text-ink"
          value={title}
          onChangeText={onTitleChange}
          placeholder="Untitled"
          placeholderTextColor={inkFaint}
          accessibilityLabel="Item title"
        />
      </View>

      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
            Deadline
          </Text>
          {deadlineLow && (
            <View className="flex-row items-center gap-1">
              <Ionicons name="help-circle-outline" size={14} color={soonInk} />
              <Text className="text-[11px] font-body-bold text-soon-ink">
                Double-check date
              </Text>
            </View>
          )}
        </View>

        {deadline ? (
          <PressableScale
            scaleTo={0.985}
            onPress={() => setShowAndroidPicker(true)}
            accessibilityRole="button"
            accessibilityLabel={`Deadline ${deadline.toDateString()}. Tap to change.`}
            className={`flex-row items-center justify-between rounded-2xl border-2 px-4 py-3 ${
              deadlineLow
                ? "border-dashed border-soon-ink bg-soon-soft"
                : "border-ink bg-cream"
            }`}
          >
            {Platform.OS === "ios" ? (
              <DateTimePicker
                value={deadline}
                mode="date"
                display="compact"
                onValueChange={handleValueChange}
                onDismiss={handleDismiss}
              />
            ) : (
              <>
                <Text className="font-body-medium text-base text-ink">
                  {deadline.toDateString()}
                </Text>
                <View className="h-9 w-9 items-center justify-center rounded-xl border-2 border-ink bg-brand-soft">
                  <Ionicons name="calendar-outline" size={17} color={brandInk} />
                </View>
                {showAndroidPicker && (
                  <DateTimePicker
                    value={deadline}
                    mode="date"
                    onValueChange={handleValueChange}
                    onDismiss={handleDismiss}
                  />
                )}
              </>
            )}
          </PressableScale>
        ) : (
          <PressableScale
            scaleTo={0.985}
            onPress={() => onDeadlineChange(new Date())}
            accessibilityRole="button"
            className="flex-row items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-ink bg-brand-soft px-4 py-3.5"
          >
            <Ionicons name="add-circle-outline" size={18} color={brandInk} />
            <Text className="text-sm font-body-bold text-brand-ink">
              Add deadline
            </Text>
          </PressableScale>
        )}
      </View>
    </View>
  );
}
