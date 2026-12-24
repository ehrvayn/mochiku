import { Ionicons } from "@expo/vector-icons";
import { Text, TextInput, View } from "react-native";
import { useThemeColor } from "../../theme";
import { ItemField } from "../../types/item";

export const formatKey = (key: string) =>
  key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function FieldRow({
  field,
  value,
  editable,
  low,
  onChange,
}: {
  field: ItemField;
  value: string;
  editable: boolean;
  low: boolean;
  onChange: (text: string) => void;
}) {
  const inkFaint = useThemeColor("ink-faint", "#6F657D");
  const soonInk = useThemeColor("soon-ink", "#845200");

  return (
    <View className="gap-1.5">
      <View className="flex-row items-center justify-between">
        <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-soft">
          {formatKey(field.key)}
        </Text>
        {low && (
          <View className="flex-row items-center gap-1">
            <Ionicons name="alert-circle-outline" size={13} color={soonInk} />
            <Text className="text-[11px] font-body-bold text-soon-ink">
              Check this
            </Text>
          </View>
        )}
      </View>

      {editable ? (
        <TextInput
          className={`rounded-2xl border-2 px-4 py-3 text-sm font-body-medium text-ink ${
            low
              ? "border-dashed border-soon-ink bg-soon-soft"
              : "border-ink bg-cream"
          }`}
          value={value}
          onChangeText={onChange}
          placeholder="Not set"
          placeholderTextColor={inkFaint}
          accessibilityLabel={formatKey(field.key)}
        />
      ) : (
        <View
          className={`rounded-2xl border px-4 py-3 ${
            low
              ? "border-2 border-dashed border-soon-ink bg-soon-soft"
              : "border-line bg-cream"
          }`}
        >
          <Text className="text-sm font-body-medium text-ink">
            {field.value || "Not set"}
          </Text>
        </View>
      )}
    </View>
  );
}
