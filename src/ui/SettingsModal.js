import Phaser from 'phaser';
import { UiTheme } from './UiTheme.js';
import { Button } from './Button.js';

export class SettingsModal extends Phaser.GameObjects.Container {
  constructor(scene, callbacks) {
    super(scene, 0, 0);
    this.callbacks = callbacks;

    this.backdrop = scene.add.rectangle(0, 0, 10, 10, 0x020617, 0.66).setOrigin(0);
    this.panel = scene.add.graphics();
    this.title = scene.add.text(0, 0, 'Пауза', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '42px',
      fontStyle: '700',
      color: UiTheme.colors.text,
    }).setOrigin(0.5, 0);
    this.subtitle = scene.add.text(0, 0, 'Игра ставится на паузу и звук приглушается.', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '20px',
      color: UiTheme.colors.muted,
      align: 'center',
      wordWrap: { width: 420 },
    }).setOrigin(0.5, 0);
    this.statusText = scene.add.text(0, 0, 'Гостевой режим', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '18px',
      color: '#7dd3fc',
      align: 'center',
      wordWrap: { width: 430 },
    }).setOrigin(0.5, 0);

    this.soundButton = new Button(scene, 0, 0, {
      width: 360,
      height: 68,
      label: 'Звук: вкл',
      accent: UiTheme.colors.cyan,
      onClick: callbacks.onToggleSound,
    });
    this.authButton = new Button(scene, 0, 0, {
      width: 360,
      height: 68,
      label: 'Войти и сохранить в облако',
      accent: UiTheme.colors.green,
      onClick: callbacks.onAuthorize,
    });
    this.closeButton = new Button(scene, 0, 0, {
      width: 360,
      height: 68,
      label: 'Продолжить',
      accent: UiTheme.colors.violet,
      onClick: callbacks.onClose,
    });

    this.add([
      this.backdrop,
      this.panel,
      this.title,
      this.subtitle,
      this.statusText,
      this.soundButton,
      this.authButton,
      this.closeButton,
    ]);

    this.setVisible(false);
    scene.add.existing(this);
  }

  updateState(state) {
    this.soundButton.setLabel(`Звук: ${state.settings.soundEnabled ? 'вкл' : 'выкл'}`);
    this.authButton.setVisible(state.canAuthorize);
    this.authButton.setActive(state.canAuthorize);
    this.statusText.setText(
      state.canAuthorize
        ? 'Сейчас игра работает в гостевом режиме. Авторизация нужна только для облачного сохранения.'
        : `Режим сохранения: ${state.environmentLabel}`,
    );
  }

  layout(width, height) {
    this.backdrop.width = width;
    this.backdrop.height = height;

    const panelWidth = Math.min(460, width - 32);
    const panelHeight = this.authButton.visible ? 438 : 362;
    const panelX = width / 2 - panelWidth / 2;
    const panelY = height / 2 - panelHeight / 2;

    this.panel.clear();
    this.panel.fillStyle(UiTheme.colors.card, 0.98);
    this.panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 28);
    this.panel.lineStyle(2, 0xffffff, 0.07);
    this.panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 28);

    this.title.setPosition(width / 2, panelY + 26);
    this.subtitle.setPosition(width / 2, panelY + 86);
    this.statusText.setPosition(width / 2, panelY + 138);
    this.soundButton.setPosition(width / 2, panelY + 216);
    this.authButton.setPosition(width / 2, panelY + 292);
    this.closeButton.setPosition(width / 2, panelY + 292 + (this.authButton.visible ? 76 : 0));
  }

  open() {
    this.setVisible(true);
  }

  close() {
    this.setVisible(false);
  }
}
