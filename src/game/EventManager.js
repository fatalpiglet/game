import { GAMEPLAY } from '../config/gameConfig.js';
import { EVENT_DEFINITIONS } from '../config/events.js';

export class EventManager {
  constructor(saveData, economyManager) {
    this.save = saveData;
    this.economyManager = economyManager;
  }

  addProgress(amount) {
    this.save.story.eventMeter += amount;
  }

  maybeCreateEvent() {
    if (this.save.story.currentEventId) {
      return null;
    }

    const threshold = this.economyManager.getUpgradeLevel('contacts') > 0
      ? GAMEPLAY.autoEventThreshold - 12
      : GAMEPLAY.autoEventThreshold;

    if (this.save.story.eventMeter < threshold) {
      return null;
    }

    const available = EVENT_DEFINITIONS.filter((event) => this.save.economy.totalCash >= event.minCash);
    if (available.length === 0) {
      return null;
    }

    const weighted = [];
    available.forEach((event) => {
      for (let index = 0; index < event.weight; index += 1) {
        weighted.push(event);
      }
    });

    const picked = weighted[Math.floor(Math.random() * weighted.length)];
    this.save.story.currentEventId = picked.id;
    this.save.story.eventMeter = 0;
    return picked;
  }

  getCurrentEvent() {
    if (!this.save.story.currentEventId) {
      return null;
    }

    return EVENT_DEFINITIONS.find((event) => event.id === this.save.story.currentEventId) ?? null;
  }

  clearCurrentEvent(record = null) {
    if (record) {
      this.save.story.history.unshift(record);
      this.save.story.history = this.save.story.history.slice(0, 20);
    }
    this.save.story.currentEventId = null;
  }
}
