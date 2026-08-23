import { SAVE_VERSION } from '../config/gameConfig.js';

export function createDefaultSave() {
  const now = Date.now();

  return {
    version: SAVE_VERSION,
    meta: {
      createdAt: now,
      updatedAt: now,
    },
    onboarding: {
      hasChosenName: false,
      prologueSeen: false,
    },
    character: {
      name: '',
      energy: 72,
      hygiene: 38,
      morale: 46,
      reputation: 2,
      stageId: 'street',
      path: 'balanced',
    },
    economy: {
      cash: 0,
      totalCash: 0,
      day: 1,
      actionCount: 0,
      passiveCarry: 0,
    },
    upgrades: {
      toolBag: 0,
      sideJobs: 0,
      cleanStyle: 0,
      contacts: 0,
    },
    wardrobe: {
      head: 'old-cap',
      top: null,
      bottom: null,
      accessory: null,
      unlocked: ['old-cap'],
    },
    story: {
      currentEventId: null,
      currentChapterId: 'street',
      eventMeter: 0,
      lastEventAtDay: 0,
      history: [],
      flags: {},
    },
    settings: {
      soundEnabled: true,
      vibrationEnabled: false,
    },
    statistics: {
      totalTaps: 0,
      totalSessions: 0,
      totalPlaySeconds: 0,
      rewardedViews: 0,
      interstitialViews: 0,
      biggestTap: 0,
      lastSessionStartedAt: 0,
    },
  };
}
