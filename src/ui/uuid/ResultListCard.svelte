<script lang="ts">
  import CopyButton from "../CopyButton.svelte";

  let {
    results,
    generationId,
  }: {
    results: string[];
    generationId: number;
  } = $props();

  let allText = $derived(results.join("\n"));
</script>

<div class="card">
  <div class="card-header d-flex align-items-center justify-content-between">
    <h5 class="mb-0">
      Generated Results ({results.length})
    </h5>
    {#key generationId}
      <CopyButton
        id="copyAllBtn"
        text={allText}
        label="Copy All"
        size="sm"
        variant="btn-outline-primary"
        disabled={results.length === 0}
      />
    {/key}
  </div>
  <div class="card-body p-0">
    {#if results.length === 0}
      <p class="text-muted text-center my-4 mb-4">No results generated.</p>
    {:else}
      <ul class="list-group list-group-flush" id="resultList">
        {#each results as item, index (`${generationId}-${index}`)}
          <li
            class="list-group-item d-flex align-items-center justify-content-between gap-3"
          >
            <span class="font-monospace text-break">{item}</span>
            <CopyButton
              text={item}
              size="sm"
              variant="btn-outline-secondary"
              class="flex-shrink-0"
              ariaLabel="Copy item {index + 1}"
            />
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>
