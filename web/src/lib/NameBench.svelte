<script lang="ts">
  import { behaviorExamples, formatBehaviorName, testSnippet } from "./bench";

  let behavior = $state("");

  let name = $derived(formatBehaviorName(behavior));
  let snippet = $derived(testSnippet(name));

  function useExample(example: string): void {
    behavior = example;
  }
</script>

<label class="field">
  <span>Describe the behavior</span>
  <textarea
    bind:value={behavior}
    rows="3"
    placeholder="Returns the sum of two numbers."
    spellcheck="true"
  ></textarea>
</label>

<div class="examples">
  <p>Examples</p>
  <div>
    {#each behaviorExamples as example}
      <button type="button" onclick={() => useExample(example)}>{example}</button>
    {/each}
  </div>
</div>

<div class="outcome" role="status">
  {#if name.length > 0}
    <p class="label">Test name</p>
    <p class="title">{name}</p>
    <pre class="mono"><code>{snippet}</code></pre>
  {:else}
    <p class="message">
      Describe a behavior. The bench turns it into an <span class="mono">it()</span> title
      and drops a trailing period.
    </p>
  {/if}
</div>

<style>
  .field {
    display: block;
    margin-top: 8px;
  }

  .field span,
  .examples p,
  .label {
    display: block;
    font-size: 12px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }

  textarea {
    width: 100%;
    margin-top: 8px;
    border: 1px solid var(--ink);
    border-radius: 0;
    background: #fffdf8;
    padding: 12px 14px;
    resize: vertical;
    line-height: 1.45;
  }

  .examples {
    margin-top: 16px;
  }

  .examples p {
    margin: 0 0 8px;
  }

  .examples div {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  button {
    border: 1px solid var(--ink);
    border-radius: 999px;
    background: transparent;
    padding: 7px 12px;
    cursor: pointer;
    text-align: left;
  }

  button:hover {
    background: var(--ink);
    color: var(--paper);
  }

  .outcome {
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid var(--line);
  }

  .title {
    margin: 8px 0 0;
    font-family: Literata, Georgia, serif;
    font-size: 32px;
    line-height: 1.15;
    letter-spacing: -0.03em;
    overflow-wrap: anywhere;
  }

  .message {
    margin: 0;
    max-width: 46ch;
    font-size: 18px;
    line-height: 1.45;
    color: var(--ink-soft);
  }

  pre {
    margin: 16px 0 0;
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
</style>
