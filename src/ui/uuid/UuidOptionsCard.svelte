<script lang="ts">
  import { MAX_COUNT, MIN_COUNT } from "../../domain/uuidGenerator.ts";

  let {
    count = $bindable(),
    uppercase = $bindable(),
    noHyphens = $bindable(),
    onGenerate,
  }: {
    count: number;
    uppercase: boolean;
    noHyphens: boolean;
    onGenerate: () => void;
  } = $props();
</script>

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
          bind:value={count}
        />
      </div>

      <div class="col-12 col-sm-8 col-md-6">
        <div class="d-flex flex-wrap gap-3 pb-1">
          <div class="form-check">
            <input
              class="form-check-input"
              type="checkbox"
              id="uuidUppercase"
              bind:checked={uppercase}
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
              bind:checked={noHyphens}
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
          onclick={onGenerate}
        >
          Generate UUIDs
        </button>
      </div>
    </div>
  </div>
</div>
