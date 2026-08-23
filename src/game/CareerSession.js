import Phaser from 'phaser';
import { CharacterManager } from './CharacterManager.js';
import { EconomyManager } from './EconomyManager.js';
import { EventManager } from './EventManager.js';
import { formatMoney } from './formatters.js';
import { NarrativeManager } from './NarrativeManager.js';
import { WardrobeManager } from './WardrobeManager.js';

export class CareerSession extends Phaser.Events.EventEmitter {
  constructor({ platform, saveManager, soundManager, adManager }) {
    super();
    this.platform = platform;
    this.saveManager = saveManager;
    this.soundManager = soundManager;
    this.adManager = adManager;
    this.pauseReasons = new Set();
    this.started = false;

    const saveData = this.saveManager.getData();
    this.character = new CharacterManager(saveData);
    this.economy = new EconomyManager(saveData, this.character);
    this.narrative = new NarrativeManager(saveData);
    this.wardrobe = new WardrobeManager(saveData);
    this.events = new EventManager(saveData, this.economy);
  }

  startGameplay() {
    if (this.started) {
      return;
    }

    this.started = true;
    const save = this.saveManager.getData();
    save.statistics.totalSessions += 1;
    save.statistics.lastSessionStartedAt = Date.now();
    this.soundManager.setEnabled(save.settings.soundEnabled);
    if (this.isPaused()) {
      this.soundManager.pause();
    } else {
      this.platform.gameplayStart();
    }
    this.saveManager.markDirty();
    this.emitState();
  }

  needsName() {
    return !this.saveManager.getData().onboarding.hasChosenName;
  }

  needsPrologue() {
    const onboarding = this.saveManager.getData().onboarding;
    return onboarding.hasChosenName && !onboarding.prologueSeen;
  }

  setName(name) {
    const finalName = this.character.setName(name);
    this.saveManager.markDirty();
    this.emitState();
    return finalName;
  }

  getPrologueSlides() {
    return this.narrative.getPrologueSlides();
  }

  completePrologue() {
    this.narrative.markPrologueSeen();
    this.saveManager.markDirty();
  }

  tick(deltaMs) {
    if (this.isPaused()) {
      return;
    }

    const save = this.saveManager.getData();
    save.statistics.totalPlaySeconds += deltaMs / 1000;

    const passive = this.economy.tick(deltaMs / 1000);
    if (passive.changed) {
      this.events.addProgress(0.4);
      this.#syncProgress();
      this.saveManager.markDirty();
      this.emit('passive-income', passive);
      this.emitState();
    }
  }

  async hustleTap() {
    if (this.isPaused()) {
      return { success: false, reason: 'paused' };
    }

    const result = this.economy.hustleTap();
    if (!result.success) {
      this.emit('action-failed', result);
      return result;
    }

    this.events.addProgress(3);
    this.#syncProgress();
    this.saveManager.markDirty();
    await this.soundManager.playTap(result.isLucky);
    this.emit('tap', result);
    this.emitState();
    this.#maybeOpenEvent();
    return result;
  }

  performAction(actionId) {
    if (this.isPaused()) {
      return { success: false, reason: 'paused' };
    }

    const result = this.economy.performAction(actionId);
    if (!result.success) {
      this.emit('action-failed', result);
      return result;
    }

    this.events.addProgress(actionId === 'network' ? 12 : 6);
    this.#syncProgress();
    this.saveManager.markDirty();
    this.emit('action-completed', result);
    this.emitState();
    this.#maybeOpenEvent();
    return result;
  }

  buyUpgrade(upgradeId) {
    if (this.isPaused()) {
      return { success: false, reason: 'paused' };
    }

    const result = this.economy.buyUpgrade(upgradeId);
    if (!result.success) {
      this.emit('action-failed', result);
      return result;
    }

    this.events.addProgress(4);
    this.#syncProgress();
    this.saveManager.markDirty();
    this.emit('purchase', result);
    this.emitState();
    this.#maybeOpenEvent();
    return result;
  }

