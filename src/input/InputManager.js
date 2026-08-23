export class InputManager {
  constructor(scene, session) {
    this.scene = scene;
    this.session = session;
    this.unsubscribers = [];
  }

  bind({ onPrimaryAction, onToggleMenu, onUpgradeHotkey }) {
    const { keyboard } = this.scene.input;
    if (!keyboard) {
      return;
    }

    const space = keyboard.addKey('SPACE');
    const esc = keyboard.addKey('ESC');
    const one = keyboard.addKey('ONE');
    const two = keyboard.addKey('TWO');
    const three = keyboard.addKey('THREE');
    const four = keyboard.addKey('FOUR');

    const upgradeToolBag = () => onUpgradeHotkey('toolBag');
    const upgradeSideJobs = () => onUpgradeHotkey('sideJobs');
    const upgradeCleanStyle = () => onUpgradeHotkey('cleanStyle');
    const upgradeContacts = () => onUpgradeHotkey('contacts');

    space.on('down', onPrimaryAction);
    esc.on('down', onToggleMenu);
    one.on('down', upgradeToolBag);
    two.on('down', upgradeSideJobs);
    three.on('down', upgradeCleanStyle);
    four.on('down', upgradeContacts);

    this.unsubscribers.push(
      () => space.off('down', onPrimaryAction),
      () => esc.off('down', onToggleMenu),
      () => one.off('down', upgradeToolBag),
      () => two.off('down', upgradeSideJobs),
      () => three.off('down', upgradeCleanStyle),
      () => four.off('down', upgradeContacts),
    );
  }

  destroy() {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.unsubscribers = [];
  }
}
