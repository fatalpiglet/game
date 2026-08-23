import Phaser from 'phaser';
import { ClickerEngine } from './ClickerEngine.js';

export class GameSession extends Phaser.Events.EventEmitter {
  constructor({ platform, saveManager, soundManager, adManager }) {
    super();
    this.platform = platform;
    this.saveManager = saveManager;
    this.soundManager = soundManager;
    this.adManager = adManager;
    this.engine = new ClickerEngine(saveManager.getData());
    this.pauseReasons = new Set();
  }

  start() {
    const save = this.saveManager.getData();
    save.statistics.totalSessions += 1;
    save.statistics.lastSessionStartedAt = Date.now();
    this.soundManager.setEnabled(save.settings.soundEnabled);
    if (this.isPaused()) {
      this.soundManager.pause();
    }
    this.saveManager.markDirty();
    this.emitState();
  }

  tick(deltaMs) {
    if (this.isPaused()) {
      return;
    }

    const save = this.saveManager.getData();
    save.statistics.totalPlaySeconds += deltaMs / 1000;
    const result = this.engine.update(deltaMs / 1000);

    if (result.changed) {
      this.saveManager.markDirty();
      this.emit('auto-gain', result);
      this.emitState();
    }
  }

  async tap() {
    if (this.isPaused()) {
      return null;
    }

    const result = this.engine.tap();
    this.saveManager.markDirty();
    await this.soundManager.playTap(result.isCritical);
    this.emit('tap', result);
    this.emitState();
    return result;
  }

  purchase(upgradeId) {
    if (this.isPaused()) {
      return { success: false, reason: 'paused' };
    }

    const result = this.engine.purchase(upgradeId);
    if (result.success) {
      this.saveManager.markDirty();
      this.emit('purchase', result);
      this.emitState();
    }

    return result;
  }

  isPaused() {
    return this.pauseReasons.size > 0;
  }

  setPause(reason, paused, { syncGameplay = true } = {}) {
    const wasPaused = this.isPaused();

    if (paused) {
      this.pauseReasons.add(reason);
    } else {
      this.pauseReasons.delete(reason);
    }

    const nowPaused = this.isPaused();
    if (wasPaused === nowPaused) {
      return;
    }

    if (nowPaused) {
      this.soundManager.pause();
      if (syncGameplay) {
        this.platform.gameplayStop();
      }
    } else {
      this.soundManager.resume();
      if (syncGameplay) {
        this.platform.gameplayStart();
      }
    }

    this.emit('pause-changed', {
      paused: nowPaused,
      reasons: [...this.pauseReasons],
    });
    this.emitState();
  }

  async toggleSound() {
    const save = this.saveManager.getData();
    save.settings.soundEnabled = !save.settings.soundEnabled;
    this.soundManager.setEnabled(save.settings.soundEnabled);
    this.saveManager.markDirty();
    this.emitState();
  }

  async authorize() {
    const success = await this.platform.authorize();
    this.emitState();
    return success;
  }

  emitState() {
    this.emit('state-changed', this.getState());
  }

  getState() {
    return {
      ...this.engine.getPresentationState(),
      paused: this.isPaused(),
      pauseReasons: [...this.pauseReasons],
      environmentLabel: this.platform.getEnvironmentLabel(),
      canAuthorize: this.platform.mode === 'yandex' && !this.platform.isAuthorized(),
    };
  }
}