  getCurrentEvent() {
    return this.events.getCurrentEvent();
  }

  chooseEventOption(optionId) {
    const currentEvent = this.events.getCurrentEvent();
    if (!currentEvent) {
      return { success: false, reason: 'no-event' };
    }

    const option = currentEvent.choices.find((entry) => entry.id === optionId);
    if (!option) {
      return { success: false, reason: 'unknown-choice' };
    }

    if (option.requirements?.cash && this.saveManager.getData().economy.cash < option.requirements.cash) {
      return { success: false, reason: 'not-enough-cash', cost: option.requirements.cash };
    }

    this.#applyEffects(option.effects);
    this.events.clearCurrentEvent({
      eventId: currentEvent.id,
      choiceId: option.id,
      at: Date.now(),
    });
    this.setPause('event', false, { syncGameplay: true });
    this.#syncProgress();
    this.saveManager.markDirty();
    this.emit('event-resolved', { event: currentEvent, option });
    this.emitState();
    return { success: true, event: currentEvent, option };
  }

  dismissEventTemporarily() {
    this.setPause('event', true, { syncGameplay: true });
    this.emitState();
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

    this.emit('pause-changed', { paused: nowPaused, reasons: [...this.pauseReasons] });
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
    const save = this.saveManager.getData();
    const chapter = this.narrative.getChapterState();
    const currentEvent = this.events.getCurrentEvent();

    return {
      paused: this.isPaused(),
      pauseReasons: [...this.pauseReasons],
      environmentLabel: this.platform.getEnvironmentLabel(),
      canAuthorize: this.platform.mode === 'yandex' && !this.platform.isAuthorized(),
      name: this.character.getName(),
      cash: save.economy.cash,
      totalCash: save.economy.totalCash,
      day: save.economy.day,
      actionCount: save.economy.actionCount,
      stats: this.character.getStats(),
      tapIncome: this.economy.getTapIncome(),
      passiveIncome: this.economy.getPassiveIncome(),
      luckyChance: this.economy.getLuckyChance(),
      chapter,
      stage: chapter.stage,
      nextStage: chapter.nextStage,
      stageProgress: chapter.progress,
      chapterTitle: chapter.title,
      chapterBody: chapter.body,
      chapterObjective: chapter.objective,
      upgrades: this.economy.getUpgradeCards(),
      wardrobe: this.wardrobe.getWardrobeState(),
      currentEvent,
      settings: save.settings,
      eventMeter: save.story.eventMeter,
      eventGoalText: `${Math.max(0, 100 - Math.floor(save.story.eventMeter))}% до следующего события`,
    };
  }

  #syncProgress() {
    this.character.syncStage();
    this.wardrobe.syncUnlocks(this.saveManager.getData().economy.totalCash);
    const actions = this.saveManager.getData().economy.actionCount;
    this.saveManager.getData().economy.day = Math.max(1, Math.floor(actions / 14) + 1);
  }

  #maybeOpenEvent() {
    const event = this.events.maybeCreateEvent();
    if (!event) {
      return;
    }

    this.setPause('event', true, { syncGameplay: true });
    this.emit('event-opened', event);
    this.emitState();
  }

  #applyEffects(effects = {}) {
    if (typeof effects.cash === 'number') {
      if (effects.cash >= 0) {
        this.economy.addCash(effects.cash);
      } else {
        this.economy.spendCash(Math.abs(effects.cash));
      }
    }

    this.character.adjustStats({
      energy: effects.energy ?? 0,
      hygiene: effects.hygiene ?? 0,
      morale: effects.morale ?? 0,
      reputation: effects.reputation ?? 0,
    });

    Object.entries(effects.upgradeLevels ?? {}).forEach(([upgradeId, value]) => {
      this.saveManager.getData().upgrades[upgradeId] += value;
    });
  }

  formatMissingCash(cost) {
    return formatMoney(Math.max(0, cost - this.saveManager.getData().economy.cash));
  }
}
