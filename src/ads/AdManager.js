export class AdManager {
  constructor(platform, saveManager) {
    this.platform = platform;
    this.saveManager = saveManager;
  }

  async showInterstitial({ onOpen, onClose, onError } = {}) {
    await this.saveManager.save({ flush: true });
    this.platform.showInterstitial({
      onOpen,
      onClose: (wasShown) => {
        onClose?.(wasShown);
      },
      onError,
    });
  }

  async showRewarded({ onOpen, onRewarded, onClose, onError } = {}) {
    await this.saveManager.save({ flush: true });
    this.platform.showRewarded({
      onOpen,
      onRewarded,
      onClose,
      onError,
    });
  }
}
