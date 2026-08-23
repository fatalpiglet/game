import Phaser from 'phaser';
import { UiTheme } from './UiTheme.js';
import { Button } from './Button.js';

export class EventModal extends Phaser.GameObjects.Container {
  constructor(scene, callbacks) {
    super(scene, 0, 0);
    this.callbacks = callbacks;
    this.choiceButtons = [];

    this.backdrop = scene.add.rectangle(0, 0, 10, 10, 0x020617, 0.7).setOrigin(0);
    this.panel = scene.add.graphics();
    this.title = scene.add.text(0, 0, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '34px',
      fontStyle: '700',
      color: UiTheme.colors.text,
      align: 'center',
      wordWrap: { width: 540 },
    }).setOrigin(0.5, 0);
    this.body = scene.add.text(0, 0, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '20px',
      color: UiTheme.colors.muted,
      align: 'center',
      wordWrap: { width: 540 },
      lineSpacing: 6,
    }).setOrigin(0.5, 0);

    this.add([this.backdrop, this.panel, this.title, this.body]);
    this.setVisible(false);
    scene.add.existing(this);
  }

  updateEvent(eventData) {
    this.currentEvent = eventData;
    this.title.setText(eventData.title);
    this.body.setText(eventData.body);

    this.choiceButtons.forEach((button) => button.destroy());
    this.choiceButtons = eventData.choices.map((choice, index) => {
      const button = new Button(this.scene, 0, 0, {
        width: 520,
        height: 78,
        label: `${choice.label}\n${choice.description}`,
        accent: index === 0 ? UiTheme.colors.cyan : index === 1 ? UiTheme.colors.green : UiTheme.colors.violet,
        onClick: () => this.callbacks.onChoice(choice.id),
      });
      button.setDepth(81);
      return button;
    });

    this.choiceButtons.forEach((button) => this.add(button));
  }

  layout(width, height) {
    this.backdrop.width = width;
    this.backdrop.height = height;

    const panelWidth = Math.min(620, width - 36);
    const panelHeight = 240 + this.choiceButtons.length * 94;
    const panelX = width / 2 - panelWidth / 2;
    const panelY = height / 2 - panelHeight / 2;

    this.panel.clear();
    this.panel.fillStyle(UiTheme.colors.card, 0.98);
    this.panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 30);
    this.panel.lineStyle(2, 0xffffff, 0.07);
    this.panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 30);

    this.title.setPosition(width / 2, panelY + 28);
    this.body.setPosition(width / 2, panelY + 84);

    this.choiceButtons.forEach((button, index) => {
      button.setPosition(width / 2, panelY + 206 + index * 94);
    });
  }

  open(eventData, width, height) {
    this.updateEvent(eventData);
    this.layout(width, height);
    this.setVisible(true);
  }

  close() {
    this.setVisible(false);
  }
}
