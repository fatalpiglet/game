import { GAMEPLAY } from '../config/gameConfig.js';
import { getNextStage, getStageByTotalEnergy } from '../config/levels.js';
import { UPGRADE_DEFINITIONS, getUpgradeCost } from '../config/upgrades.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export class ClickerEngine {
  constructor(saveData) {
    this.save = saveData;
    this.autoAccumulator = 0;
  }

  get clickPower() {
    return 1 + this.save.upgrades.tapPower;
  }

  get autoPerSecond() {
    return this.save.upgrades.autoForge * UPGRADE_DEFINITIONS.autoForge.valueScale;
  }

  get critChance() {
    return clamp(this.save.upgrades.critSpark * UPGRADE_DEFINITIONS.critSpark.valueScale, 0, 0.45);
  }

  get level() {
    return Math.max(1, Math.floor(this.save.progress.totalEnergy / 140) + 1);
  }

  update(deltaSeconds) {
    const gained = this.autoPerSecond * deltaSeconds;
    this.autoAccumulator += gained;

    if (this.autoAccumulator < 0.01) {
      return { changed: false, gained: 0 };
    }

    const rounded = Number(this.autoAccumulator.toFixed(2));
    this.autoAccumulator = 0;
    this.#addEnergy(rounded);
    return { changed: true, gained: rounded };
  }

  tap() {
    const isCritical = Math.random() < this.critChance;
    const amount = this.clickPower * (isCritical ? GAMEPLAY.critMultiplier : 1);

    this.save.statistics.totalTaps += 1;
    this.#addEnergy(amount);
    this.#checkAchievements();

    return { amount, isCritical };
  }

  canAfford(cost) {
    return this.save.progress.energy >= cost;
  }

  purchase(upgradeId) {
    const definition = UPGRADE_DEFINITIONS[upgradeId];
    if (!definition) {
      return { success: false, reason: 'unknown-upgrade' };
    }

    const currentLevel = this.save.upgrades[upgradeId];
    const cost = getUpgradeCost(definition, currentLevel);

    if (!this.canAfford(cost)) {
      return { success: false, reason: 'not-enough-energy', cost };
    }

    this.save.progress.energy = Number((this.save.progress.energy - cost).toFixed(2));
    this.save.upgrades[upgradeId] += 1;
    this.save.achievements.firstUpgrade = true;
    this.#checkAchievements();

    return {
      success: true,
      cost,
      upgradeId,
      nextLevel: this.save.upgrades[upgradeId],
    };
  }

  getPresentationState() {
    const totalEnergy = this.save.progress.totalEnergy;
    const stage = getStageByTotalEnergy(totalEnergy);
    const nextStage = getNextStage(totalEnergy);

    this.save.progress.stageId = stage.id;
    this.save.progress.level = this.level;

    const upgradeCards = Object.values(UPGRADE_DEFINITIONS).map((definition) => {
      const level = this.save.upgrades[definition.id];
      const previewValue = definition.valueScale;
      return {
        ...definition,
        level,
        cost: getUpgradeCost(definition, level),
        isAffordable: this.canAfford(getUpgradeCost(definition, level)),
        nextValueText: definition.formatValue(previewValue),
      };
    });

    return {
      energy: this.save.progress.energy,
      totalEnergy,
      stage,
      nextStage,
      level: this.level,
      clickPower: this.clickPower,
      autoPerSecond: this.autoPerSecond,
      critChance: this.critChance,
      upgrades: upgradeCards,
      achievements: this.save.achievements,
      statistics: this.save.statistics,
      settings: this.save.settings,
    };
  }

  #addEnergy(amount) {
    this.save.progress.energy = Number((this.save.progress.energy + amount).toFixed(2));
    this.save.progress.totalEnergy = Number((this.save.progress.totalEnergy + amount).toFixed(2));
    this.#checkAchievements();
  }

  #checkAchievements() {
    if (this.save.statistics.totalTaps > 0) {
      this.save.achievements.firstTap = true;
    }

    if (this.save.progress.totalEnergy >= 180) {
      this.save.achievements.reactorReached = true;
      if (!this.save.unlocks.stages.includes('reactor')) {
        this.save.unlocks.stages.push('reactor');
      }
    }

    if (this.save.progress.totalEnergy >= 1000) {
      this.save.achievements.energyCollector = true;
    }
  }
}
