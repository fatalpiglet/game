import Phaser from 'phaser';
import { formatMoney, formatPercent, formatPerSecond } from '../game/formatters.js';
import { UiTheme } from './UiTheme.js';
import { Button } from './Button.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function drawCard(graphics, width, height, fill = UiTheme.colors.card) {
  graphics.clear();
  graphics.fillStyle(fill, 0.94);
  graphics.fillRoundedRect(0, 0, width, height, UiTheme.radius);
  graphics.lineStyle(2, 0xffffff, 0.06);
  graphics.strokeRoundedRect(0, 0, width, height, UiTheme.radius);
}

function drawBar(graphics, width, fill) {
  graphics.clear();
  graphics.fillStyle(0xffffff, 0.08);
  graphics.fillRoundedRect(0, 0, width, 12, 8);
  graphics.fillStyle(fill, 1);
  graphics.fillRoundedRect(0, 0, width, 12, 8);
}

export class HubHud {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks;

    this.topBar = scene.add.graphics().setDepth(20);
    this.storyCard = scene.add.graphics().setDepth(20);
    this.portraitCard = scene.add.graphics().setDepth(20);
    this.actionsCard = scene.add.graphics().setDepth(20);
    this.upgradesCard = scene.add.graphics().setDepth(20);
    this.progressBarBg = scene.add.graphics().setDepth(21);
    this.progressBarFill = scene.add.graphics().setDepth(21);

