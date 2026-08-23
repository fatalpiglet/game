import Phaser from 'phaser';

export class CoreCrystal extends Phaser.GameObjects.Container {
  constructor(scene, x, y, radius = 120) {
    super(scene, x, y);
    this.radius = radius;
    this.glow = scene.add.circle(0, 0, radius + 36, 0x22d3ee, 0.12);
    this.outer = scene.add.circle(0, 0, radius + 8, 0x7c3aed, 0.9);
    this.inner = scene.add.circle(0, 0, radius, 0x111a33, 1);
    this.core = scene.add.circle(0, 0, radius - 22, 0x22d3ee, 0.75);
    this.highlight = scene.add.ellipse(-radius * 0.22, -radius * 0.3, radius * 0.5, radius * 0.25, 0xffffff, 0.45);
    this.label = scene.add.text(0, 0, 'TAP', {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: `${Math.round(radius * 0.36)}px`,
      color: '#ffffff',
      fontStyle: '700',
    }).setOrigin(0.5);

    this.add([this.glow, this.outer, this.inner, this.core, this.highlight, this.label]);
    this.setSize((radius + 36) * 2, (radius + 36) * 2);
    this.setInteractive(new Phaser.Geom.Circle(0, 0, radius + 18), Phaser.Geom.Circle.Contains);

    scene.add.existing(this);
    this.startIdleAnimation();
  }

  resize(radius) {
    this.radius = radius;
    this.glow.setRadius(radius + 36);
    this.outer.setRadius(radius + 8);
    this.inner.setRadius(radius);
    this.core.setRadius(radius - 22);
    this.highlight.setPosition(-radius * 0.22, -radius * 0.3);
    this.highlight.setSize(radius * 0.5, radius * 0.25);
    this.label.setFontSize(`${Math.round(radius * 0.36)}px`);
    this.setSize((radius + 36) * 2, (radius + 36) * 2);
    this.setInteractive(new Phaser.Geom.Circle(0, 0, radius + 18), Phaser.Geom.Circle.Contains);
  }

  startIdleAnimation() {
    this.scene.tweens.add({
      targets: [this.glow, this.outer],
      scale: 1.06,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  pulse(isCritical = false) {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      scale: isCritical ? 1.12 : 1.06,
      duration: 80,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.setScale(1);
      },
    });
  }
}
