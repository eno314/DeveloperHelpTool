import { expect } from "@std/expect";
import {
  buildCharset,
  CHARSET_LOWERCASE,
  CHARSET_NUMBERS,
  CHARSET_SYMBOLS,
  CHARSET_UPPERCASE,
  clampCount,
  clampTokenLength,
  DEFAULT_COUNT,
  DEFAULT_TOKEN_LENGTH,
  formatUuid,
  generateRandomToken,
  generateRandomTokens,
  generateUuids,
  generateUuidV4,
  MAX_COUNT,
  MAX_TOKEN_LENGTH,
  MIN_COUNT,
  MIN_TOKEN_LENGTH,
} from "../../src/domain/uuidGenerator.ts";

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const UUID_V4_UPPER_REGEX =
  /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/;
const UUID_V4_NO_HYPHENS_REGEX = /^[0-9a-f]{12}4[0-9a-f]{3}[89ab][0-9a-f]{15}$/;

Deno.test("clampCount clamps values within [MIN_COUNT, MAX_COUNT]", () => {
  expect(clampCount(1)).toBe(1);
  expect(clampCount(50)).toBe(50);
  expect(clampCount(0)).toBe(MIN_COUNT);
  expect(clampCount(-10)).toBe(MIN_COUNT);
  expect(clampCount(100)).toBe(MAX_COUNT);
  expect(clampCount(5.9)).toBe(5);
  expect(clampCount(Number.NaN)).toBe(DEFAULT_COUNT);
});

Deno.test("clampTokenLength clamps values within [MIN_TOKEN_LENGTH, MAX_TOKEN_LENGTH]", () => {
  expect(clampTokenLength(8)).toBe(8);
  expect(clampTokenLength(128)).toBe(128);
  expect(clampTokenLength(3)).toBe(MIN_TOKEN_LENGTH);
  expect(clampTokenLength(256)).toBe(MAX_TOKEN_LENGTH);
  expect(clampTokenLength(16.7)).toBe(16);
  expect(clampTokenLength(Number.NaN)).toBe(DEFAULT_TOKEN_LENGTH);
});

Deno.test("formatUuid applies uppercase and noHyphens options", () => {
  const sample = "550e8400-e29b-41d4-a716-446655440000";
  expect(formatUuid(sample, { uppercase: false, noHyphens: false })).toBe(
    sample,
  );
  expect(formatUuid(sample, { uppercase: true, noHyphens: false })).toBe(
    "550E8400-E29B-41D4-A716-446655440000",
  );
  expect(formatUuid(sample, { uppercase: false, noHyphens: true })).toBe(
    "550e8400e29b41d4a716446655440000",
  );
  expect(formatUuid(sample, { uppercase: true, noHyphens: true })).toBe(
    "550E8400E29B41D4A716446655440000",
  );
});

Deno.test("generateUuidV4 generates valid UUID v4 strings", () => {
  const standard = generateUuidV4();
  expect(UUID_V4_REGEX.test(standard)).toBe(true);

  const upper = generateUuidV4({ uppercase: true });
  expect(UUID_V4_UPPER_REGEX.test(upper)).toBe(true);

  const noHyphens = generateUuidV4({ noHyphens: true });
  expect(noHyphens.length).toBe(32);
  expect(UUID_V4_NO_HYPHENS_REGEX.test(noHyphens)).toBe(true);
});

Deno.test("generateUuids generates requested count of unique UUIDs", () => {
  const list = generateUuids({ count: 10, uppercase: false, noHyphens: false });
  expect(list.length).toBe(10);
  expect(new Set(list).size).toBe(10);
  for (const id of list) {
    expect(UUID_V4_REGEX.test(id)).toBe(true);
  }

  const clampedMax = generateUuids({
    count: 100,
    uppercase: true,
    noHyphens: true,
  });
  expect(clampedMax.length).toBe(MAX_COUNT);
  for (const id of clampedMax) {
    expect(id.length).toBe(32);
    expect(id).toBe(id.toUpperCase());
  }

  const clampedMin = generateUuids({
    count: 0,
    uppercase: false,
    noHyphens: false,
  });
  expect(clampedMin.length).toBe(MIN_COUNT);
});

Deno.test("buildCharset combines selected character sets", () => {
  expect(
    buildCharset({
      uppercase: true,
      lowercase: false,
      numbers: false,
      symbols: false,
    }),
  ).toBe(CHARSET_UPPERCASE);

  expect(
    buildCharset({
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    }),
  ).toBe(
    CHARSET_UPPERCASE + CHARSET_LOWERCASE + CHARSET_NUMBERS + CHARSET_SYMBOLS,
  );

  expect(
    buildCharset({
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: false,
    }),
  ).toBe("");
});

Deno.test("generateRandomToken throws when charset is empty", () => {
  expect(() => generateRandomToken(16, "")).toThrow(
    "At least one character set must be selected.",
  );
});

Deno.test("generateRandomTokens generates tokens with specified length, count, and charset", () => {
  const numericTokens = generateRandomTokens({
    count: 5,
    length: 24,
    uppercase: false,
    lowercase: false,
    numbers: true,
    symbols: false,
  });

  expect(numericTokens.length).toBe(5);
  for (const token of numericTokens) {
    expect(token.length).toBe(24);
    expect(/^[0-9]+$/.test(token)).toBe(true);
  }

  const symbolTokens = generateRandomTokens({
    count: 3,
    length: 16,
    uppercase: false,
    lowercase: false,
    numbers: false,
    symbols: true,
  });
  expect(symbolTokens.length).toBe(3);
  for (const token of symbolTokens) {
    expect(token.length).toBe(16);
    for (const ch of token) {
      expect(CHARSET_SYMBOLS.includes(ch)).toBe(true);
    }
  }
});

Deno.test("generateRandomTokens clamps length and count and throws on empty charset", () => {
  const clamped = generateRandomTokens({
    count: 99,
    length: 2,
    uppercase: true,
    lowercase: false,
    numbers: false,
    symbols: false,
  });
  expect(clamped.length).toBe(MAX_COUNT);
  expect(clamped[0].length).toBe(MIN_TOKEN_LENGTH);

  expect(() =>
    generateRandomTokens({
      count: 1,
      length: 16,
      uppercase: false,
      lowercase: false,
      numbers: false,
      symbols: false,
    })
  ).toThrow("At least one character set must be selected.");
});
