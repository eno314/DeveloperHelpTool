export interface ClipboardWriter {
  writeText(text: string): Promise<void>;
}

/**
 * Copies text to the clipboard using the provided writer or `navigator.clipboard`.
 * Returns `true` if the copy succeeded, or `false` if unavailable or rejected.
 */
export async function copyTextToClipboard(
  text: string,
  clipboard: ClipboardWriter | undefined = globalThis.navigator?.clipboard,
): Promise<boolean> {
  if (!clipboard) {
    return false;
  }
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export interface CopyFeedbackControllerOptions {
  onChange: (copied: boolean) => void;
  durationMs?: number;
  copyFn?: (text: string) => Promise<boolean>;
  setTimeoutFn?: (callback: () => void, ms: number) => number;
  clearTimeoutFn?: (id: number) => void;
}

export interface CopyFeedbackController {
  trigger: (text: string, overrideDurationMs?: number) => Promise<boolean>;
  dispose: () => void;
}

/**
 * Manages temporary "copied" feedback state with safe timer reset and cleanup.
 */
export function createCopyFeedbackController(
  options: CopyFeedbackControllerOptions,
): CopyFeedbackController {
  const {
    onChange,
    durationMs = 2000,
    copyFn = copyTextToClipboard,
    setTimeoutFn = (cb, ms) => globalThis.setTimeout(cb, ms),
    clearTimeoutFn = (id) => globalThis.clearTimeout(id),
  } = options;

  let timerId: number | undefined;

  const clearPendingTimer = () => {
    if (timerId !== undefined) {
      clearTimeoutFn(timerId);
      timerId = undefined;
    }
  };

  return {
    async trigger(text: string, overrideDurationMs?: number): Promise<boolean> {
      const ok = await copyFn(text);
      if (!ok) {
        return false;
      }

      clearPendingTimer();
      onChange(true);
      timerId = setTimeoutFn(() => {
        timerId = undefined;
        onChange(false);
      }, overrideDurationMs ?? durationMs);
      return true;
    },
    dispose(): void {
      clearPendingTimer();
    },
  };
}
