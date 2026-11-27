<script lang="ts">
  import { app } from '../lib/store.svelte';
  import { pickRecommended, type HubPick } from '../lib/playHub';
  import { weakCards, dayKey } from '../lib/engine';
  import { dailyMission, loadMissionLog } from '../lib/missions';
  import { _ } from 'svelte-i18n';
  import Games from './Games.svelte';

  const cards = $derived(Object.values(app.data.cards));
  const weak = $derived(weakCards(cards));
  const today = $derived(dayKey());
  const missionLog = $derived(loadMissionLog());
  const missionDone = $derived(!!missionLog[today]);
  const mission = $derived(dailyMission(today));
  const hasCompletedLessons = $derived(
    app.lessons.some((r) => app.isCompleted(r.u, r.l)),
  );
  const recommended: HubPick = $derived(
    pickRecommended({ weak, hasCompletedLessons, missionDone }),
  );

  const pickLabel = $derived({
    mission: {
      title: $_('playhub.mission'),
      desc: mission?.hint ?? $_('playhub.mission_desc'),
      badge: $_('playhub.badge_mission'),
      emoji: '🌤️',
      actionLabel: $_('playhub.go_mission'),
    },
    express: {
      title: $_('playhub.express'),
      desc: $_('playhub.express_desc'),
      badge: $_('playhub.badge_express'),
      emoji: '⚡',
      actionLabel: $_('playhub.go_express'),
    },
    randomLesson: {
      title: $_('playhub.random'),
      desc: $_('playhub.random_desc'),
      badge: $_('playhub.badge_random'),
      emoji: '🎲',
      actionLabel: $_('playhub.go_random'),
    },
    games: {
      title: $_('playhub.minigames'),
      desc: $_('playhub.minigames_desc'),
      badge: $_('playhub.badge_minigames'),
      emoji: '🎮',
      actionLabel: $_('playhub.go_games'),
    },
  }[recommended]);

  let showMinigames = $state(false);

  function goExpress(): void {
    app.startExpress();
  }

  function goRandomLesson(): void {
    const completed = app.lessons.filter((r) => app.isCompleted(r.u, r.l));
    if (completed.length === 0) return;
    const target = completed[Math.floor(Math.random() * completed.length)];
    app.startLesson(target.u, target.l);
  }

  function goMission(): void {
    app.setScreen('home');
  }

  function goMinigames(): void {
    showMinigames = true;
  }

  function goStory(): void {
    app.setScreen('story');
  }

  function goMusic(): void {
    app.setScreen('music');
  }

  function goMultiplayer(): void {
    app.setScreen('multiplayer');
  }

  function backToHub(): void {
    showMinigames = false;
  }

  function pickAction(): void {
    switch (recommended) {
      case 'express':
        goExpress();
        break;
      case 'randomLesson':
        goRandomLesson();
        break;
      case 'mission':
        goMission();
        break;
      case 'games':
        goMinigames();
        break;
    }
  }

  const hubCards = $derived([
    {
      id: 'express',
      title: $_('playhub.express'),
      desc: $_('playhub.express_desc'),
      badge: $_('playhub.badge_express'),
      emoji: '⚡',
      onClick: goExpress,
    },
    {
      id: 'random',
      title: $_('playhub.random'),
      desc: $_('playhub.random_desc'),
      badge: $_('playhub.badge_random'),
      emoji: '🎲',
      onClick: goRandomLesson,
    },
    {
      id: 'minigames',
      title: $_('playhub.minigames'),
      desc: $_('playhub.minigames_desc'),
      badge: $_('playhub.badge_minigames'),
      emoji: '🎮',
      onClick: goMinigames,
    },
    {
      id: 'story',
      title: $_('playhub.story'),
      desc: $_('playhub.story_desc'),
      badge: $_('playhub.badge_story'),
      emoji: '📖',
      onClick: goStory,
    },
    {
      id: 'music',
      title: $_('playhub.music'),
      desc: $_('playhub.music_desc'),
      badge: $_('playhub.badge_music'),
      emoji: '🎵',
      onClick: goMusic,
    },
    {
      id: 'multiplayer',
      title: $_('playhub.multiplayer'),
      desc: $_('playhub.multiplayer_desc'),
      badge: $_('playhub.badge_multiplayer'),
      emoji: '👥',
      onClick: goMultiplayer,
    },
  ]);
