export type Tone = {
  key: "urgent" | "soon" | "calm";
  label: string;
  box: string;
  text: string;
  bar: string;
  hero: string;
  heroText: string;
  heroSub: string;
  isOverdue: boolean;
};

const STYLES = {
  urgent: {
    key: "urgent",
    box: "bg-urgent-soft border border-urgent-ink/25",
    text: "text-urgent-ink",
    bar: "bg-urgent",
    hero: "bg-urgent",
    heroText: "text-night",
    heroSub: "text-night/80",
  },
  soon: {
    key: "soon",
    box: "bg-soon-soft border border-soon-ink/25",
    text: "text-soon-ink",
    bar: "bg-soon",
    hero: "bg-soon",
    heroText: "text-night",
    heroSub: "text-night/80",
  },
  calm: {
    key: "calm",
    box: "bg-calm-soft border border-calm-ink/25",
    text: "text-calm-ink",
    bar: "bg-calm",
    hero: "bg-calm",
    heroText: "text-night",
    heroSub: "text-night/80",
  },
} as const;

export function getTone(days: number): Tone {
  const label =
    days < 0
      ? `${-days} ${-days === 1 ? "day" : "days"}`
      : days === 0
        ? "Due today"
        : days === 1
          ? "Due tomorrow"
          : `${days}`;

  const style =
    days <= 1 ? STYLES.urgent : days <= 7 ? STYLES.soon : STYLES.calm;

  const isOverdue = days < 0;

  return { ...style, label, isOverdue };
}

export const softShadow = {
  shadowColor: "#1F1828",
  shadowOpacity: 0.16,
  shadowRadius: 0,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Editorial offset shadow for hero cards and primary actions. */
export const hardShadow = {
  shadowColor: "#1F1828",
  shadowOpacity: 1,
  shadowRadius: 0,
  shadowOffset: { width: 0, height: 5 },
  elevation: 6,
} as const;
