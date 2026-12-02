<script lang="ts">
  import {
    MAX_COUNT,
    MAX_TOKEN_LENGTH,
    MIN_COUNT,
    MIN_TOKEN_LENGTH,
  } from "../../domain/uuidGenerator.ts";

  let {
    length = $bindable(),
    count = $bindable(),
    uppercase = $bindable(),
    lowercase = $bindable(),
    numbers = $bindable(),
    symbols = $bindable(),
    isCharsetEmpty,
    onGenerate,
  }: {
    length: number;
    count: number;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
    isCharsetEmpty: boolean;
    onGenerate: () => void;
  } = $props();
</script>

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
          bind:value={length}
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
          bind:value={count}
        />
      </div>
      <div class="col-12 col-md-6 d-flex align-items-end justify-content-md-end">
        <button
          type="button"
          class="btn btn-primary w-100 w-md-auto"
          id="generateTokenBtn"
          disabled={isCharsetEmpty}
          onclick={onGenerate}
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
          bind:checked={uppercase}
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
          bind:checked={lowercase}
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
          bind:checked={numbers}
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
          bind:checked={symbols}
        />
        <label class="form-check-label" for="tokenSymbols">
          Symbols (!@#$...)
        </label>
      </div>
    </div>

    {#if isCharsetEmpty}
      <div class="alert alert-warning mt-3 mb-0 py-2" role="alert">
        Please select at least one character set.
      </div>
    {/if}
  </div>
</div>
