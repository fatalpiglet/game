import Phaser from 'phaser';
import { UiTheme } from './UiTheme.js';

function makeRoundedBackground(scene, width, height, fill, alpha = 1) {
  const background = scene.add.graphics();
  background.fillStyle(fill, alpha);
  background.fillRoundedRect(-width / 2, -height / 2, width, height, UiTheme.radius);
  return background;
}

export class Button extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { width = 240, height = 74, label = 'Button', accent = UiTheme.colors.cyan, onClick }) {
    super(scene, x, y);
    this.widthValue = width;
    this.heightValue = height;
    this.enabled = true;
    this.onClick = onClick;

    this.shadow = makeRoundedBackground(scene, width, height, 0x000000, 0.22);
    this.shadow.y = 6;
    this.background = makeRoundedBackground(scene, width, height, accent, 1);
    this.inner = makeRoundedBackground(scene, width - 4, height - 4, 0xffffff, 0.12);
    this.label = scene.add.text(0, 0, label, {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: `${Math.round(height * 0.27)}px`,
      fontStyle: '700',
      color: UiTheme.colors.text,
      align: 'center',
      wordWrap: { width: width - 30 },
    }).setOrigin(0.5);

    this.add([this.shadow, this.background, this.inner, this.label]);
    this.setSize(width, height);
    this.setInteractive(new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height), Phaser.Geom.Rectangle.Contains);
    this.input.cursor = 'pointer';

    this.on('pointerdown', () => {
      if (!this.enabled) {
        return;
      }
      this.setScale(0.98);
      this.onClick?.();
    });

    this.on('pointerup', () => this.setScale(1));
    this.on('pointerupoutside', () => this.setScale(1));
    this.on('pointerout', () => this.setScale(1));

    scene.add.existing(this);
  }

  setLabel(text) {
    this.label.setText(text);
    return this;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    this.alpha = enabled ? 1 : 0.5;
    return this;
  }
}
