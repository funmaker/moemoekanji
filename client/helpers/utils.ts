import { StyledOptions } from "@mui/styled-engine";

export function classJoin(...classes: Array<string | null | undefined | false>) {
  return classes.filter(x => x).join(" ") || undefined;
}

export const transientOptions: StyledOptions<any> = {
  shouldForwardProp: (propName: string) => !propName.startsWith('$'),
};

export function mapObject<T extends Record<string, any>, R>(obj: T, map: (value: T[keyof T], key: keyof T) => R): { [K in keyof T]: R } {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, map(value, key)])) as { [K in keyof T]: R };
}

export function formatCount(count: number) {
  return count.toLocaleString("en-US");
}

export function formatApprox(count: number) {
  const magnitude = Math.floor(Math.log10(Math.abs(count)));
  const precision = Math.max(1, 10 ** (magnitude - 1));
  return formatCount(Math.round(count / precision) * precision);
}

/** Seeded random number generator (mulberry32). */
export function createRandom(seed: number) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
  };
}

export function randomElement<T>(array: T[], random = Math.random) {
  return array[Math.floor(random() * array.length)];
}

export function shuffle<T>(array: T[], random = Math.random) {
  const result = [...array];
  for(let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  
  return result;
}
