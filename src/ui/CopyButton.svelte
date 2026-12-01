<script lang="ts">
  import { onDestroy } from "svelte";
  import { createCopyFeedbackController } from "../utils/clipboard.ts";

  interface Props {
    text: string;
    label?: string;
    copiedLabel?: string;
    variant?: string;
    copiedVariant?: string;
    size?: "sm" | "md";
    class?: string;
    id?: string;
    ariaLabel?: string;
    disabled?: boolean;
    durationMs?: number;
  }

  let {
    text,
    label = "Copy",
    copiedLabel = "Copied!",
    variant = "btn-outline-primary",
    copiedVariant = "btn-success",
    size = "md",
    class: extraClass = "",
    id,
    ariaLabel,
    disabled = false,
    durationMs = 2000,
  }: Props = $props();

  let copied = $state(false);

  const controller = createCopyFeedbackController({
    onChange: (next) => {
      copied = next;
    },
  });

  onDestroy(() => {
    controller.dispose();
  });

  let buttonClass = $derived(
    [
      "btn",
      size === "sm" ? "btn-sm" : "",
      copied ? copiedVariant : variant,
      extraClass,
    ]
      .filter(Boolean)
      .join(" "),
  );

  function handleClick() {
    void controller.trigger(text, durationMs);
  }
</script>

<button
  type="button"
  {id}
  class={buttonClass}
  aria-label={ariaLabel}
  {disabled}
  onclick={handleClick}
>
  {copied ? copiedLabel : label}
</button>
