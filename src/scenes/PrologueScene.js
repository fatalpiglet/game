import Phaser from 'phaser';
import { Button } from '../ui/Button.js';

export class PrologueScene extends Phaser.Scene {
  constructor(services) {
    super('PrologueScene');
    this.services = services;
    this.slideIndex = 0;
  }

  create() {
    this.slides = this.services.session.getPrologueSlides();
    this.background = this.add.image(0, 0, 'underpass-bg').setOrigin(0).setDisplaySize(this.scale.width, this.scale.height).setAlpha(0.4);
    this.tint = this.add.graphics();
    this.tint.fillGradientStyle(0x120e1d, 0x120e1d, 0x20192f, 0x20192f, 0.92);
    this.tint.fillRect(0, 0, this.scale.width, this.scale.height);

    this.panel = this.add.graphics();
    this.title = this.add.text(0, 0, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '38px',
      fontStyle: '700',
      color: '#f8fbff',
      align: 'center',
      wordWrap: { width: 620 },
    }).setOrigin(0.5, 0);
    this.body = this.add.text(0, 0, '', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '22px',
      color: '#cbd5e1',
      align: 'center',
      wordWrap: { width: 620 },
      lineSpacing: 8,
    }).setOrigin(0.5, 0);

    this.nextButton = new Button(this, 0, 0, { width: 280, height: 78, label: 'Дальше', accent: 0x8b5cf6, onClick: () => this.nextSlide() });
    this.skipButton = new Button(this, 0, 0, { width: 220, height: 68, label: 'Сразу к игре', accent: 0x22d3ee, onClick: () => this.finish() });

    this.layout();
    this.renderSlide();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  layout() {
    const { width, height } = this.scale;
    this.background.setDisplaySize(width, height);
    const panelWidth = Math.min(720, width - 36);
    const panelHeight = 360;
    const panelX = width / 2 - panelWidth / 2;
    const panelY = height / 2 - panelHeight / 2;

    this.panel.clear();
    this.panel.fillStyle(0x131b31, 0.96);
    this.panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 30);
    this.panel.lineStyle(2, 0xffffff, 0.06);
    this.panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 30);

    this.title.setPosition(width / 2, panelY + 34);
    this.body.setPosition(width / 2, panelY + 106);
    this.nextButton.setPosition(width / 2, panelY + panelHeight - 72);
    this.skipButton.setPosition(width / 2, panelY + panelHeight - 142);
  }

  renderSlide() {
    const slide = this.slides[this.slideIndex];
    this.title.setText(slide.title);
    this.body.setText(slide.body);
    this.nextButton.setLabel(this.slideIndex === this.slides.length - 1 ? 'Начать игру' : 'Дальше');
  }

  nextSlide() {
    if (this.slideIndex >= this.slides.length - 1) {
      this.finish();
      return;
    }
    this.slideIndex += 1;
    this.renderSlide();
  }

  finish() {
    this.services.session.completePrologue();
    this.scene.start('HubScene');
  }
}
