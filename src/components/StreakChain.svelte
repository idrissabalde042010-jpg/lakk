<script lang="ts">
  // Chaîne de cases de la série (style GitHub), discrète.
  // Affiche les 7 derniers jours : cases actives (teal) / inactives (line).
  import { dayKey, shiftDayKey } from '../lib/engine';

  let { activeDays = [] as string[] }: { activeDays?: string[] } = $props();

  const days = $derived(
    Array.from({ length: 7 }, (_, i) => {
      const key = shiftDayKey(dayKey(), -i);
      return { key, active: activeDays.includes(key) };
    }).reverse()
  );
</script>

<div class="streak-chain" aria-label="Série des 7 derniers jours">
  {#each days as day}
    <div
      class="chain-day"
      class:active={day.active}
      aria-label={day.key + (day.active ? ' : actif' : ' : inactif')}
    />
  {/each}
</div>

<style>
  .streak-chain {
    display: flex;
    gap: 4px;
    padding: 4px 0;
  }
  .chain-day {
    width: 14px;
    height: 14px;
    border-radius: 2px;
    background: var(--line);
  }
  .chain-day.active {
    background: var(--teal);
  }
</style>
