/**
 * Unit tests for ViewRenderer
 */

import { ViewRenderer } from '../../js/view/ViewRenderer.js';

describe('ViewRenderer', () => {
  let renderer;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    renderer = new ViewRenderer();
  });

  test('initializes with app container reference', () => {
    expect(renderer.appContainer).toBeTruthy();
    expect(renderer.appContainer.id).toBe('app');
  });

  test('renders empty state when no habits exist', () => {
    renderer.renderHabitList([]);

    expect(document.querySelector('.alert')).toBeTruthy();
    expect(document.querySelector('#habit-form')).toBeTruthy();
  });

  test('renders habit cards when habits exist', () => {
    renderer.renderHabitList([
      {
        id: 'habit-1',
        name: 'Exercise',
        entries: [],
        isCompleteToday: false,
        streak: 0,
      },
    ]);

    expect(document.querySelector('.card')).toBeTruthy();
    expect(document.querySelector('[data-action="toggle-complete"]')).toBeTruthy();
  });

  test('renders weekly calendar with habit rows', () => {
    renderer.renderHabitList([
      {
        id: 'habit-1',
        name: 'Exercise',
        entries: [],
        isCompleteToday: false,
        streak: 0,
      },
    ]);
    renderer.renderWeeklyCalendar([
      {
        id: 'habit-1',
        name: 'Exercise',
        entries: [],
      },
    ], new Date());

    expect(document.querySelector('table')).toBeTruthy();
  });
});
