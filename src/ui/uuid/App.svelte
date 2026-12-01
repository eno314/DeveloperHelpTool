<script lang="ts">
  import Layout from "../Layout.svelte";
  import UuidOptionsCard from "./UuidOptionsCard.svelte";
  import TokenOptionsCard from "./TokenOptionsCard.svelte";
  import ResultListCard from "./ResultListCard.svelte";
  import {
    DEFAULT_COUNT,
    DEFAULT_TOKEN_LENGTH,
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
  let generationId = $state(0);

  let isTokenCharsetEmpty = $derived(
    buildCharset({
      uppercase: tokenUppercase,
      lowercase: tokenLowercase,
      numbers: tokenNumbers,
      symbols: tokenSymbols,
    }).length === 0,
  );

  function handleGenerateUuids() {
    uuidCount = clampCount(Number(uuidCount));
    results = generateUuids({
      count: uuidCount,
      uppercase: uuidUppercase,
      noHyphens: uuidNoHyphens,
    });
    generationId += 1;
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
    generationId += 1;
  }

  function switchTab(tab: GeneratorTab) {
    activeTab = tab;
    if (tab === "uuid") {
      handleGenerateUuids();
    } else if (!isTokenCharsetEmpty) {
      handleGenerateTokens();
    } else {
      results = [];
      generationId += 1;
    }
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
      <UuidOptionsCard
        bind:count={uuidCount}
        bind:uppercase={uuidUppercase}
        bind:noHyphens={uuidNoHyphens}
        onGenerate={handleGenerateUuids}
      />
    {:else}
      <TokenOptionsCard
        bind:length={tokenLength}
        bind:count={tokenCount}
        bind:uppercase={tokenUppercase}
        bind:lowercase={tokenLowercase}
        bind:numbers={tokenNumbers}
        bind:symbols={tokenSymbols}
        isCharsetEmpty={isTokenCharsetEmpty}
        onGenerate={handleGenerateTokens}
      />
    {/if}

    <ResultListCard {results} {generationId} />
  </div>
</Layout>
