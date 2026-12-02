<script lang="ts">
  import { addExampleSource, parseFiniteNumber, sumState } from "./bench";

  let left = $state("2");
  let right = $state("3");

  let outcome = $derived(sumState(left, right));
  let source = addExampleSource();

  function invalid(raw: string): boolean {
    return raw.trim().length > 0 && parseFiniteNumber(raw) === null;
  }
</script>

<form
  onsubmit={(event) => {
    event.preventDefault();
  }}
>
  <div class="equation">
    <label>
      <span>a <span class="sr-only">first number</span></span>
      <input
        bind:value={left}
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
        aria-invalid={invalid(left)}
      />
    </label>
    <span class="plus" aria-hidden="true">+</span>
    <label>
      <span>b <span class="sr-only">second number</span></span>
      <input
        bind:value={right}
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
        aria-invalid={invalid(right)}
      />
    </label>
  </div>
</form>

<div
  class="result"
  class:ready={outcome.status === "ready"}
  role="status"
>
  {#if outcome.status === "ready"}
    <p class="label">Sum</p>
    <p class="value">{outcome.sum}</p>
  {:else if outcome.status === "incomplete"}
    <p class="message">Enter the other number.</p>
  {:else if outcome.status === "invalid"}
    <p class="message">Use finite numbers, such as -2 or 3.5.</p>
  {:else}
    <p class="message">Enter two numbers.</p>
  {/if}
</div>

<pre class="mono"><code>{source}</code></pre>

<style>
  form {
    margin-top: 8px;
  }

  .equation {
    display: flex;
    align-items: flex-end;
    gap: 18px;
  }

  label {
    flex: 1;
    min-width: 0;
  }

  label span {
    display: block;
    font-size: 12px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }

  input {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    margin-top: 6px;
    border: none;
    border-bottom: 2px solid var(--ink);
    border-radius: 0;
    background: transparent;
    padding: 6px 0 8px;
    font-family: Literata, Georgia, serif;
    font-size: 42px;
    letter-spacing: -0.03em;
  }

  input[aria-invalid="true"] {
    border-bottom-color: var(--oxide);
  }

  .plus {
    padding-bottom: 10px;
    font-family: Literata, Georgia, serif;
    font-size: 36px;
  }

  .result {
    margin-top: 28px;
    min-height: 112px;
    padding: 18px 20px;
    border: 1px solid var(--line);
    background: #efe8da;
  }

  .result.ready {
    border-color: var(--moss);
    background: var(--moss-wash);
  }

  .label {
    margin: 0;
    font-size: 12px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--moss);
  }

  .value {
    margin: 4px 0 0;
    font-family: Literata, Georgia, serif;
    font-size: 64px;
    line-height: 1;
    letter-spacing: -0.04em;
    color: var(--moss);
  }

  .message {
    margin: 18px 0 0;
    max-width: 36ch;
    font-size: 20px;
    line-height: 1.35;
    color: var(--ink-soft);
  }

  pre {
    margin: 22px 0 0;
    max-width: 100%;
    padding: 16px 18px;
    overflow: auto;
    background: #241f1a;
    color: #f6f1e6;
    font-size: 13px;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  @media (max-width: 800px) {
    .equation {
      flex-direction: column;
      align-items: stretch;
      width: 100%;
      min-width: 0;
      gap: 8px;
    }

    .plus {
      padding: 0;
      text-align: center;
    }

    input,
    .value {
      font-size: 40px;
    }
  }
</style>
