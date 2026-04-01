/**
 * Unit tests for StorageManager
 */

import { StorageManager } from '../../js/storage/StorageManager.js';

describe('StorageManager', () => {
  let storage;

  beforeEach(() => {
    storage = new StorageManager('test-key');
    if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
      localStorage.clear();
    }
  });

  test('initializes with storage key', () => {
    expect(storage.storageKey).toBe('test-key');
  });

  test('reports storage is available', () => {
    expect(storage.isAvailable()).toBe(true);
  });

  test('reports storage has space', () => {
    expect(storage.hasSpace()).toBe(true);
  });

  describe('save/load/clear', () => {
    const sampleData = {
      habits: [
        {
          id: 'habit-1',
          name: 'Drink Water',
          createdAt: new Date().toISOString(),
          entries: [{ date: '2024-01-15', completed: true }],
        },
      ],
    };

    test('saves valid data to localStorage', () => {
      const result = storage.save(sampleData);
      expect(result).toBe(true);
      expect(localStorage.getItem('test-key')).toBe(JSON.stringify(sampleData));
    });

    test('loads saved data from localStorage', () => {
      localStorage.setItem('test-key', JSON.stringify(sampleData));
      const loaded = storage.load();

      expect(loaded).toEqual(sampleData);
    });

    test('returns null when no saved data exists', () => {
      const loaded = storage.load();
      expect(loaded).toBeNull();
    });

    test('clears saved data from localStorage', () => {
      localStorage.setItem('test-key', JSON.stringify(sampleData));
      storage.clear();

      expect(localStorage.getItem('test-key')).toBeNull();
      expect(storage.load()).toBeNull();
    });
  });

  test('validateData returns false for invalid payloads', () => {
    expect(storage.validateData(null)).toBe(false);
    expect(storage.validateData({})).toBe(false);
    expect(storage.validateData({ habits: 'not-an-array' })).toBe(false);
    expect(storage.validateData({ habits: [{ id: '', name: 'x', createdAt: 'bad', entries: [] }] })).toBe(false);
  });
});
