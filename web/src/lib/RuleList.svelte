<script lang="ts">
  import type { BenchMode, Rule } from "./rules";

  interface Props {
    rules: readonly Rule[];
    onOpen: (mode: Exclude<BenchMode, "rules">) => void;
  }

  let { rules, onOpen }: Props = $props();
</script>

<ul class="rules">
  {#each rules as rule (rule.id)}
    <li>
      <p class="scope mono">{rule.scope}</p>
      <h3>{rule.title}</h3>
      <p class="file mono">{rule.file}</p>
      <ul>
        {#each rule.points as point}
          <li>{point}</li>
        {/each}
      </ul>
      {#if rule.action}
        {@const action = rule.action}
        <button type="button" onclick={() => onOpen(action.mode)}>
          {action.label}
        </button>
      {/if}
    </li>
  {/each}
</ul>

<style>
  .rules {
    list-style: none;
    margin: 28px 0 0;
    padding: 0;
  }

  .rules > li {
    min-width: 0;
    padding: 22px 0;
    border-top: 1px solid var(--line);
  }

  .scope {
    margin: 0;
    color: var(--oxide-deep);
    font-size: 12px;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }

  h3 {
    margin: 4px 0 0;
    font-family: Literata, Georgia, serif;
    font-size: 28px;
    font-weight: 600;
    letter-spacing: -0.03em;
  }

  .file {
    margin: 6px 0 0;
    color: var(--ink-soft);
    font-size: 12px;
  }

  ul {
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
  }

  ul li {
    position: relative;
    margin: 0;
    padding: 6px 0 6px 16px;
    color: var(--ink);
    line-height: 1.45;
  }

  ul li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 14px;
    width: 7px;
    height: 1px;
    background: var(--oxide);
  }

  button {
    margin-top: 12px;
    border: 1px solid var(--ink);
    background: transparent;
    padding: 8px 12px;
    cursor: pointer;
  }

  button:hover {
    background: var(--ink);
    color: var(--paper);
  }

</style>
