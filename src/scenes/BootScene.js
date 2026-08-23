import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor(services) {
    super('BootScene');
    this.services = services;
  }

  preload() {
    this.load.image('underpass-bg', '/assets/underpass-bg.png');
    this.load.image('hero-early', '/assets/portraits/hero-early.png');
    this.load.image('hero-mid', '/assets/portraits/hero-mid.png');
    this.load.image('hero-late', '/assets/portraits/hero-late.png');
  }

  create() {
    const session = this.services.session;
    this.cameras.main.setBackgroundColor('#090d1f');

    if (session.needsName()) {
      this.scene.start('NameScene');
      return;
    }

    if (session.needsPrologue()) {
      this.scene.start('PrologueScene');
      return;
    }

    this.scene.start('HubScene');
  }
}
