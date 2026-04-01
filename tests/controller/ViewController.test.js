/**
 * Unit tests for ViewController
 */

import { ViewController } from '../../js/controller/ViewController.js';
import { HabitModel } from '../../js/model/HabitModel.js';
import { StorageManager } from '../../js/storage/StorageManager.js';

describe('ViewController', () => {
  let controller;
  let model;
  let storage;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
      localStorage.clear();
    }
    model = new HabitModel();
    storage = new StorageManager('test-key');
    controller = new ViewController(model, storage);
  });

  test('initializes with model and storage', () => {
    expect(controller.model).toBe(model);
    expect(controller.storage).toBe(storage);
  });

  test('init loads saved habits and renders app', () => {
    const savedData = {
      habits: [
        {
          id: 'habit-1',
          name: 'Read',
          createdAt: new Date().toISOString(),
          entries: [],
        },
      ],
    };

    localStorage.setItem('test-key', JSON.stringify(savedData));

    controller.init();

    expect(model.getAllHabits()).toHaveLength(1);
    expect(document.querySelector('#habit-list .card')).toBeTruthy();
  });

  test('handleCreateHabit adds a habit and persists data', () => {
    controller.init();
    controller.handleCreateHabit('New Habit');

    expect(model.getAllHabits()).toHaveLength(1);
    expect(model.getAllHabits()[0].name).toBe('New Habit');
    expect(localStorage.getItem('test-key')).not.toBeNull();
    expect(document.querySelector('#habit-list .card')).toBeTruthy();
  });
});
