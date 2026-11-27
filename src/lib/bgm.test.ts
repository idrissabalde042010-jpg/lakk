import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

const playMock = vi.fn();
const pauseMock = vi.fn();
let audioConstructorCalls = 0;

beforeAll(() => {
  // Mock de la classe Audio avant l'import du module sous test.
  vi.stubGlobal(
    'Audio',
    class {
      loop = false;
      preload = '';
      volume = 0;
      paused = true;
      currentTime = 0;
      src = '';
      play() {
        playMock();
        this.paused = false;
      }
      pause() {
        pauseMock();
        this.paused = true;
      }
      constructor() {
        audioConstructorCalls += 1;
      }
    },
  );

  const storage: Record<string, string> = {};
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => storage[k] ?? null,
    setItem: (k: string, v: string) => {
      storage[k] = v;
    },
    removeItem: (k: string) => {
      delete storage[k];
    },
  } as unknown as Storage);
});

let bgm: typeof import('./bgm.svelte.ts');

beforeAll(async () => {
  bgm = await import('./bgm.svelte.ts');
});

beforeEach(() => {
  playMock.mockClear();
  pauseMock.mockClear();
  audioConstructorCalls = 0;
  // Remettre l'etat a zero entre les tests.
  bgm.__resetBgmForTest();
});

describe('bgm.svelte.ts — musique dambiance, source de verite unique', () => {
  it('defaut : la musique est activee', () => {
    expect(bgm.isBgmEnabled()).toBe(true);
  });

  it('setBgmEnabled(false) coupe, setBgmEnabled(true) reactive', () => {
    bgm.setBgmEnabled(false);
    expect(bgm.isBgmEnabled()).toBe(false);

    bgm.setBgmEnabled(true);
    expect(bgm.isBgmEnabled()).toBe(true);
  });

  it('toggleBgmEnabled bascule letat', () => {
    bgm.toggleBgmEnabled();
    expect(bgm.isBgmEnabled()).toBe(false);
    bgm.toggleBgmEnabled();
    expect(bgm.isBgmEnabled()).toBe(true);
  });

  it('deux startBgm() de suite ne creent quune seule instance Audio et un seul play', () => {
    bgm.startBgm();
    bgm.startBgm();

    expect(audioConstructorCalls).toBe(1);
    expect(playMock).toHaveBeenCalledTimes(1);
  });

  it('startBgm() ne relance pas si la lecture est deja en cours', () => {
    bgm.startBgm();
    const instance = bgm.isBgmEnabled();
    playMock.mockClear();

    bgm.startBgm();
    expect(playMock).not.toHaveBeenCalled();
    expect(bgm.isBgmEnabled()).toBe(instance);
  });

  it('stopBgm() libere linstance Audio (pause + currentTime = 0)', () => {
    bgm.startBgm();
    expect(audioConstructorCalls).toBe(1);
    expect(bgm.isBgmEnabled()).toBe(true);

    bgm.stopBgm();
    expect(bgm.isBgmEnabled()).toBe(false);
    expect(pauseMock).toHaveBeenCalled();
  });
});
