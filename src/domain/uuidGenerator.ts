export const MIN_COUNT = 1;
export const MAX_COUNT = 50;
export const DEFAULT_COUNT = 5;

export const MIN_TOKEN_LENGTH = 8;
export const MAX_TOKEN_LENGTH = 128;
export const DEFAULT_TOKEN_LENGTH = 32;

export const CHARSET_UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const CHARSET_LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
export const CHARSET_NUMBERS = "0123456789";
export const CHARSET_SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";

export interface UuidOptions {
  count: number;
  uppercase: boolean;
  noHyphens: boolean;
}

export interface RandomTokenOptions {
  count: number;
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export function clampCount(count: number): number {
  if (!Number.isFinite(count)) {
    return DEFAULT_COUNT;
  }
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.floor(count)));
}

export function clampTokenLength(length: number): number {
  if (!Number.isFinite(length)) {
    return DEFAULT_TOKEN_LENGTH;
  }
  return Math.min(
    MAX_TOKEN_LENGTH,
    Math.max(MIN_TOKEN_LENGTH, Math.floor(length)),
  );
}

export function formatUuid(
  uuid: string,
  options: { uppercase: boolean; noHyphens: boolean },
): string {
  let result = uuid;
  if (options.noHyphens) {
    result = result.replaceAll("-", "");
  }
  if (options.uppercase) {
    result = result.toUpperCase();
  }
  return result;
}

export function generateUuidV4(
  options: { uppercase?: boolean; noHyphens?: boolean } = {},
): string {
  const raw = crypto.randomUUID();
  return formatUuid(raw, {
    uppercase: options.uppercase ?? false,
    noHyphens: options.noHyphens ?? false,
  });
}

export function generateUuids(options: UuidOptions): string[] {
  const count = clampCount(options.count);
  const results: string[] = [];
  for (let i = 0; i < count; i++) {
    results.push(
      generateUuidV4({
        uppercase: options.uppercase,
        noHyphens: options.noHyphens,
      }),
    );
  }
  return results;
}

export function buildCharset(
  options: Pick<
    RandomTokenOptions,
    "uppercase" | "lowercase" | "numbers" | "symbols"
  >,
): string {
  let charset = "";
  if (options.uppercase) charset += CHARSET_UPPERCASE;
  if (options.lowercase) charset += CHARSET_LOWERCASE;
  if (options.numbers) charset += CHARSET_NUMBERS;
  if (options.symbols) charset += CHARSET_SYMBOLS;
  return charset;
}

export function generateRandomToken(length: number, charset: string): string {
  if (charset.length === 0) {
    throw new Error("At least one character set must be selected.");
  }

  const targetLength = clampTokenLength(length);
  const charsetLength = charset.length;
  // Rejection sampling threshold to avoid modulo bias
  const limit = Math.floor(0x100000000 / charsetLength) * charsetLength;

  const chars: string[] = [];
  const buffer = new Uint32Array(Math.max(targetLength, 16));

  while (chars.length < targetLength) {
    crypto.getRandomValues(buffer);
    for (let i = 0; i < buffer.length && chars.length < targetLength; i++) {
      const value = buffer[i];
      if (value < limit) {
        chars.push(charset[value % charsetLength]);
      }
    }
  }

  return chars.join("");
}

export function generateRandomTokens(options: RandomTokenOptions): string[] {
  const charset = buildCharset(options);
  if (charset.length === 0) {
    throw new Error("At least one character set must be selected.");
  }

  const count = clampCount(options.count);
  const length = clampTokenLength(options.length);
  const results: string[] = [];
  for (let i = 0; i < count; i++) {
    results.push(generateRandomToken(length, charset));
  }
  return results;
}
