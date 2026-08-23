import { WARDROBE_ITEMS } from '../config/wardrobe.js';

export class WardrobeManager {
  constructor(saveData) {
    this.save = saveData;
  }

  syncUnlocks(totalCash) {
    WARDROBE_ITEMS.forEach((item) => {
      if (totalCash >= item.unlockAt && !this.save.wardrobe.unlocked.includes(item.id)) {
        this.save.wardrobe.unlocked.push(item.id);
        if (!this.save.wardrobe[item.slot]) {
          this.save.wardrobe[item.slot] = item.id;
        }
      }
    });
  }

  getWardrobeState() {
    return {
      equipped: {
        head: this.save.wardrobe.head,
        top: this.save.wardrobe.top,
        bottom: this.save.wardrobe.bottom,
        accessory: this.save.wardrobe.accessory,
      },
      unlocked: [...this.save.wardrobe.unlocked],
    };
  }
}
