<script lang="ts">
  import Layout from "../Layout.svelte";
  import {
    DEFAULT_COUNT,
    DEFAULT_TOKEN_LENGTH,
    MAX_COUNT,
    MAX_TOKEN_LENGTH,
    MIN_COUNT,
    MIN_TOKEN_LENGTH,
    buildCharset,
    clampCount,
    clampTokenLength,
    generateRandomTokens,
    generateUuids,
  } from "../../domain/uuidGenerator.ts";

  type GeneratorTab = "uuid" | "token";

  let activeTab = $state<GeneratorTab>("uuid");

  // UUID v4 options
  let uuidCount = $state(DEFAULT_COUNT);
  let uuidUppercase = $state(false);
  let uuidNoHyphens = $state(false);

  // Random Token options
  let tokenLength = $state(DEFAULT_TOKEN_LENGTH);
  let tokenCount = $state(DEFAULT_COUNT);
  let tokenUppercase = $state(true);
  let tokenLowercase = $state(true);
  let tokenNumbers = $state(true);
  let tokenSymbols = $state(false);

  let results = $state<string[]>(
    generateUuids({
      count: DEFAULT_COUNT,
      uppercase: false,
      noHyphens: false,
    }),
  );

  let copiedAll = $state(false);
  let copiedIndex = $state<number | null>(null);
  let copyAllTimer: number | undefined;
  let copyItemTimer: number | undefined;

  let isTokenCharsetEmpty = $derived(
    buildCharset({
      uppercase: tokenUppercase,
      lowercase: tokenLowercase,
      numbers: tokenNumbers,
      symbols: tokenSymbols,
    }).length === 0,
  );

  function resetCopyFeedback() {
    copiedAll = false;
    copiedIndex = null;
    if (copyAllTimer !== undefined) {
      clearTimeout(copyAllTimer);
      copyAllTimer = undefined;
    }
    if (copyItemTimer !== undefined) {
      clearTimeout(copyItemTimer);
      copyItemTimer = undefined;
    }
  }

  function handleGenerateUuids() {
    uuidCount = clampCount(Number(uuidCount));
    results = generateUuids({
      count: uuidCount,
      uppercase: uuidUppercase,
      noHyphens: uuidNoHyphens,
    });
    resetCopyFeedback();
  }

  function handleGenerateTokens() {
    if (isTokenCharsetEmpty) return;
    tokenLength = clampTokenLength(Number(tokenLength));
    tokenCount = clampCount(Number(tokenCount));
    results = generateRandomTokens({
      count: tokenCount,
      length: tokenLength,
      uppercase: tokenUppercase,
      lowercase: tokenLowercase,
      numbers: tokenNumbers,
      symbols: tokenSymbols,
    });
    resetCopyFeedback();
  }

  function switchTab(tab: GeneratorTab) {
    activeTab = tab;
    if (tab === "uuid") {
      handleGenerateUuids();
    } else if (!isTokenCharsetEmpty) {
      handleGenerateTokens();
    } else {
      results = [];
      resetCopyFeedback();
    }
  }

  async function handleCopyItem(text: string, index: number) {
    await navigator.clipboard.writeText(text);
    copiedIndex = index;
    if (copyItemTimer !== undefined) {
      clearTimeout(copyItemTimer);
    }
    copyItemTimer = setTimeout(() => {
      copiedIndex = null;
      copyItemTimer = undefined;
    }, 2000);
  }

  async function handleCopyAll() {
    if (results.length === 0) return;
    await navigator.clipboard.writeText(results.join("\n"));
    copiedAll = true;
    if (copyAllTimer !== undefined) {
      clearTimeout(copyAllTimer);
    }
    copyAllTimer = setTimeout(() => {
      copiedAll = false;
      copyAllTimer = undefined;
    }, 2000);
  }
</script>

<Layout
  title="Developer Help Tool - UUID / Random Token Generator Tool"
  description="You can generate UUID v4 and cryptographically secure random tokens by this tool."