</script>

<div class="playhub">
  <header class="hub-head">
    <div>
      <p class="eyebrow">{$_('nav.games')}</p>
      <h1>{$_('playhub.title')}</h1>
      <p class="accroche">{$_('playhub.accroche')}</p>
    </div>
  </header>

  <!-- Carte recommandée (grande, en haut) -->
  <section class="card recommended">
    <div class="rec-head">
      <span class="badge rec-badge">{pickLabel.badge}</span>
      <span class="emoji" aria-hidden="true">{pickLabel.emoji}</span>
    </div>
    <h2>{$_('playhub.recommended')}</h2>
    <h3>{pickLabel.title}</h3>
    <p class="small muted">{pickLabel.desc}</p>
    <button class="btn orange block" onclick={pickAction}>
      {pickLabel.actionLabel}
    </button>
  </section>

  <!-- Grille d'activités -->
  <section class="grid">
    {#each hubCards as c}
      <button
        class="hub-card"
        onclick={c.onClick}
        aria-label={c.title}
      >
        <span class="card-emoji" aria-hidden="true">{c.emoji}</span>
        <div class="card-body">
          <h3>{c.title}</h3>
          <p class="small muted">{c.desc}</p>
        </div>
        <span class="card-badge">{c.badge}</span>
      </button>
    {/each}
  </section>

  <!-- Mini-jeux embarqué depuis le hub -->
  {#if showMinigames}
    <div class="minigames-wrap">
      <button class="btn ghost block" onclick={backToHub}>
        {$_('playhub.return')}
      </button>
      <Games />
    </div>
  {/if}
</div>

<style>
  .playhub {
    padding: 0 16px 18px;
  }
  .hub-head {
    margin-bottom: 16px;
  }
  .hub-head .eyebrow {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin: 0 0 6px;
  }
  .hub-head h1 {
    font-size: 24px;
    margin: 0 0 6px;
    color: var(--ink);
  }
  .accroche {
    font-size: 15px;
    color: var(--ink-soft);
    margin: 0;
  }
  .recommended {
    margin-bottom: 16px;
    padding: 20px;
    border-radius: 20px;
    border: 2px solid var(--line);
    background: var(--card);
  }
  .rec-head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }
  .rec-badge {
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--orange-soft);
    color: var(--orange-deep);
    font-size: 11px;
    font-weight: 700;
  }
  .emoji {
    font-size: 34px;
    line-height: 1;
    flex: none;
  }
  .recommended h2 {
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--muted);
    margin: 0 0 6px;
  }
  .recommended h3 {
    font-size: 20px;
    margin: 0 0 6px;
    color: var(--ink);
  }
  .recommended .small {
    margin: 0 0 14px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  @media (max-width: 340px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
  .hub-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px 14px;
    border-radius: 16px;
    border: 2px solid var(--line);
    background: var(--card);
    min-height: 110px;
    cursor: pointer;
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.08s;
    text-align: left;
  }
  .hub-card:hover {
    border-color: var(--orange);
    box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--orange) 25%, transparent);
  }
  .hub-card:focus-visible {
    outline: 2px solid var(--orange);
    outline-offset: 2px;
  }
  .hub-card:active {
    transform: scale(0.98);
  }
  .card-emoji {
    font-size: 30px;
    line-height: 1;
    flex: none;
  }
  .hub-card h3 {
    margin: 0;
    font-size: 16px;
    color: var(--ink);
  }
  .hub-card .small {
    margin: 0;
    font-size: 13px;
    line-height: 1.4;
    color: var(--ink-soft);
  }
  .card-badge {
    margin-top: auto;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--teal-soft);
    color: var(--teal-deep);
    font-size: 10px;
    font-weight: 700;
    align-self: start;
    width: fit-content;
  }
  .minigames-wrap {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
</style>
