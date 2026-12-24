import { Text, View } from "react-native";
import { softShadow } from "../../constants/tones";
import Mochiku, { Mood } from "../Mochiku";
import Reveal from "../ui/Reveal";

function EmptyCard({
  mood,
  kicker,
  title,
  body,
}: {
  mood: Mood;
  kicker: string;
  title: string;
  body?: string;
}) {
  return (
    <Reveal variant="fade" duration={260}>
      <View
        className="mx-5 mt-8 items-center rounded-[28px] border-2 border-ink bg-paper px-6 py-8"
        style={softShadow}
      >
        <View className="items-center justify-center rounded-full border-2 border-ink bg-brand-soft p-3">
          <Mochiku mood={mood} height={160} width={160} />
        </View>
        <View className="mb-2 mt-3 flex-row items-center gap-2">
            <Text className="text-[10px] font-body-bold uppercase tracking-widest text-ink-faint">
            {kicker}
          </Text>
        </View>
        <Text className="text-center font-display text-xl leading-7 text-ink">
          {title}
        </Text>
        {body ? (
          <Text className="mt-2 text-center text-sm font-body-medium leading-relaxed text-ink-soft">
            {body}
          </Text>
        ) : null}
      </View>
    </Reveal>
  );
}

export function LibraryEmptyState({
  nothingAtAll,
  filterLabel,
}: {
  nothingAtAll: boolean;
  filterLabel: string;
}) {
  return (
    <EmptyCard
      mood="sleeping"
      kicker={nothingAtAll ? "Your archive" : filterLabel}
      title={
        nothingAtAll
          ? "Nothing to remember yet"
          : `Nothing in ${filterLabel.toLowerCase()} yet`
      }
      body={
        nothingAtAll
          ? "Snap a bill, a flyer, anything, Mochiku will hold onto it for you"
          : undefined
      }
    />
  );
}

export function DraftsEmptyState() {
  return (
    <EmptyCard
      mood="idle"
      kicker="Drafts"
      title="No drafts right now"
      body="Anything I'm still reading will show up here"
    />
  );
}