>
  <div class="container mt-4">
    <ul class="nav nav-tabs mb-4" role="tablist">
      <li class="nav-item" role="presentation">
        <button
          type="button"
          class="nav-link {activeTab === 'uuid' ? 'active' : ''}"
          role="tab"
          aria-selected={activeTab === "uuid"}
          onclick={() => switchTab("uuid")}
        >
          UUID v4
        </button>
      </li>
      <li class="nav-item" role="presentation">
        <button
          type="button"
          class="nav-link {activeTab === 'token' ? 'active' : ''}"
          role="tab"
          aria-selected={activeTab === "token"}
          onclick={() => switchTab("token")}
        >
          Random Token
        </button>
      </li>
    </ul>

    {#if activeTab === "uuid"}
      <div class="card mb-4">
        <div class="card-header bg-primary text-white">
          <h5 class="mb-0">UUID v4 Options</h5>
        </div>
        <div class="card-body">
          <div class="row g-3 align-items-end">
            <div class="col-12 col-sm-4 col-md-3">
              <label for="uuidCount" class="form-label fw-bold">
                Count ({MIN_COUNT} - {MAX_COUNT})
              </label>
              <input
                type="number"
                id="uuidCount"
                class="form-control"
                min={MIN_COUNT}
                max={MAX_COUNT}
                bind:value={uuidCount}
              />
            </div>

            <div class="col-12 col-sm-8 col-md-6">
              <div class="d-flex flex-wrap gap-3 pb-1">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    id="uuidUppercase"
                    bind:checked={uuidUppercase}
                  />
                  <label class="form-check-label" for="uuidUppercase">
                    Uppercase
                  </label>
                </div>
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    id="uuidNoHyphens"
                    bind:checked={uuidNoHyphens}
                  />
                  <label class="form-check-label" for="uuidNoHyphens">
                    No hyphens
                  </label>
                </div>
              </div>
            </div>

            <div class="col-12 col-md-3 text-md-end">
              <button
                type="button"
                class="btn btn-primary w-100"
                id="generateUuidBtn"
                onclick={handleGenerateUuids}
              >
                Generate UUIDs
              </button>
            </div>
          </div>
        </div>
      </div>
    {:else}
      <div class="card mb-4">
        <div class="card-header bg-primary text-white">
          <h5 class="mb-0">Random Token Options</h5>
        </div>
        <div class="card-body">
          <div class="row g-3 mb-3">
            <div class="col-12 col-sm-6 col-md-3">
              <label for="tokenLength" class="form-label fw-bold">
                Length ({MIN_TOKEN_LENGTH} - {MAX_TOKEN_LENGTH})
              </label>
              <input
                type="number"
                id="tokenLength"
                class="form-control"
                min={MIN_TOKEN_LENGTH}
                max={MAX_TOKEN_LENGTH}
                bind:value={tokenLength}
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <label for="tokenCount" class="form-label fw-bold">
                Count ({MIN_COUNT} - {MAX_COUNT})
              </label>
              <input
                type="number"
                id="tokenCount"
                class="form-control"
                min={MIN_COUNT}
                max={MAX_COUNT}
                bind:value={tokenCount}
              />
            </div>
            <div class="col-12 col-md-6 d-flex align-items-end justify-content-md-end">
              <button
                type="button"
                class="btn btn-primary w-100 w-md-auto"
                id="generateTokenBtn"
                disabled={isTokenCharsetEmpty}
                onclick={handleGenerateTokens}
              >
                Generate Tokens
              </button>
            </div>
          </div>

          <div class="mb-2 fw-bold">Character Sets</div>
          <div class="d-flex flex-wrap gap-3">
            <div class="form-check">
              <input
                class="form-check-input"
                type="checkbox"
                id="tokenUppercase"
                bind:checked={tokenUppercase}
              />
              <label class="form-check-label" for="tokenUppercase">
                Uppercase (A-Z)
              </label>
            </div>
            <div class="form-check">
              <input
                class="form-check-input"
                type="checkbox"
                id="tokenLowercase"
                bind:checked={tokenLowercase}
              />
              <label class="form-check-label" for="tokenLowercase">
                Lowercase (a-z)
              </label>
            </div>
            <div class="form-check">
              <input
                class="form-check-input"
                type="checkbox"
                id="tokenNumbers"
                bind:checked={tokenNumbers}
              />
              <label class="form-check-label" for="tokenNumbers">
                Numbers (0-9)
              </label>
            </div>
            <div class="form-check">
              <input
                class="form-check-input"
                type="checkbox"
                id="tokenSymbols"
                bind:checked={tokenSymbols}
              />
              <label class="form-check-label" for="tokenSymbols">
                Symbols (!@#$...)
              </label>
            </div>
          </div>

          {#if isTokenCharsetEmpty}
            <div class="alert alert-warning mt-3 mb-0 py-2" role="alert">
              Please select at least one character set.
            </div>
          {/if}
        </div>
      </div>
    {/if}

    <div class="card">
      <div class="card-header d-flex align-items-center justify-content-between">
        <h5 class="mb-0">
          Generated Results ({results.length})
        </h5>
        <button
          type="button"
          class="btn btn-sm {copiedAll ? 'btn-success' : 'btn-outline-primary'}"
          id="copyAllBtn"
          disabled={results.length === 0}
          onclick={handleCopyAll}
        >
          {copiedAll ? "Copied!" : "Copy All"}
        </button>
      </div>
      <div class="card-body p-0">
        {#if results.length === 0}
          <p class="text-muted text-center my-4 mb-4">No results generated.</p>
        {:else}
          <ul class="list-group list-group-flush" id="resultList">
            {#each results as item, index}
              <li
                class="list-group-item d-flex align-items-center justify-content-between gap-3"
              >
                <span class="font-monospace text-break">{item}</span>
                <button
                  type="button"
                  class="btn btn-sm flex-shrink-0 {copiedIndex === index
                    ? 'btn-success'
                    : 'btn-outline-secondary'}"
                  aria-label="Copy item {index + 1}"
                  onclick={() => handleCopyItem(item, index)}
                >
                  {copiedIndex === index ? "Copied!" : "Copy"}
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>
  </div>
</Layout>
