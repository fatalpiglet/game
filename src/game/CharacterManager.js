import { getStageByCash } from '../config/characterStages.js';

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export class CharacterManager {
  constructor(saveData) {
    this.save = saveData;
  }

  setName(name) {
    const normalized = name.trim().slice(0, 18);
    this.save.character.name = normalized || 'Алекс';
    this.save.onboarding.hasChosenName = true;
    return this.save.character.name;
  }

  getName() {
    return this.save.character.name || 'Алекс';
  }

  adjustStats(delta = {}) {
    this.save.character.energy = clamp(this.save.character.energy + (delta.energy ?? 0));
    this.save.character.hygiene = clamp(this.save.character.hygiene + (delta.hygiene ?? 0));
    this.save.character.morale = clamp(this.save.character.morale + (delta.morale ?? 0));
    this.save.character.reputation = clamp(this.save.character.reputation + (delta.reputation ?? 0));
  }

  getWellbeingMultiplier() {
    const { energy, hygiene, morale } = this.save.character;
    return 0.8 + energy / 250 + hygiene / 280 + morale / 260;
  }

  getStage() {
    return getStageByCash(this.save.economy.totalCash);
  }

  syncStage() {
    this.save.character.stageId = this.getStage().id;
    this.save.story.currentChapterId = this.save.character.stageId;
  }

  canWork() {
    return this.save.character.energy > 0;
  }

  getStats() {
    return {
      energy: this.save.character.energy,
      hygiene: this.save.character.hygiene,
      morale: this.save.character.morale,
      reputation: this.save.character.reputation,
    };
  }
}
