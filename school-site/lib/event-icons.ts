export const EVENT_ICON_KEYS = [
  "trophy",
  "leaf",
  "star",
  "masks",
  "sports",
  "flask",
  "lotus",
] as const;

export type EventIconKey = (typeof EVENT_ICON_KEYS)[number];