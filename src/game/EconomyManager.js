import { GAMEPLAY } from '../config/gameConfig.js';
import { UPGRADE_DEFINITIONS, getUpgradeCost } from '../config/upgrades.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundMoney(value) {
  return Number(value.toFixed(2));
}

export class EconomyManager {
  constructor(saveData, characterManager) {
    this.save = saveData;
    this.characterManager = characterManager;
  }

  getUpgradeLevel(id) {
    return this.save.upgrades[id] ?? 0;
  }

  getStyleMultiplier() {
    return 1 + this.getUpgradeLevel('cleanStyle') * 0.07 + this.save.character.reputation * 0.003;
  }

  getContactsLuckBonus() {
    return this.getUpgradeLevel('contacts') * 0.03;
  }

  getTapIncome() {
    const base = 1.2 + this.getUpgradeLevel('toolBag') * 1.25;
    return roundMoney(base * this.getStyleMultiplier() * this.characterManager.getWellbeingMultiplier());
  }

  getPassiveIncome() {
    const base = this.getUpgradeLevel('sideJobs') * 1.05;
    const staminaFactor = clamp(0.45 + this.save.character.energy / 120, 0.45, 1.12);
    return roundMoney(base * this.getStyleMultiplier() * staminaFactor);
  }

  getLuckyChance() {
    return clamp(0.08 + this.getContactsLuckBonus() + this.save.character.reputation * 0.0015, 0.08, 0.3);
  }

  canAfford(cost) {
    return this.save.economy.cash >= cost;
  }

  addCash(amount) {
    this.save.economy.cash = roundMoney(this.save.economy.cash + amount);
    this.save.economy.totalCash = roundMoney(this.save.economy.totalCash + Math.max(0, amount));
  }

  spendCash(amount) {
    this.save.economy.cash = roundMoney(Math.max(0, this.save.economy.cash - amount));
  }

  hustleTap() {
    if (!this.characterManager.canWork()) {
      return { success: false, reason: 'no-energy' };
    }

    const isLucky = Math.random() < this.getLuckyChance();
    const amount = roundMoney(this.getTapIncome() * (isLucky ? GAMEPLAY.luckyMultiplier : 1));

    this.addCash(amount);
    this.characterManager.adjustStats({ energy: -1.2, hygiene: -0.45, morale: -0.1 });
    this.save.economy.actionCount += 1;
    this.save.statistics.totalTaps += 1;
    this.save.statistics.biggestTap = Math.max(this.save.statistics.biggestTap, amount);

    return { success: true, amount, isLucky };
  }

  tick(deltaSeconds) {
    const gained = this.getPassiveIncome() * deltaSeconds;
    this.save.economy.passiveCarry += gained;

    if (this.save.economy.passiveCarry < 0.01) {
      return { changed: false, gained: 0 };
    }

    const rounded = roundMoney(this.save.economy.passiveCarry);
    this.save.economy.passiveCarry = 0;
    this.addCash(rounded);
    this.characterManager.adjustStats({ hygiene: -0.01 * deltaSeconds, morale: -0.006 * deltaSeconds });
    return { changed: true, gained: rounded };
  }

  performAction(actionId) {
    switch (actionId) {
      case 'wash':
        if (!this.canAfford(24)) {
          return { success: false, reason: 'not-enough-cash', needed: 24 };
        }
        this.spendCash(24);
        this.characterManager.adjustStats({ hygiene: 24, morale: 4, reputation: 2 });
        break;
      case 'rest':
        this.characterManager.adjustStats({ energy: 28, morale: 10 });
        break;
      case 'network':
        if (this.save.character.energy < 12) {
          return { success: false, reason: 'no-energy' };
        }
        this.characterManager.adjustStats({ energy: -12, morale: 2, reputation: 3 });
        this.addCash(18 + this.getUpgradeLevel('contacts') * 6);
        break;
      default:
        return { success: false, reason: 'unknown-action' };
    }

    this.save.economy.actionCount += 1;
    return { success: true, actionId };
  }

  buyUpgrade(upgradeId) {
    const definition = UPGRADE_DEFINITIONS[upgradeId];
    if (!definition) {
      return { success: false, reason: 'unknown-upgrade' };
    }

    const level = this.getUpgradeLevel(upgradeId);
    const cost = getUpgradeCost(definition, level);
    if (!this.canAfford(cost)) {
      return { success: false, reason: 'not-enough-cash', cost };
    }

    this.spendCash(cost);
    this.save.upgrades[upgradeId] += 1;
    if (upgradeId === 'cleanStyle') {
      this.characterManager.adjustStats({ hygiene: 6, reputation: 4, morale: 4 });
    }
    if (upgradeId === 'contacts') {
      this.characterManager.adjustStats({ reputation: 2 });
    }

    this.save.economy.actionCount += 1;
    return { success: true, upgradeId, nextLevel: this.save.upgrades[upgradeId], cost };
  }

  getUpgradeCards() {
    return Object.values(UPGRADE_DEFINITIONS).map((definition) => {
      const level = this.getUpgradeLevel(definition.id);
      const cost = getUpgradeCost(definition, level);
      return {
        ...definition,
        level,
        cost,
        isAffordable: this.canAfford(cost),
      };
    });
  }
}
