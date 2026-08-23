import Phaser from 'phaser';
import { EventBus } from '../core/EventBus.js';
import { NameEntryOverlay } from '../ui/NameEntryOverlay.js';

export class NameScene extends Phaser.Scene {
  constructor(services) {
    super('NameScene');
    this.services = services;
  }

  create() {
    this.add.image(0, 0, 'underpass-bg').setOrigin(0).setDisplaySize(this.scale.width, this.scale.height).setAlpha(0.4);
    const tint = this.add.graphics();
    tint.fillGradientStyle(0x160f24, 0x160f24, 0x2d1e45, 0x2d1e45, 0.88);
    tint.fillRect(0, 0, this.scale.width, this.scale.height);

    this.add.text(this.scale.width / 2, this.scale.height * 0.18, 'Из Нуля в Империю', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '56px',
      fontStyle: '700',
      color: '#f8fbff',
      align: 'center',
    }).setOrigin(0.5);

    this.add.text(this.scale.width / 2, this.scale.height * 0.28, 'Сюжетный tap-heavy кликер о восстановлении жизни, репутации и пути к своему делу.', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: '22px',
      color: '#cbd5e1',
      align: 'center',
      wordWrap: { width: 780 },
    }).setOrigin(0.5);

    this.overlay = new NameEntryOverlay({
      onConfirm: (name) => {
        this.services.session.setName(name);
        this.overlay.destroy();
        this.scene.start('PrologueScene');
      },
    });
    this.overlay.mount();
    EventBus.emit('app-ready');
    this.events.once('shutdown', () => this.overlay?.destroy());
  }
}
