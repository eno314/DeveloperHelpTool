<script lang="ts">
  import Layout from "../Layout.svelte";
  import CopyButton from "../CopyButton.svelte";
  import { onMount, onDestroy } from "svelte";
  import { formatDate } from "../../utils/dateUtils.ts";
  import {
    TIMEZONE_GROUPS,
    getCurrentTimeValues,
    convertFromTimestamp,
    convertFromLocalTime,
    convertFromUtcTime,
  } from "../../domain/timestamp.ts";

  const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  let currentTimestamp = $state("");
  let localTimeVal = $state("");
  let utcTimeVal = $state("");

  let selectedTimezone = $state("");
  let selectedTimeVal = $state("");

  let converterTimestamp = $state("");
  let converterLocalTime = $state("");
  let converterUtcTime = $state("");

  let intervalId: number;

  function updateCurrentTime() {
    const now = new Date();
    const values = getCurrentTimeValues(now, localTimeZone, selectedTimezone);
    currentTimestamp = values.currentTimestamp;
    localTimeVal = values.localTimeVal;
    utcTimeVal = values.utcTimeVal;
    selectedTimeVal = values.selectedTimeVal;
  }

  onMount(() => {
    const initDate = new Date();
    converterTimestamp = Math.floor(initDate.getTime() / 1000).toString();
    converterLocalTime = formatDate(initDate, localTimeZone);
    converterUtcTime = formatDate(initDate, "UTC");

    updateCurrentTime();
    intervalId = setInterval(updateCurrentTime, 100);
  });

  onDestroy(() => {
    if (intervalId !== undefined) {
      clearInterval(intervalId);
    }
  });

  function onConverterTimestampInput(e: Event) {
    const newTs = (e.target as HTMLInputElement).value;
    converterTimestamp = newTs;
    const result = convertFromTimestamp(newTs, localTimeZone);
    if (result) {
      converterLocalTime = result.converterLocalTime;
      converterUtcTime = result.converterUtcTime;
    }
  }

  function onConverterLocalTimeInput(e: Event) {
    const newLocalTime = (e.target as HTMLInputElement).value;
    converterLocalTime = newLocalTime;
    const result = convertFromLocalTime(newLocalTime, localTimeZone);
    if (result) {
      converterTimestamp = result.converterTimestamp;
      converterUtcTime = result.converterUtcTime;
    }
  }

  function onConverterUtcTimeInput(e: Event) {
    const newUtcTime = (e.target as HTMLInputElement).value;
    converterUtcTime = newUtcTime;
    const result = convertFromUtcTime(newUtcTime, localTimeZone);
    if (result) {
      converterTimestamp = result.converterTimestamp;
      converterLocalTime = result.converterLocalTime;
    }
  }
</script>

<Layout title="Developer Help Tool - Timestamp Tool" description="You can check current time and unix timestamp by this tool.">
<div class="container mt-4">
  <div class="row">
    <div class="col-12 col-md-6 mb-4 mb-md-0">
      <div class="card mb-4">
        <div class="card-header bg-primary text-white">
          <h5 class="mb-0">Current Unix Timestamp (Seconds)</h5>
        </div>
        <div class="card-body d-flex align-items-center justify-content-between">
          <h2 class="mb-0 text-monospace" id="currentTimestamp">{currentTimestamp}</h2>
          <CopyButton text={currentTimestamp} ariaLabel="Copy timestamp" />
        </div>
      </div>

      <div class="card h-100">
        <div class="card-header bg-secondary text-white">
          <h5 class="mb-0">Current Time</h5>
        </div>
        <div class="card-body">
          <table class="table table-striped table-hover mb-0">
            <thead>
              <tr>
                <th scope="col">Timezone / City</th>
                <th scope="col">Time (YYYY-MM-DD HH:mm:ss)</th>
                <th scope="col" style="width: 100px">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="align-middle">Local Time</td>
                <td class="text-monospace align-middle">{localTimeVal}</td>
                <td>
                  <CopyButton
                    text={localTimeVal}
                    size="sm"
                    ariaLabel="Copy time for Local Time"
                  />
                </td>
              </tr>
              <tr>
                <td class="align-middle">UTC (GMT)</td>
                <td class="text-monospace align-middle">{utcTimeVal}</td>
                <td>
                  <CopyButton
                    text={utcTimeVal}
                    size="sm"
                    ariaLabel="Copy time for UTC (GMT)"
                  />
                </td>
              </tr>
              <tr>
                <td class="align-middle">
                  <select
                    class="form-select form-select-sm"
                    aria-label="Select timezone"
                    bind:value={selectedTimezone}
                  >
                    <option value="">Select a Timezone...</option>
                    {#each TIMEZONE_GROUPS as group}
                      <optgroup label={group.group}>
                        {#each group.options as tz}
                          <option value={tz.value}>{tz.label}</option>
                        {/each}
                      </optgroup>
                    {/each}
                  </select>
                </td>
                <td class="text-monospace align-middle">{selectedTimeVal}</td>
                <td>
                  <CopyButton
                    text={selectedTimeVal}
                    size="sm"
                    class={selectedTimezone ? "" : "d-none"}
                    ariaLabel="Copy time for selected timezone"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="col-12 col-md-6">
      <div class="card h-100">
        <div class="card-header bg-secondary text-white">
          <h5 class="mb-0">Timestamp Converter</h5>
        </div>
        <div class="card-body">
          <div class="mb-3">
            <label for="converterTimestamp" class="form-label fw-bold">
              Unix Timestamp (Seconds)
            </label>
            <div class="input-group">
              <input
                type="number"
                class="form-control text-monospace"
                id="converterTimestamp"
                value={converterTimestamp}
                oninput={onConverterTimestampInput}
              />
              <CopyButton
                text={converterTimestamp}
                variant="btn-outline-secondary"
                ariaLabel="Copy converter timestamp"
              />
            </div>
          </div>

          <div class="mb-3">
            <label for="converterLocalTime" class="form-label fw-bold">
              Local Time (YYYY-MM-DD HH:mm:ss)
            </label>
            <div class="input-group">
              <input
                type="text"
                class="form-control text-monospace"
                id="converterLocalTime"
                value={converterLocalTime}
                oninput={onConverterLocalTimeInput}
              />
              <CopyButton
                text={converterLocalTime}
                variant="btn-outline-secondary"
                ariaLabel="Copy converter local time"
              />
            </div>
          </div>

          <div class="mb-3">
            <label for="converterUtcTime" class="form-label fw-bold">
              UTC Time (YYYY-MM-DD HH:mm:ss)
            </label>
            <div class="input-group">
              <input
                type="text"
                class="form-control text-monospace"
                id="converterUtcTime"
                value={converterUtcTime}
                oninput={onConverterUtcTimeInput}
              />
              <CopyButton
                text={converterUtcTime}
                variant="btn-outline-secondary"
                ariaLabel="Copy converter UTC time"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .text-monospace {
    font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
  }
</style>
</Layout>
