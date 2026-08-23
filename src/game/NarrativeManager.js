import { PROLOGUE_SLIDES } from '../config/storyChapters.js';
import { getNextStage, getStageByCash } from '../config/characterStages.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export class NarrativeManager {
  constructor(saveData) {
    this.save = saveData;
  }

  getPrologueSlides() {
    return PROLOGUE_SLIDES;
  }

  markPrologueSeen() {
    this.save.onboarding.prologueSeen = true;
  }

  getChapterState() {
    const stage = getStageByCash(this.save.economy.totalCash);
    const nextStage = getNextStage(this.save.economy.totalCash);
    const previousThreshold = stage.threshold;
    const nextThreshold = nextStage?.threshold ?? stage.threshold;
    const stageRange = Math.max(1, nextThreshold - previousThreshold);
    const progress = nextStage ? clamp((this.save.economy.totalCash - previousThreshold) / stageRange, 0, 1) : 1;

    return {
      stage,
      nextStage,
      progress,
      title: stage.chapterTitle,
      body: stage.chapterBody,
      objective: nextStage
        ? `Следующий большой шаг: ${nextStage.name} за ${nextStage.threshold} ₽.`
        : 'Следующий этап разработки — гардероб, бизнесы и крупные сюжетные ветки.',
    };
  }
}
