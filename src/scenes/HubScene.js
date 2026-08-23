import Phaser from 'phaser';
import { EventBus } from '../core/EventBus.js';
import { formatMoney } from '../game/formatters.js';
import { InputManager } from '../input/InputManager.js';
import { EventModal } from '../ui/EventModal.js';
import { HubHud } from '../ui/HubHud.js';
import { SettingsModal } from '../ui/SettingsModal.js';

export class HubScene extends Phaser.Scene {
  constructor(services) {
    super('HubScene');
    this.services = services;
    this.cleanup = [];
  }

  create() {
    this.session = this.services.session;
    this.inputManager = new InputManager(this, this.session);

    this.bgImage = this.add.image(0, 0, 'underpass-bg').setOrigin(0).setDepth(0).setAlpha(0.45);
    this.bgTint = this.add.graphics().setDepth(1);
    this.bgDecor = this.add.graphics().setDepth(2);

    this.portraitFrame = this.add.graphics().setDepth(10);
    this.portraitShadow = this.add.rectangle(0, 0, 10, 10, 0x000000, 0.18).setDepth(10);
    this.portraitImage = this.add.image(0, 0, 'hero-early').setDepth(11);
    this.portraitTapZone = this.add.rectangle(0, 0, 10, 10, 0xffffff, 0.001).setDepth(12).setInteractive({ useHandCursor: true });
    this.portraitTapZone.on('pointerdown', () => this.handleWork());

    this.feedbackText = this.add.text(0, 0, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '26px',
      fontStyle: '700',
      color: '#fef08a',
      align: 'center',
    }).setOrigin(0.5).setDepth(70).setAlpha(0);

    this.hud = new HubHud(this, {
      onMenu: () => this.toggleSettings(),
      onWork: () => this.handleWork(),
      onAction: (actionId) => this.handleAction(actionId),
      onUpgrade: (upgradeId) => this.handleUpgrade(upgradeId),
    });

    this.eventModal = new EventModal(this, {
      onChoice: (choiceId) => this.chooseEvent(choiceId),
    }).setDepth(80);

    this.settingsModal = new SettingsModal(this, {
      onClose: () => this.closeSettings(),
      onToggleSound: () => this.session.toggleSound(),
      onAuthorize: () => this.session.authorize(),
    }).setDepth(75);

    this.bindSessionEvents();
    this.bindLifecycleEvents();
    this.inputManager.bind({
      onPrimaryAction: () => this.handleWork(),
      onToggleMenu: () => this.toggleSettings(),
      onUpgradeHotkey: (upgradeId) => this.handleUpgrade(upgradeId),
    });

    this.scale.on('resize', this.handleResize, this);
    this.events.on('shutdown', this.onShutdown, this);

    if (this.services.platform.isPlatformPaused()) {
      this.session.setPause('sdk', true, { syncGameplay: false });
    }

    if (document.hidden) {
      this.session.setPause('hidden', true, { syncGameplay: true });
    }

