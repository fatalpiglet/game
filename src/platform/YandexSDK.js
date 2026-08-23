import { SAVE_KEY } from '../config/gameConfig.js';

const LOCAL_SDK_SRC = '/sdk.js';
const REMOTE_SDK_SRC = 'https://yandex.ru/games/sdk/v2';
const SDK_LOAD_TIMEOUT_MS = 2500;

function loadExternalScript(src, timeoutMs = SDK_LOAD_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timeoutId = null;

    const finish = (callback) => {
      if (settled) {
        return;
      }
      settled = true;
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      callback();
    };

    const existing = document.querySelector(`script[data-sdk-src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', () => finish(() => resolve(true)), { once: true });
      existing.addEventListener('error', () => finish(() => reject(new Error(`Failed to load ${src}`))), { once: true });
      if (existing.dataset.loaded === 'true') {
        finish(() => resolve(true));
      }
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.sdkSrc = src;
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true';
      finish(() => resolve(true));
    }, { once: true });
    script.addEventListener('error', () => finish(() => reject(new Error(`Failed to load ${src}`))), { once: true });

    timeoutId = window.setTimeout(() => {
      finish(() => reject(new Error(`Timed out while loading ${src}`)));
    }, timeoutMs);

    document.head.appendChild(script);
  });
}

function getSdkSources() {
  const host = window.location.hostname.toLowerCase();
  const isLocalHost = host === 'localhost' || host === '127.0.0.1';
  const isYandexHost = host.includes('yandex') || host.includes('ya.ru');
  const forceRemoteSdk = window.location.search.includes('force-yandex-sdk=1');

  if (isLocalHost) {
    return [LOCAL_SDK_SRC, REMOTE_SDK_SRC];
  }

  if (isYandexHost || forceRemoteSdk) {
    return [REMOTE_SDK_SRC];
  }

  return [];
}

export class YandexSDK {
  constructor() {
    this.ysdk = null;
    this.player = null;
    this.readySent = false;
    this.pauseHandlers = new Set();
    this.resumeHandlers = new Set();
    this.storageKey = SAVE_KEY;
    this.mode = 'local';
    this.externalPaused = false;
    this.pauseBound = () => this.#emitPause();
    this.resumeBound = () => this.#emitResume();
  }

  async init() {
    await this.#prepareSdk();

    if (window.YaGames) {
      try {
        this.ysdk = await window.YaGames.init();
        this.mode = 'yandex';
        this.#bindPlatformEvents();
        await this.#preparePlayer();
      } catch (error) {
        console.warn('Yandex SDK init failed, using local fallback.', error);
        this.mode = 'local';
        this.ysdk = null;
      }
    }

    return this;
  }

  async #prepareSdk() {
    if (window.YaGames) {
      return;
    }

    const sources = getSdkSources();
    if (sources.length === 0) {
      console.info('Skipping Yandex SDK load outside supported hosts; local fallback will be used.');
      return;
    }

    for (const src of sources) {
      try {
        await loadExternalScript(src);
        if (window.YaGames) {
          return;
        }
      } catch (error) {
        console.info('SDK candidate unavailable:', src, error.message);
      }
    }
  }

  async #preparePlayer() {
    if (!this.ysdk?.getPlayer) {
      return null;
    }

    try {
      this.player = await this.ysdk.getPlayer();
    } catch (error) {
      console.info('Player not available yet, guest mode remains active.', error);
      this.player = null;
    }

    return this.player;
  }

  #bindPlatformEvents() {
    if (!this.ysdk?.on) {
      return;
    }

    this.ysdk.on('game_api_pause', this.pauseBound);
    this.ysdk.on('game_api_resume', this.resumeBound);
  }

  #emitPause() {
    this.externalPaused = true;
    this.pauseHandlers.forEach((handler) => handler());
  }

  #emitResume() {
    this.externalPaused = false;
    this.resumeHandlers.forEach((handler) => handler());
  }

  onPause(handler) {
    this.pauseHandlers.add(handler);
    return () => this.pauseHandlers.delete(handler);
  }

  onResume(handler) {
    this.resumeHandlers.add(handler);
    return () => this.resumeHandlers.delete(handler);
  }

  isAuthorized() {
    return Boolean(this.player?.isAuthorized?.());
  }

  isPlatformPaused() {
    return this.externalPaused;
  }

  getEnvironmentLabel() {
    if (this.mode === 'yandex') {
      return this.isAuthorized() ? 'Yandex Cloud' : 'Yandex Guest';
    }
    return 'Local Preview';
  }

  async markGameReady() {
    if (this.readySent) {
      return;
    }

    this.readySent = true;
    try {
      await this.ysdk?.features?.LoadingAPI?.ready?.();
    } catch (error) {
      console.warn('LoadingAPI.ready() failed', error);
    }
  }

  gameplayStart() {
    try {
      this.ysdk?.features?.GameplayAPI?.start?.();
    } catch (error) {
      console.warn('GameplayAPI.start failed', error);
    }
  }

  gameplayStop() {
    try {
      this.ysdk?.features?.GameplayAPI?.stop?.();
    } catch (error) {
      console.warn('GameplayAPI.stop failed', error);
    }
  }

  async loadData() {
    if (this.player?.getData) {
      try {
        const data = await this.player.getData(['save']);
        return data?.save ?? null;
      } catch (error) {
        console.warn('Cloud load failed, trying local storage.', error);
      }
    }

    try {
      const raw = window.localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.warn('Local load failed', error);
      return null;
    }
  }

  async saveData(data, flush = false) {
    if (this.player?.setData) {
      try {
        await this.player.setData({ save: data }, flush);
      } catch (error) {
        console.warn('Cloud save failed, storing local copy.', error);
      }
    }

    window.localStorage.setItem(this.storageKey, JSON.stringify(data));
    return true;
  }

  async authorize() {
    if (!this.ysdk?.auth?.openAuthDialog) {
      return false;
    }

    try {
      await this.ysdk.auth.openAuthDialog();
      await this.#preparePlayer();
      return this.isAuthorized();
    } catch (error) {
      console.warn('Authorization dialog failed', error);
      return false;
    }
  }

  showInterstitial(callbacks = {}) {
    if (!this.ysdk?.adv?.showFullscreenAdv) {
      callbacks.onClose?.(false);
      return;
    }
    this.ysdk.adv.showFullscreenAdv({ callbacks });
  }

  showRewarded(callbacks = {}) {
    if (!this.ysdk?.adv?.showRewardedVideo) {
      callbacks.onClose?.(false);
      return;
    }
    this.ysdk.adv.showRewardedVideo({ callbacks });
  }
}
