import Phaser from 'phaser';
import { EventBus } from '../core/EventBus.js';
import { CoreCrystal } from '../entities/CoreCrystal.js';
import { GameSession } from '../game/GameSession.js';
import { InputManager } from '../input/InputManager.js';
import { GameHud } from '../ui/GameHud.js';
import { SettingsModal } from '../ui/SettingsModal.js';

export class MainScene extends Phaser.Scene {
  constructor(services) {
    super('MainScene');
    this.services = services;
    this.cleanup = [];
  }

  create() {
    this.session = new GameSession(this.services);
    this.inputManager = new InputManager(this, this.session);

    this.background = this.add.graphics();
    this.sparkBursts = this.add.container();
    this.feedbackText = this.add.text(0, 0, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '26px',
      fontStyle: '700',
      color: '#fef08a',
    }).setOrigin(0.5).setAlpha(0);

    this.coreCrystal = new CoreCrystal(this, this.scale.width / 2, this.scale.height / 2, 122);
    this.coreCrystal.on('pointerup', () => this.handleTap());

    this.hud = new GameHud(this, {
      onSettings: () => this.toggleSettings(),
      onUpgrade: (upgradeId) => this.handleUpgrade(upgradeId),
    });

    this.settingsModal = new SettingsModal(this, {
      onClose: () => this.closeSettings(),
      onToggleSound: () => this.session.toggleSound(),
      onAuthorize: () => this.session.authorize(),
    });

    this.bindSessionEvents();
    this.bindLifecycleEvents();
    this.inputManager.bind({
      onPrimaryAction: () => this.handleTap(),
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

    this.session.start();
    this.handleResize({ width: this.scale.width, height: this.scale.height });
    EventBus.emit('main-scene-ready');
  }

  bindSessionEvents() {
    this.session.on('state-changed', (state) => {
      this.currentState = state;
      this.drawBackground(state.stage.colors);
      this.hud.updateState(state);
      this.settingsModal.updateState(state);
      this.settingsModal.layout(this.scale.width, this.scale.height);
    });

    this.session.on('tap', ({ amount, isCritical }) => {
      this.coreCrystal.pulse(isCritical);
      this.spawnTapFeedback(amount, isCritical);
      this.spawnParticles(isCritical);
    });

    const removeSdkPause = this.services.platform.onPause(() => {
      this.session.setPause('sdk', true, { syncGameplay: false });
      this.settingsModal.updateState(this.session.getState());
    });
    const removeSdkResume = this.services.platform.onResume(() => {
      if (!this.settingsModal.visible) {
        this.session.setPause('sdk', false, { syncGameplay: false });
      } else {
        this.session.setPause('sdk', true, { syncGameplay: false });
      }
      this.settingsModal.updateState(this.session.getState());
    });

    this.cleanup.push(removeSdkPause, removeSdkResume);
  }

  bindLifecycleEvents() {
    const handleVisibilityChange = () => {
      const hidden = document.hidden;
      this.session.setPause('hidden', hidden, { syncGameplay: true });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    this.cleanup.push(() => document.removeEventListener('visibilitychange', handleVisibilityChange));
  }

  update(_time, delta) {
    this.session.tick(delta);
  }

  async handleTap() {
    await this.session.tap();
  }

  handleUpgrade(upgradeId) {
    const result = this.session.purchase(upgradeId);
    if (!result.success) {
      return;
    }

    this.showSmallMessage('Улучшение куплено');
  }

  toggleSettings() {
    if (this.settingsModal.visible) {
      this.closeSettings();
      return;
    }

    this.settingsModal.open();
    this.session.setPause('menu', true, { syncGameplay: true });
    this.settingsModal.updateState(this.session.getState());
    this.settingsModal.layout(this.scale.width, this.scale.height);
  }

  closeSettings() {
    this.settingsModal.close();
    this.session.setPause('menu', false, { syncGameplay: true });
  }

  handleResize(gameSize) {
    const { width, height } = gameSize;
    const portrait = height >= width;
    const crystalY = portrait ? height * 0.42 : height * 0.5;
    const crystalX = portrait ? width * 0.5 : width * 0.32;
    const crystalRadius = portrait ? Math.min(width * 0.19, 130) : Math.min(height * 0.18, 130);

    this.drawBackground(this.currentState?.stage?.colors ?? ['#151b35', '#1f2952', '#2dd4bf']);
    this.coreCrystal.setPosition(crystalX, crystalY);
    this.coreCrystal.resize(crystalRadius);
    this.hud.layout(width, height, portrait);
    this.settingsModal.layout(width, height);
    this.feedbackText.setPosition(crystalX, crystalY - crystalRadius - 72);
  }

  drawBackground(colors) {
    const [topColor, midColor, accentColor] = colors;
    this.background.clear();
    this.background.fillGradientStyle(
      Phaser.Display.Color.HexStringToColor(topColor).color,
      Phaser.Display.Color.HexStringToColor(topColor).color,
      Phaser.Display.Color.HexStringToColor(midColor).color,
      Phaser.Display.Color.HexStringToColor(midColor).color,
      1,
    );
    this.background.fillRect(0, 0, this.scale.width, this.scale.height);

    this.background.fillStyle(Phaser.Display.Color.HexStringToColor(accentColor).color, 0.09);
    this.background.fillCircle(this.scale.width * 0.5, this.scale.height * 0.16, Math.max(this.scale.width, this.scale.height) * 0.22);
    this.background.fillCircle(this.scale.width * 0.82, this.scale.height * 0.82, Math.max(this.scale.width, this.scale.height) * 0.18);
  }

  spawnTapFeedback(amount, isCritical) {
    this.feedbackText
      .setText(`${isCritical ? 'КРИТ! ' : '+'}${amount} ⚡`)
      .setColor(isCritical ? '#f9a8d4' : '#fef08a')
      .setPosition(this.coreCrystal.x, this.coreCrystal.y - this.coreCrystal.radius - 72)
      .setAlpha(1);

    this.tweens.killTweensOf(this.feedbackText);
    this.tweens.add({
      targets: this.feedbackText,
      y: this.feedbackText.y - 30,
      alpha: 0,
      duration: 620,
      ease: 'Quad.easeOut',
    });
  }

  spawnParticles(isCritical) {
    const particleColor = isCritical ? 0xf472b6 : 0x22d3ee;
    for (let index = 0; index < 8; index += 1) {
      const particle = this.add.circle(this.coreCrystal.x, this.coreCrystal.y, 4, particleColor, 0.85);
      this.sparkBursts.add(particle);
      const angle = (Math.PI * 2 * index) / 8;
      const distance = isCritical ? 90 : 66;
      this.tweens.add({
        targets: particle,
        x: this.coreCrystal.x + Math.cos(angle) * distance,
        y: this.coreCrystal.y + Math.sin(angle) * distance,
        alpha: 0,
        scale: 0.2,
        duration: 320,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  showSmallMessage(text) {
    this.feedbackText
      .setText(text)
      .setColor('#7dd3fc')
      .setPosition(this.scale.width / 2, Math.max(72, this.scale.height * 0.1))
      .setAlpha(1);

    this.tweens.killTweensOf(this.feedbackText);
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
    });
  }

  onShutdown() {
    this.scale.off('resize', this.handleResize, this);
    this.inputManager?.destroy();
    this.cleanup.forEach((callback) => callback());
    this.cleanup = [];
  }
}
