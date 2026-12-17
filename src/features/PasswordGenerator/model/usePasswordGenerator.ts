import wordsText from "./words.txt?raw";

const words = wordsText.split("\n");
const characters = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/|~",
};

export type Settings = {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  minNumbers: number;
  minSymbols: number;
  ambiguous: boolean;
};

export type PhraseSettings = {
  count: number;
  separator: string;
  capitalize: boolean;
  number: boolean;
};

const random = (max: number) => {
  const limit = Math.floor(0x100000000 / max) * max;
  const value = new Uint32Array(1);
  do crypto.getRandomValues(value);
  while (value[0] >= limit);
  return value[0] % max;
};

export const generatePassword = (settings: Settings) => {
  const groups = (Object.keys(characters) as (keyof typeof characters)[])
    .filter((key) => settings[key])
    .map((key) => ({
      key,
      chars: settings.ambiguous
        ? characters[key].replace(/[ilI1LoO0]/g, "")
        : characters[key],
    }));
  const result: string[] = [];
  for (const group of groups) {
    const count =
      group.key === "numbers"
        ? Math.max(1, settings.minNumbers)
        : group.key === "symbols"
          ? Math.max(1, settings.minSymbols)
          : 1;
    for (let i = 0; i < count; i++)
      result.push(group.chars[random(group.chars.length)]);
  }
  const pool = groups.map((group) => group.chars).join("");
  while (result.length < settings.length)
    result.push(pool[random(pool.length)]);
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.join("");
};

export const generatePhrase = (settings: PhraseSettings) => {
  const result = Array.from(
    { length: settings.count },
    () => words[random(words.length)],
  );
  if (settings.capitalize) {
    for (let i = 0; i < result.length; i++)
      result[i] = result[i][0].toUpperCase() + result[i].slice(1);
  }
  if (settings.number) result[random(result.length)] += String(random(10));
  return result.join(settings.separator);
};
