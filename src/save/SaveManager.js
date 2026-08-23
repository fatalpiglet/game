import Phaser from 'phaser';
import { AUTO_SAVE_DELAY_MS } from '../config/gameConfig.js';
import { createDefaultSave } from './defaultSave.js';

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

function deepMerge(base, patch) {
  if (Array.isArray(base)) {
    return Array.isArray(patch) ? [...patch] : [...base];
  }

  if (!isPlainObject(base)) {
    return patch ?? base;
  }

  const result = { ...base };

  Object.entries(patch ?? {}).forEach(([key, value]) => {
    const baseValue = result[key];

    if (Array.isArray(value)) {
      result[key] = [...value];
      return;
    }

    if (isPlainObject(value) && isPlainObject(baseValue)) {
      result[key] = deepMerge(baseValue, value);
      return;
    }

    result[key] = value;
  });

  return result;
}

export class SaveManager extends Phaser.Events.EventEmitter {
  constructor(platform) {
    super();
    this.platform = platform;
    this.data = createDefaultSave();
    this.isLoaded = false;
    this.isDirty = false;
    this.saveTimer = null;
  }

  async load() {
    const incoming = await this.platform.loadData();
    const base = createDefaultSave();
    this.data = deepMerge(base, incoming ?? {});
    this.data.meta.updatedAt = Date.now();
    this.isLoaded = true;
    this.emit('loaded', this.data);
    return this.data;
  }

  getData() {
    return this.data;
  }

  markDirty() {
    this.isDirty = true;
    if (this.saveTimer) {
      return;
    }

    this.saveTimer = window.setTimeout(() => {
      this.save().catch((error) => {
        console.warn('Autosave failed', error);
      });
    }, AUTO_SAVE_DELAY_MS);
  }

  async save({ flush = false } = {}) {
    if (!this.isLoaded) {
      return false;
    }

    if (this.saveTimer) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }

    if (!this.isDirty && !flush) {
      return true;
    }

    this.data.meta.updatedAt = Date.now();
    await this.platform.saveData(this.data, flush);
    this.isDirty = false;
    this.emit('saved', this.data);
    return true;
  }

  async reset() {
    this.data = createDefaultSave();
    this.isLoaded = true;
    this.isDirty = true;
    await this.save({ flush: true });
    this.emit('reset', this.data);
    return this.data;
  }
}
