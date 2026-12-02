import { expect } from "@std/expect";
import {
  copyTextToClipboard,
  createCopyFeedbackController,
} from "../../src/utils/clipboard.ts";

Deno.test("copyTextToClipboard writes text and returns true on success", async () => {
  let written = "";
  const ok = await copyTextToClipboard("hello", {
    writeText(text: string) {
      written = text;
      return Promise.resolve();
    },
  });

  expect(ok).toBe(true);
  expect(written).toBe("hello");
});

Deno.test("copyTextToClipboard returns false when clipboard is unavailable", async () => {
  const ok = await copyTextToClipboard("hello", undefined);
  expect(ok).toBe(false);
});

Deno.test("copyTextToClipboard returns false when writeText rejects", async () => {
  const ok = await copyTextToClipboard("hello", {
    writeText() {
      return Promise.reject(new Error("permission denied"));
    },
  });
  expect(ok).toBe(false);
});

Deno.test("createCopyFeedbackController sets copied true then resets after duration", async () => {
  const states: boolean[] = [];
  let scheduledCallback: (() => void) | undefined;
  let scheduledMs = 0;

  const controller = createCopyFeedbackController({
    durationMs: 1500,
    onChange: (copied) => states.push(copied),
    copyFn: () => Promise.resolve(true),
    setTimeoutFn: (cb, ms) => {
      scheduledCallback = cb;
      scheduledMs = ms;
      return 1;
    },
    clearTimeoutFn: () => {},
  });

  const ok = await controller.trigger("abc");
  expect(ok).toBe(true);
  expect(states).toEqual([true]);
  expect(scheduledMs).toBe(1500);

  scheduledCallback?.();
  expect(states).toEqual([true, false]);
});

Deno.test("createCopyFeedbackController resets timer on rapid re-trigger", async () => {
  const states: boolean[] = [];
  const clearedIds: number[] = [];
  let nextId = 1;
  const callbacks = new Map<number, () => void>();

  const controller = createCopyFeedbackController({
    onChange: (copied) => states.push(copied),
    copyFn: () => Promise.resolve(true),
    setTimeoutFn: (cb) => {
      const id = nextId++;
      callbacks.set(id, cb);
      return id;
    },
    clearTimeoutFn: (id) => {
      clearedIds.push(id);
      callbacks.delete(id);
    },
  });

  await controller.trigger("first");
  await controller.trigger("second");

  expect(clearedIds).toEqual([1]);
  expect(callbacks.has(1)).toBe(false);
  expect(callbacks.has(2)).toBe(true);

  callbacks.get(2)?.();
  expect(states).toEqual([true, true, false]);
});

Deno.test("createCopyFeedbackController does not change state when copy fails", async () => {
  const states: boolean[] = [];
  const controller = createCopyFeedbackController({
    onChange: (copied) => states.push(copied),
    copyFn: () => Promise.resolve(false),
  });

  const ok = await controller.trigger("fail");
  expect(ok).toBe(false);
  expect(states).toEqual([]);
});

Deno.test("createCopyFeedbackController.dispose clears pending timer", async () => {
  const clearedIds: number[] = [];
  const controller = createCopyFeedbackController({
    onChange: () => {},
    copyFn: () => Promise.resolve(true),
    setTimeoutFn: () => 42,
    clearTimeoutFn: (id) => clearedIds.push(id),
  });

  await controller.trigger("abc");
  controller.dispose();

  expect(clearedIds).toEqual([42]);
});
