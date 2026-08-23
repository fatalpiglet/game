import Phaser from 'phaser';
import { UiTheme } from './UiTheme.js';
import { Button } from './Button.js';

function createCard(scene, width, height) {
  const card = scene.add.graphics();
  card.fillStyle(UiTheme.colors.card, 0.94);
  card.fillRoundedRect(0, 0, width, height, UiTheme.radius);
  card.lineStyle(2, 0xffffff, 0.06);
  card.strokeRoundedRect(0, 0, width, height, UiTheme.radius);
  return card;
}

export class GameHud extends Phaser.GameObjects.Container {
  constructor(scene, callbacks) {
    super(scene, 0, 0);
    this.scene = scene;
    this.callbacks = callbacks;

    this.topCard = createCard(scene, 400, 132);
    this.energyLabel = scene.add.text(26, 18, 'Энергия', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '24px',
      color: UiTheme.colors.muted,
    });
    this.energyValue = scene.add.text(26, 46, '0', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '40px',
      fontStyle: '700',
      color: UiTheme.colors.text,
    });
    this.metaValue = scene.add.text(26, 94, '0/сек · ур. 1', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '21px',
      color: '#86efac',
    });
    this.stageValue = scene.add.text(372, 22, 'Pulse Workshop', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '22px',
      fontStyle: '700',
      color: '#7dd3fc',
      align: 'right',
      wordWrap: { width: 140 },
    }).setOrigin(1, 0);
    this.envValue = scene.add.text(240, 92, 'Local Preview', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '18px',
      color: UiTheme.colors.muted,
      align: 'right',
      wordWrap: { width: 150 },
    }).setOrigin(1, 1);

    this.settingsButton = new Button(scene, 0, 0, {
      width: 132,
      height: 64,
      label: 'Меню',
      accent: UiTheme.colors.violet,
      onClick: callbacks.onSettings,
    });

    this.shopCard = createCard(scene, 540, 320);
    this.shopTitle = scene.add.text(28, 20, 'Улучшения', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '30px',
      fontStyle: '700',
      color: UiTheme.colors.text,
    });
    this.shopHint = scene.add.text(28, 58, 'Тапай по ядру или используй клавиши 1–3.', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '18px',
      color: UiTheme.colors.muted,
    });

    this.upgradeButtons = {
      tapPower: new Button(scene, 0, 0, {
        width: 484,
        height: 70,
        label: 'Pulse Amplifier',
        accent: UiTheme.colors.cyan,
        onClick: () => callbacks.onUpgrade('tapPower'),
      }),
      autoForge: new Button(scene, 0, 0, {
        width: 484,
        height: 70,
        label: 'Auto Forge',
        accent: UiTheme.colors.green,
        onClick: () => callbacks.onUpgrade('autoForge'),
      }),
      critSpark: new Button(scene, 0, 0, {
        width: 484,
        height: 70,
        label: 'Critical Spark',
        accent: UiTheme.colors.pink,
        onClick: () => callbacks.onUpgrade('critSpark'),
      }),
    };

    this.shop = scene.add.container(0, 0, [
      this.shopCard,
      this.shopTitle,
      this.shopHint,
      this.upgradeButtons.tapPower,
      this.upgradeButtons.autoForge,
      this.upgradeButtons.critSpark,
    ]);

    this.top = scene.add.container(0, 0, [
      this.topCard,
      this.energyLabel,
      this.energyValue,
      this.metaValue,
      this.stageValue,
      this.envValue,
    ]);

    this.add([this.top, this.settingsButton, this.shop]);
    scene.add.existing(this);
  }

  updateState(state) {
    this.energyValue.setText(`${Math.floor(state.energy)} ⚡`);
    this.metaValue.setText(`${state.autoPerSecond.toFixed(2)}/сек · ур. ${state.level}`);
    this.stageValue.setText(state.stage.name);
    this.envValue.setText(state.environmentLabel);

    state.upgrades.forEach((upgrade) => {
      const button = this.upgradeButtons[upgrade.id];
      if (!button) {
        return;
      }

      button
        .setLabel(`${upgrade.title} · ур. ${upgrade.level}\n${upgrade.nextValueText} · ${upgrade.cost} ⚡`)
        .setEnabled(upgrade.isAffordable && !state.paused);
    });
  }

  layout(width, height, portrait) {
    const padding = Math.max(18, Math.min(width, height) * 0.03);

    if (portrait) {
      this.top.setPosition(padding, padding);
      this.settingsButton.setPosition(width - padding - 66, padding + 32);
      this.shop.setPosition((width - 540) / 2, height - 340 - padding);
    } else {
      this.top.setPosition(padding, padding);
      this.settingsButton.setPosition(width - padding - 66, padding + 32);
      this.shop.setPosition(width - 540 - padding, (height - 320) / 2 + 70);
    }

    this.upgradeButtons.tapPower.setPosition(270, 118);
    this.upgradeButtons.autoForge.setPosition(270, 204);
    this.upgradeButtons.critSpark.setPosition(270, 290);
  }
}