    this.session.startGameplay();
    this.handleResize({ width: this.scale.width, height: this.scale.height });
    EventBus.emit('app-ready');
  }

  bindSessionEvents() {
    this.session.on('state-changed', (state) => {
      this.currentState = state;
      this.drawBackground(state.stage.colors);
      this.hud.updateState(state);
      this.settingsModal.updateState(state);
      this.settingsModal.layout(this.scale.width, this.scale.height);
      this.updatePortrait(state);

      if (state.currentEvent && !this.eventModal.visible) {
        this.eventModal.open(state.currentEvent, this.scale.width, this.scale.height);
      }
      if (!state.currentEvent && this.eventModal.visible) {
        this.eventModal.close();
      }
    });

    this.session.on('tap', ({ amount, isLucky }) => {
      this.showFloatingMessage(isLucky ? `Удача! +${formatMoney(amount)}` : `+${formatMoney(amount)}`, isLucky ? '#f9a8d4' : '#fef08a');
      this.spawnMoneyBurst(isLucky);
    });

    this.session.on('purchase', ({ upgradeId, nextLevel }) => {
      const titles = {
        toolBag: 'Сумка с инструментами',
        sideJobs: 'Подработки',
        cleanStyle: 'Опрятный образ',
        contacts: 'Контакты',
      };
      this.showFloatingMessage(`${titles[upgradeId] ?? 'Рост'} · ур. ${nextLevel}`, '#7dd3fc');
    });

    this.session.on('action-completed', ({ actionId }) => {
      const messages = {
        wash: 'Герой привёл себя в порядок',
        rest: 'Небольшая передышка пошла на пользу',
        network: 'Появились новые зацепки и контакты',
      };
      this.showFloatingMessage(messages[actionId] ?? 'Действие выполнено', '#86efac');
    });

    this.session.on('action-failed', (result) => {
      if (result.reason === 'no-energy') {
        this.showFloatingMessage('Нужен отдых: силы на нуле', '#fca5a5');
      }
      if (result.reason === 'not-enough-cash') {
        const needed = result.cost ?? result.needed ?? 0;
        this.showFloatingMessage(`Не хватает ${this.session.formatMissingCash(needed)}`, '#fca5a5');
      }
    });

    this.session.on('event-opened', (eventData) => {
      this.eventModal.open(eventData, this.scale.width, this.scale.height);
    });

    this.session.on('event-resolved', ({ option }) => {
      this.eventModal.close();
      this.showFloatingMessage(option.label, '#c4b5fd');
    });

    const removeSdkPause = this.services.platform.onPause(() => {
      this.session.setPause('sdk', true, { syncGameplay: false });
    });
    const removeSdkResume = this.services.platform.onResume(() => {
      if (!this.settingsModal.visible && !this.eventModal.visible) {
        this.session.setPause('sdk', false, { syncGameplay: false });
      }
    });
    this.cleanup.push(removeSdkPause, removeSdkResume);
  }

  bindLifecycleEvents() {
    const handleVisibilityChange = () => {
      this.session.setPause('hidden', document.hidden, { syncGameplay: true });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    this.cleanup.push(() => document.removeEventListener('visibilitychange', handleVisibilityChange));
  }

  update(_time, delta) {
    this.session.tick(delta);
  }

  async handleWork() {
    await this.session.hustleTap();
  }

  handleAction(actionId) {
    this.session.performAction(actionId);
  }

  handleUpgrade(upgradeId) {
    this.session.buyUpgrade(upgradeId);
  }

  chooseEvent(choiceId) {
    const result = this.session.chooseEventOption(choiceId);
    if (!result.success && result.reason === 'not-enough-cash') {
      this.showFloatingMessage(`Нужно минимум ${formatMoney(result.cost)}`, '#fca5a5');
    }
  }

  toggleSettings() {
    if (this.settingsModal.visible) {
      this.closeSettings();
      return;
    }

    this.settingsModal.open();
    this.session.setPause('menu', true, { syncGameplay: true });
    this.settingsModal.layout(this.scale.width, this.scale.height);
  }

  closeSettings() {
    this.settingsModal.close();
    if (!this.eventModal.visible) {
      this.session.setPause('menu', false, { syncGameplay: true });
    }
  }

  handleResize(gameSize) {
    const { width, height } = gameSize;
    const layout = this.hud.layout(width, height, height >= width);

    this.bgImage.setDisplaySize(width, height);
    this.drawBackground(this.currentState?.stage?.colors ?? ['#23162d', '#3b2250', '#f97316']);

    const portraitRect = layout.portraitImageRect;
    this.portraitShadow.setPosition(portraitRect.x + portraitRect.width / 2 + 6, portraitRect.y + portraitRect.height / 2 + 10);
    this.portraitShadow.setSize(portraitRect.width, portraitRect.height);
    this.portraitFrame.clear();
    this.portraitFrame.fillStyle(0xffffff, 0.05);
    this.portraitFrame.fillRoundedRect(portraitRect.x, portraitRect.y, portraitRect.width, portraitRect.height, 24);
    this.portraitFrame.lineStyle(2, 0xffffff, 0.08);
    this.portraitFrame.strokeRoundedRect(portraitRect.x, portraitRect.y, portraitRect.width, portraitRect.height, 24);

    this.portraitImage.setPosition(portraitRect.x + portraitRect.width / 2, portraitRect.y + portraitRect.height / 2);
    const scale = Math.min(portraitRect.width / this.portraitImage.width, portraitRect.height / this.portraitImage.height);
    this.portraitImage.setScale(scale);
    this.portraitTapZone.setPosition(this.portraitImage.x, this.portraitImage.y);
    this.portraitTapZone.setSize(portraitRect.width, portraitRect.height);

    this.eventModal.layout(width, height);
    this.settingsModal.layout(width, height);
    this.feedbackBaseX = portraitRect.x + portraitRect.width / 2;
    this.feedbackBaseY = portraitRect.y + 24;
    this.feedbackText.setPosition(this.feedbackBaseX, this.feedbackBaseY);

    if (this.currentState) {
      this.hud.updateState(this.currentState);
    }
  }

  updatePortrait(state) {
    const desiredKey = state.stage.portrait;
    if (this.portraitImage.texture.key !== desiredKey) {
      this.portraitImage.setTexture(desiredKey);
      this.handleResize({ width: this.scale.width, height: this.scale.height });
    }
  }

  drawBackground(colors) {
    const [topColor, midColor, accentColor] = colors;
    const top = Phaser.Display.Color.HexStringToColor(topColor).color;
    const mid = Phaser.Display.Color.HexStringToColor(midColor).color;
    const accent = Phaser.Display.Color.HexStringToColor(accentColor).color;

    this.bgTint.clear();
    this.bgTint.fillGradientStyle(top, top, mid, mid, 0.8);
    this.bgTint.fillRect(0, 0, this.scale.width, this.scale.height);

    this.bgDecor.clear();
    this.bgDecor.fillStyle(accent, 0.08);
    this.bgDecor.fillCircle(this.scale.width * 0.18, this.scale.height * 0.2, Math.max(this.scale.width, this.scale.height) * 0.12);
    this.bgDecor.fillCircle(this.scale.width * 0.84, this.scale.height * 0.72, Math.max(this.scale.width, this.scale.height) * 0.14);
    this.bgDecor.fillStyle(0x000000, 0.18);
    this.bgDecor.fillRect(0, this.scale.height - 76, this.scale.width, 76);
  }

  spawnMoneyBurst(isLucky) {
    const centerX = this.portraitImage.x;
    const centerY = this.portraitImage.y;
    const count = isLucky ? 12 : 7;
    const color = isLucky ? 0xf472b6 : 0xfacc15;

    for (let index = 0; index < count; index += 1) {
      const rect = this.add.rectangle(centerX, centerY + 10, 10, 14, color, 0.9).setDepth(15);
      const angle = (Math.PI * 2 * index) / count;
      const distance = isLucky ? 95 : 68;
      this.tweens.add({
        targets: rect,
        x: centerX + Math.cos(angle) * distance,
        y: centerY + Math.sin(angle) * distance,
        alpha: 0,
        scaleX: 0.3,
        scaleY: 0.3,
        duration: 340,
        ease: 'Quad.easeOut',
        onComplete: () => rect.destroy(),
      });
    }
  }

  showFloatingMessage(text, color) {
    this.feedbackText
      .setText(text)
      .setColor(color)
      .setPosition(this.feedbackBaseX ?? this.scale.width / 2, this.feedbackBaseY ?? 90)
      .setAlpha(1);

    this.tweens.killTweensOf(this.feedbackText);
    this.tweens.add({
      targets: this.feedbackText,
      y: (this.feedbackBaseY ?? 90) - 24,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
    });
  }

  onShutdown() {
    this.scale.off('resize', this.handleResize, this);
    this.inputManager?.destroy();
    this.hud?.destroy();
    this.eventModal?.destroy();
    this.settingsModal?.destroy();
    this.cleanup.forEach((callback) => callback());
    this.cleanup = [];
  }
}
