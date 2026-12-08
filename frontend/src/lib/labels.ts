type Translator = { has: (key: never) => boolean } & ((key: never) => string);

export function categoryLabel(t: Translator, value: string) {
  return t.has(value as never) ? t(value as never) : value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, " ");
}

export function colorName(t: Translator, value: string) {
  return t.has(value as never) ? t(value as never) : value;
}
