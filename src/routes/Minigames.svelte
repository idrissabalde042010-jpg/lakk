<script lang="ts">
  import { app } from '../lib/store.svelte';
  import Games from './Games.svelte';

  function goBack(): void {
    app.setScreen('games');
  }
</script>

<div class="minigames-screen">
  <button class="back" onclick={goBack} aria-label="Retour">←</button>
  <Games />
</div>

<style>
  .minigames-screen {
    position: relative;
    padding: 0 16px 18px;
  }
  .back {
    position: absolute;
    top: 16px;
    left: 16px;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: var(--card);
    color: var(--ink);
    font-size: 20px;
    display: grid;
    place-items: center;
    cursor: pointer;
    z-index: 5;
  }
  .back:hover {
    border-color: var(--orange);
    color: var(--ink);
  }
  .back:focus-visible {
    outline: 2px solid var(--orange);
    outline-offset: 2px;
  }
</style>
