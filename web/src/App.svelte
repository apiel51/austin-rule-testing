<script lang="ts">
  import AddBench from "./lib/AddBench.svelte";
  import NameBench from "./lib/NameBench.svelte";
  import RuleList from "./lib/RuleList.svelte";
  import { listRules, type BenchMode } from "./lib/rules";

  const rules = listRules();

  const modes: readonly { id: BenchMode; label: string; hint: string }[] = [
    { id: "rules", label: "Rules", hint: "The three dummy rules in this repo" },
    { id: "add", label: "Add", hint: "The typed example, running in the page" },
    { id: "names", label: "Names", hint: "Test titles written after behavior" },
  ];

  let mode = $state<BenchMode>("rules");

  let current = $derived(modes.find((item) => item.id === mode) ?? modes[0]);

  function choose(next: BenchMode): void {
    mode = next;
  }
</script>

<main class="shell">
  <header class="mast">
    <p class="stamp">Prototype</p>
    <div>
      <p class="kicker">austin-rule-testing</p>
      <h1>Rule bench</h1>
    </div>
  </header>

  <section class="frame">
    <nav aria-label="Bench">
      {#each modes as item (item.id)}
        <button
          type="button"
          aria-current={mode === item.id ? "page" : undefined}
          onclick={() => choose(item.id)}
        >
          <span>{item.label}</span>
          <small>{item.hint}</small>
        </button>
      {/each}
    </nav>

    <div class="stage">
      <p class="kicker">{current.label}</p>
      <h2>
        {#if mode === "rules"}
          What this repo asks for
        {:else if mode === "add"}
          Add two numbers
        {:else}
          Name the behavior
        {/if}
      </h2>
      <p class="lede">
        {#if mode === "rules"}
          These files under <span class="mono">.cursor/rules</span> are the guidance this bench follows.
        {:else if mode === "add"}
          Exported functions keep an explicit return type. This one is the example from the TypeScript rule.
        {:else}
          A test title should say what happens. The first letter is lowercased, and a trailing period is removed.
        {/if}
      </p>

      <div hidden={mode !== "rules"}>
        <RuleList {rules} onOpen={choose} />
      </div>
      <div hidden={mode !== "add"}>
        <AddBench />
      </div>
      <div hidden={mode !== "names"}>
        <NameBench />
      </div>
    </div>
  </section>
</main>

<style>
  .shell {
    width: min(1120px, calc(100% - 32px));
    margin: 0 auto;
    padding: 28px 0 48px;
  }

  .mast {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 18px;
  }

  .stamp {
    order: 2;
    margin: 0 0 8px;
    border: 1.5px solid var(--oxide);
    color: var(--oxide-deep);
    padding: 5px 7px 4px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    transform: rotate(-2deg);
  }

  h1 {
    margin: 4px 0 0;
    font-family: Literata, Georgia, serif;
    font-size: 52px;
    font-weight: 600;
    line-height: 0.9;
    letter-spacing: -0.04em;
  }

  .frame {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr);
    min-height: 640px;
    min-width: 0;
    max-width: 100%;
    border: 1px solid var(--ink);
    background: var(--sheet);
    box-shadow: 8px 8px 0 var(--ink);
  }

  nav {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 18px;
    border-right: 1px solid var(--ink);
    background: #f6f0e4;
  }

  nav button {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
    border: 1px solid transparent;
    background: transparent;
    padding: 12px;
    text-align: left;
    cursor: pointer;
  }

  nav button span {
    font-size: 18px;
    font-weight: 600;
  }

  nav button small {
    color: var(--ink-soft);
    font-size: 13px;
    line-height: 1.35;
  }

  nav button[aria-current="page"] {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--paper);
  }

  nav button[aria-current="page"] small {
    color: #e4d8c4;
  }

  .stage {
    min-width: 0;
    padding: 32px 36px 36px;
  }

  h2 {
    margin: 6px 0 0;
    font-family: Literata, Georgia, serif;
    font-size: 40px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .lede {
    max-width: min(52ch, 100%);
    margin: 14px 0 0;
    color: var(--ink-soft);
    font-size: 17px;
    line-height: 1.5;
  }

  @media (max-width: 800px) {
    .shell {
      width: min(100% - 20px, 1120px);
      padding-top: 16px;
    }

    .mast {
      align-items: flex-start;
    }

    h1 {
      font-size: 40px;
    }

    .frame {
      grid-template-columns: minmax(0, 1fr);
      box-shadow: 5px 5px 0 var(--ink);
    }

    nav {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
      border-right: none;
      border-bottom: 1px solid var(--ink);
      padding: 10px;
    }

    nav button {
      padding: 8px;
    }

    nav button small {
      display: none;
    }

    .stage {
      padding: 22px 16px 28px;
    }

    h2 {
      font-size: 32px;
    }
  }
</style>
