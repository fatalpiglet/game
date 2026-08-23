import Phaser from 'phaser';
import './styles.css';
import { AdManager } from './ads/AdManager.js';
import { SoundManager } from './audio/SoundManager.js';
import { BASE_HEIGHT, BASE_WIDTH, GAME_TITLE } from './config/gameConfig.js';
import { EventBus } from './core/EventBus.js';
import { CareerSession } from './game/CareerSession.js';
import { YandexSDK } from './platform/YandexSDK.js';
import { SaveManager } from './save/SaveManager.js';
import { BootScene } from './scenes/BootScene.js';
import { HubScene } from './scenes/HubScene.js';
import { NameScene } from './scenes/NameScene.js';
import { PrologueScene } from './scenes/PrologueScene.js';

const loadingOverlay = document.getElementById('loading-overlay');
document.title = GAME_TITLE;

async function boot() {
  const platform = new YandexSDK();
  await platform.init();

  const saveManager = new SaveManager(platform);
  await saveManager.load();

  const soundManager = new SoundManager();
  const adManager = new AdManager(platform, saveManager);
  const services = {
    platform,
    saveManager,
    soundManager,
    adManager,
  };
  services.session = new CareerSession(services);

  EventBus.once('app-ready', async () => {
    loadingOverlay?.classList.add('hidden');
    await platform.markGameReady();
  });

  window.addEventListener('beforeunload', () => {
    saveManager.save({ flush: true }).catch(() => undefined);
  });
  window.addEventListener('pagehide', () => {
    saveManager.save({ flush: true }).catch(() => undefined);
  });

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'app',
    width: BASE_WIDTH,
    height: BASE_HEIGHT,
    backgroundColor: '#090d1f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [new BootScene(services), new NameScene(services), new PrologueScene(services), new HubScene(services)],
    render: {
      antialias: true,
      pixelArt: false,
    },
    input: {
      activePointers: 3,
      smoothFactor: 0.08,
    },
  });
}

boot().catch((error) => {
  console.error('Game boot failed', error);
  if (loadingOverlay) {
    loadingOverlay.innerHTML = `
      <div class="loading-card">
        <span class="loading-badge">Boot Error</span>
        <h1>Не удалось запустить карьеру</h1>
        <p>${error.message}</p>
      </div>
    `;
  }
});
