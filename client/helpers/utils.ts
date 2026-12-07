import { StyledOptions } from "@mui/styled-engine";

export function classJoin(...classes: Array<string | null | undefined | false>) {
  return classes.filter(x => x).join(" ") || undefined;
}

export const transientOptions: StyledOptions<any> = {
  shouldForwardProp: (propName: string) => !propName.startsWith('$'),
};

export function mapObject<T extends Record<string, any>>(obj: T, map: (value: T[keyof T], key: keyof T) => T[keyof T]): T {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, map(value, key)])) as T;
}
