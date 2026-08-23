export class SoundManager {
  constructor() {
    this.enabled = true;
    this.suspended = false;
    this.context = null;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.pause();
    } else {
      this.resume();
    }
  }

  pause() {
    this.suspended = true;
    this.context?.suspend?.().catch(() => undefined);
  }

  resume() {
    if (!this.enabled) {
      return;
    }

    this.suspended = false;
    this.context?.resume?.().catch(() => undefined);
  }

  async #ensureContext() {
    if (this.context || !window.AudioContext) {
      return;
    }

    this.context = new window.AudioContext();
    if (this.suspended) {
      await this.context.suspend();
    }
  }

  async playTap(isCritical = false) {
    if (!this.enabled || this.suspended) {
      return;
    }

    await this.#ensureContext();
    if (!this.context || this.context.state === 'suspended') {
      return;
    }

    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime;

    oscillator.type = isCritical ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(isCritical ? 540 : 340, now);
    oscillator.frequency.exponentialRampToValueAtTime(isCritical ? 620 : 260, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(isCritical ? 0.08 : 0.045, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.12);
  }
}