    this.nameText = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '30px', fontStyle: '700', color: UiTheme.colors.text }).setDepth(22);
    this.roleText = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: '#7dd3fc' }).setDepth(22);
    this.cashText = scene.add.text(0, 0, '0 ₽', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '40px', fontStyle: '700', color: UiTheme.colors.text }).setOrigin(0.5, 0).setDepth(22);
    this.incomeText = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: '#86efac' }).setOrigin(0.5, 0).setDepth(22);
    this.dayText = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: UiTheme.colors.muted }).setOrigin(1, 0).setDepth(22);

    this.storyTitle = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: UiTheme.colors.muted }).setDepth(22);
    this.chapterTitle = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '30px', fontStyle: '700', color: UiTheme.colors.text, wordWrap: { width: 340 } }).setDepth(22);
    this.chapterBody = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: UiTheme.colors.muted, wordWrap: { width: 340 }, lineSpacing: 6 }).setDepth(22);
    this.objectiveText = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '17px', color: '#fcd34d', wordWrap: { width: 340 } }).setDepth(22);

    this.portraitTitle = scene.add.text(0, 0, 'Портрет героя', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: UiTheme.colors.muted }).setDepth(22);
    this.portraitCaption = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '18px', color: UiTheme.colors.text, align: 'center', wordWrap: { width: 320 } }).setOrigin(0.5, 0).setDepth(22);
    this.eventMeterText = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '15px', color: '#c4b5fd' }).setDepth(22);

    this.actionsTitle = scene.add.text(0, 0, 'Что делать сейчас', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '28px', fontStyle: '700', color: UiTheme.colors.text }).setDepth(22);
    this.actionsHint = scene.add.text(0, 0, 'Активная игра: жми главную кнопку и принимай решения между забегами.', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '17px', color: UiTheme.colors.muted, wordWrap: { width: 420 } }).setDepth(22);
    this.statsSummary = scene.add.text(0, 0, '', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '16px', color: '#c4b5fd', wordWrap: { width: 420 } }).setDepth(22);

    this.upgradesTitle = scene.add.text(0, 0, 'Рост и улучшения', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '28px', fontStyle: '700', color: UiTheme.colors.text }).setDepth(22);
    this.upgradesHint = scene.add.text(0, 0, 'Покупки влияют на деньги, удачу и уважение окружающих.', { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '17px', color: UiTheme.colors.muted, wordWrap: { width: 420 } }).setDepth(22);

    this.menuButton = new Button(scene, 0, 0, { width: 150, height: 64, label: 'Меню', accent: UiTheme.colors.violet, onClick: callbacks.onMenu }).setDepth(30);
    this.workButton = new Button(scene, 0, 0, { width: 420, height: 88, label: 'Работать сейчас', accent: UiTheme.colors.amber, onClick: callbacks.onWork }).setDepth(30);
    this.actionButtons = {
      wash: new Button(scene, 0, 0, { width: 202, height: 72, label: 'Привести себя\nв порядок', accent: UiTheme.colors.cyan, onClick: () => callbacks.onAction('wash') }).setDepth(30),
      rest: new Button(scene, 0, 0, { width: 202, height: 72, label: 'Передохнуть\nи собраться', accent: UiTheme.colors.green, onClick: () => callbacks.onAction('rest') }).setDepth(30),
      network: new Button(scene, 0, 0, { width: 420, height: 72, label: 'Искать связи и новые возможности', accent: UiTheme.colors.violet, onClick: () => callbacks.onAction('network') }).setDepth(30),
    };

    this.upgradeButtons = {
      toolBag: new Button(scene, 0, 0, { width: 420, height: 74, label: 'Сумка с инструментами', accent: UiTheme.colors.cyan, onClick: () => callbacks.onUpgrade('toolBag') }).setDepth(30),
      sideJobs: new Button(scene, 0, 0, { width: 420, height: 74, label: 'Постоянные подработки', accent: UiTheme.colors.green, onClick: () => callbacks.onUpgrade('sideJobs') }).setDepth(30),
      cleanStyle: new Button(scene, 0, 0, { width: 420, height: 74, label: 'Опрятный образ', accent: UiTheme.colors.pink, onClick: () => callbacks.onUpgrade('cleanStyle') }).setDepth(30),
      contacts: new Button(scene, 0, 0, { width: 420, height: 74, label: 'Полезные контакты', accent: UiTheme.colors.violet, onClick: () => callbacks.onUpgrade('contacts') }).setDepth(30),
    };
  }

  updateState(state) {
    this.nameText.setText(state.name);
    this.roleText.setText(`${state.stage.role} · ${state.stage.name}`);
    this.cashText.setText(formatMoney(state.cash));
    this.incomeText.setText(`${formatPerSecond(state.passiveIncome)} · тап ${formatMoney(state.tapIncome)} · удача ${formatPercent(state.luckyChance)}`);
    this.dayText.setText(`День ${state.day} · ${state.environmentLabel}`);

    this.storyTitle.setText('Глава пути');
    this.chapterTitle.setText(state.chapterTitle);
    this.chapterBody.setText(state.chapterBody);
    this.objectiveText.setText(state.chapterObjective);
    this.portraitCaption.setText(`${state.stage.name}\n${state.stage.role}`);
    this.eventMeterText.setText(state.eventGoalText);

    this.statsSummary.setText(
      `Энергия ${Math.round(state.stats.energy)} · Гигиена ${Math.round(state.stats.hygiene)} · Настрой ${Math.round(state.stats.morale)} · Репутация ${Math.round(state.stats.reputation)}`,
    );

    const accent = Phaser.Display.Color.HexStringToColor(state.stage.colors[2]).color;
    this.progressBarBg.clear();
    this.progressBarBg.fillStyle(0xffffff, 0.08);
    this.progressBarBg.fillRoundedRect(this.storyProgressX ?? 0, this.storyProgressY ?? 0, this.storyProgressWidth ?? 300, 12, 8);
    this.progressBarFill.clear();
    this.progressBarFill.fillStyle(accent, 1);
    this.progressBarFill.fillRoundedRect(this.storyProgressX ?? 0, this.storyProgressY ?? 0, (this.storyProgressWidth ?? 300) * state.stageProgress, 12, 8);

    state.upgrades.forEach((upgrade) => {
      const button = this.upgradeButtons[upgrade.id];
      if (!button) return;
      button.setLabel(`${upgrade.title} · ур. ${upgrade.level}\n${upgrade.valueText} · ${formatMoney(upgrade.cost)}`);
      button.setEnabled(upgrade.isAffordable && !state.paused);
    });

    this.workButton.setEnabled(!state.paused && state.stats.energy > 0);
    Object.values(this.actionButtons).forEach((button) => button.setEnabled(!state.paused));
  }

  layout(width, height, portrait) {
    const padding = Math.max(16, Math.min(width, height) * 0.022);
    const stacked = portrait;

    const topHeight = stacked ? 120 : 108;
    const leftWidth = stacked ? width - padding * 2 : clamp(width * 0.34, 320, 390);
    const rightWidth = stacked ? width - padding * 2 : clamp(width * 0.42, 430, 500);
    const gap = 18;

    const topRect = { x: padding, y: padding, width: width - padding * 2, height: topHeight };
    const leftX = padding;
    const rightX = stacked ? padding : width - padding - rightWidth;
    const belowTopY = topRect.y + topRect.height + gap;

    const storyRect = { x: leftX, y: belowTopY, width: leftWidth, height: 248 };
    const portraitRect = {
      x: leftX,
      y: storyRect.y + storyRect.height + gap,
      width: leftWidth,
      height: stacked ? 220 : height - padding - (storyRect.y + storyRect.height + gap),
    };

    const actionsRect = {
      x: rightX,
      y: stacked ? portraitRect.y + portraitRect.height + gap : belowTopY,
      width: rightWidth,
      height: 344,
    };
    const upgradesRect = {
      x: rightX,
      y: actionsRect.y + actionsRect.height + gap,
      width: rightWidth,
      height: height - padding - (actionsRect.y + actionsRect.height + gap),
    };

    drawCard(this.topBar, topRect.width, topRect.height);
    this.topBar.setPosition(topRect.x, topRect.y);
    drawCard(this.storyCard, storyRect.width, storyRect.height, UiTheme.colors.cardAlt);
    this.storyCard.setPosition(storyRect.x, storyRect.y);
    drawCard(this.portraitCard, portraitRect.width, portraitRect.height, UiTheme.colors.cardAlt);
    this.portraitCard.setPosition(portraitRect.x, portraitRect.y);
    drawCard(this.actionsCard, actionsRect.width, actionsRect.height);
    this.actionsCard.setPosition(actionsRect.x, actionsRect.y);
    drawCard(this.upgradesCard, upgradesRect.width, upgradesRect.height);
    this.upgradesCard.setPosition(upgradesRect.x, upgradesRect.y);

    this.nameText.setPosition(topRect.x + 24, topRect.y + 18);
    this.roleText.setPosition(topRect.x + 24, topRect.y + 58);
    this.cashText.setPosition(topRect.x + topRect.width * 0.53, topRect.y + 18);
    this.incomeText.setPosition(topRect.x + topRect.width * 0.53, topRect.y + 64);
    this.dayText.setPosition(topRect.x + topRect.width - 170, topRect.y + 28);
    this.menuButton.setPosition(topRect.x + topRect.width - 90, topRect.y + topRect.height / 2);

    this.storyTitle.setPosition(storyRect.x + 22, storyRect.y + 18);
    this.chapterTitle.setPosition(storyRect.x + 22, storyRect.y + 48);
    this.chapterBody.setPosition(storyRect.x + 22, storyRect.y + 98);
    this.objectiveText.setPosition(storyRect.x + 22, storyRect.y + 188);
    this.storyProgressX = storyRect.x + 22;
    this.storyProgressY = storyRect.y + storyRect.height - 26;
    this.storyProgressWidth = storyRect.width - 44;

    this.portraitTitle.setPosition(portraitRect.x + 22, portraitRect.y + 18);
    this.portraitCaption.setPosition(portraitRect.x + portraitRect.width / 2, portraitRect.y + portraitRect.height - 62);
    this.eventMeterText.setPosition(portraitRect.x + 22, portraitRect.y + portraitRect.height - 28);

    this.actionsTitle.setPosition(actionsRect.x + 22, actionsRect.y + 18);
    this.actionsHint.setPosition(actionsRect.x + 22, actionsRect.y + 56);
    this.statsSummary.setPosition(actionsRect.x + 22, actionsRect.y + 110);
    const actionScale = clamp(actionsRect.width / 460, 0.9, 1);
    this.workButton.setScale(actionScale).setPosition(actionsRect.x + actionsRect.width / 2, actionsRect.y + 172);
    this.actionButtons.wash.setScale(actionScale).setPosition(actionsRect.x + actionsRect.width * 0.27, actionsRect.y + 232);
    this.actionButtons.rest.setScale(actionScale).setPosition(actionsRect.x + actionsRect.width * 0.73, actionsRect.y + 232);
    this.actionButtons.network.setScale(actionScale).setPosition(actionsRect.x + actionsRect.width / 2, actionsRect.y + 314);

    this.upgradesTitle.setPosition(upgradesRect.x + 22, upgradesRect.y + 18);
    this.upgradesHint.setPosition(upgradesRect.x + 22, upgradesRect.y + 56);

    const upgradeScale = clamp((upgradesRect.height - 118) / 336, 0.72, 1);
    const upgradeStartY = upgradesRect.y + 120 * upgradeScale;
    const upgradeGap = 84 * upgradeScale;
    Object.values(this.upgradeButtons).forEach((button, index) => {
      button.setScale(upgradeScale).setPosition(upgradesRect.x + upgradesRect.width / 2, upgradeStartY + index * upgradeGap);
    });

    return {
      topRect,
      storyRect,
      portraitRect,
      actionsRect,
      upgradesRect,
      portraitImageRect: {
        x: portraitRect.x + 28,
        y: portraitRect.y + 54,
        width: portraitRect.width - 56,
        height: Math.max(140, portraitRect.height - 134),
      },
    };
  }

  destroy() {
    this.topBar.destroy();
    this.storyCard.destroy();
    this.portraitCard.destroy();
    this.actionsCard.destroy();
    this.upgradesCard.destroy();
    this.progressBarBg.destroy();
    this.progressBarFill.destroy();
    this.nameText.destroy();
    this.roleText.destroy();
    this.cashText.destroy();
    this.incomeText.destroy();
    this.dayText.destroy();
    this.storyTitle.destroy();
    this.chapterTitle.destroy();
    this.chapterBody.destroy();
    this.objectiveText.destroy();
    this.portraitTitle.destroy();
    this.portraitCaption.destroy();
    this.eventMeterText.destroy();
    this.actionsTitle.destroy();
    this.actionsHint.destroy();
    this.statsSummary.destroy();
    this.upgradesTitle.destroy();
    this.upgradesHint.destroy();
    this.menuButton.destroy();
    this.workButton.destroy();
    Object.values(this.actionButtons).forEach((button) => button.destroy());
    Object.values(this.upgradeButtons).forEach((button) => button.destroy());
  }
}
