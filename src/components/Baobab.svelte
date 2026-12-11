<script lang="ts">
  // Baobab stylisé qui « pousse » avec la série et réagit à son état.
  // mood : 'happy' (série en cours), 'worried' (série en danger), 'sad' (série rompue)
  // Le baobab ne meurt jamais : même à 0, une jeune pousse reste visible.
  let {
    streak = 0,
    size = 110,
    mood = 'neutral'
  }: { streak?: number; size?: number; mood?: 'happy' | 'worried' | 'sad' | 'neutral' } = $props();

  const spots: [number, number][] = [
    [40, 46], [50, 39], [60, 36], [70, 39], [80, 46],
    [33, 54], [43, 49], [53, 45], [67, 45], [77, 49], [87, 54],
    [50, 56], [60, 54], [70, 56],
  ];
  const shown = $derived(Math.min(spots.length, Math.max(0, streak)));

  // Expression faciale selon l'humeur (trait --line, pas de nouvelle couleur)
  const faceMood = $derived(mood === 'neutral'
    ? (streak > 0 ? 'happy' : streak === 0 ? 'sad' : 'worried')
    : mood);

  // Forme de la bouche selon l'humeur
  const mouthD = $derived(faceMood === 'happy'
    ? 'M54 68 Q60 74 66 68'
    : faceMood === 'sad'
      ? 'M54 68 Q60 62 66 68'
      : 'M54 68 L60 68 L66 68');
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 120 120"
  role="img"
  aria-label={`Baobab, série de ${streak} jour(s), humeur ${faceMood}`}
  class="baobab"
  class:mood-happy={faceMood === 'happy'}
  class:mood-worried={faceMood === 'worried'}
  class:mood-sad={faceMood === 'sad'}
>
  <!-- Halo doux derrière le baobab (couleur selon humeur) -->
  <circle cx="60" cy="60" r="50" fill="var(--leaf)" opacity="0.06" class="halo" />
  <circle cx="60" cy="60" r="34" fill="var(--mango)" opacity="0.08" class="halo" />

  <!-- tronc et branches avec dégradé doux -->
  <defs>
    <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="var(--trunk)" />
      <stop offset="100%" stop-color="var(--mango)" />
    </linearGradient>
  </defs>
  <ellipse cx="60" cy="108" rx="30" ry="5" fill="var(--line)" />
  <path
    d="M59 107 C57 92 55 80 57 66 C50 62 44 60 38 53 M60 66 C67 62 73 59 81 52"
    fill="none"
    stroke="url(#trunkGrad)"
    stroke-width="7"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="trunk"
  />
  <path
    d="M57 96 C54 88 52 84 48 80 M62 92 C66 86 69 83 73 80"
    fill="none"
    stroke="var(--trunk)"
    stroke-width="4"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
  <!-- visage : deux yeux + bouche -->
  <g class="face" stroke="var(--line)" stroke-width="3" stroke-linecap="round" fill="none">
    <!-- yeux -->
    <circle cx="53" cy="54" r="2.5" class="eye" />
    <circle cx="67" cy="54" r="2.5" class="eye" />
    <!-- bouche -->
    <path class="mouth" d={mouthD} />
  </g>
  <!-- feuillage -->
  {#if shown > 0}
    {#each spots.slice(0, shown) as [x, y], i}
      <circle
        cx={x}
        cy={y}
        r={i % 3 === 0 ? 8 : 6.5}
        fill={i % 2 === 0 ? 'var(--leaf)' : '#3bb877'}
        opacity="0.92"
        class="leaf"
        style={`animation-delay:${i * 30}ms`}
      />
    {/each}
  {:else}
    <!-- jeune pousse : série à 0 -->
    <path d="M60 66 C60 62 60 60 60 57" fill="none" stroke="var(--leaf)" stroke-width="3" stroke-linecap="round" />
    <ellipse cx="54" cy="56" rx="6.5" ry="3.4" fill="var(--leaf)" transform="rotate(-28 54 56)" />
    <ellipse cx="66" cy="56" rx="6.5" ry="3.4" fill="#3bb877" transform="rotate(28 66 56)" />
  {/if}
</svg>

<style>
  .baobab {
    flex: none;
  }
  .leaf {
    transform-origin: center;
    animation: pop 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.4) both;
  }
  @keyframes pop {
    from { opacity: 0; transform: scale(0.3); }
    to { opacity: 0.92; transform: scale(1); }
  }
  /* Humeurs : animations subtiles, pas de nouvelle couleur */
  .mood-happy .trunk {
    animation: sway 3s ease-in-out infinite;
  }
  .mood-worried .trunk {
    animation: tremble 0.5s ease-in-out infinite;
  }
  .mood-sad .trunk {
    transform-origin: 60px 107px;
    animation: droop 3s ease-in-out infinite;
  }
  @keyframes sway {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(2deg); }
  }
  @keyframes tremble {
    0%, 100% { transform: rotate(0deg); }
    25% { transform: rotate(-2deg); }
    75% { transform: rotate(2deg); }
  }
  @keyframes droop {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-4deg); }
  }
  /* Bouche selon l'humeur (d lié dynamiquement) */
  .mouth {
    stroke-linecap: round;
    transform-origin: 60px 68px;
  }
  .mood-happy .eye { r: 2; }
  .mood-worried .eye { r: 2.5; animation: blink 2s ease-in-out infinite; }
  .mood-sad .eye { r: 1.5; }
  @keyframes blink {
    0%, 100% { r: 2.5; }
    50% { r: 0.5; }
  }
  /* Halo doux */
  .halo {
    animation: breathe 4s ease-in-out infinite;
  }
  @keyframes breathe {
    0%, 100% { r: 50; opacity: 0.06; }
    50% { r: 56; opacity: 0.10; }
  }
</style>
