export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_OUT_QUINT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.9,
};

export const SPRING_MAGNETIC = {
  stiffness: 260,
  damping: 22,
  mass: 0.4,
};

export function cappedDelay(index: number, step = 0.05, max = 0.25): number {
  return Math.min(index * step, max);
}
