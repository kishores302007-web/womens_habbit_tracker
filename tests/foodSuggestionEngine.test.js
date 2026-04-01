/**
 * Unit tests for FoodSuggestionEngine
 */

import fc from 'fast-check';
import { HabitModel } from '../js/model/HabitModel.js';
import { FoodSuggestionEngine } from '../js/foodSuggestionEngine.js';

describe('FoodSuggestionEngine', () => {
  let model;
  let engine;

  beforeEach(() => {
    model = new HabitModel();
    engine = new FoodSuggestionEngine(model);
  });

  test('suggestions generated for workout habit', () => {
    const habit = model.createHabit('Gym workout');

    const suggestions = engine.getSuggestionsForHabit(habit);

    expect(suggestions).toEqual(expect.arrayContaining([
      'Protein shake',
      'Eggs',
      'Grilled chicken',
      'Greek yogurt',
    ]));
  });

  test('suggestions generated for study habit', () => {
    const habit = model.createHabit('Study session');

    const suggestions = engine.getSuggestionsForHabit(habit);

    expect(suggestions).toEqual(expect.arrayContaining([
      'Nuts',
      'Blueberries',
      'Dark chocolate',
      'Green tea',
    ]));
  });

  test('streak bonus foods appear when streak ≥ 3', () => {
    const habit = model.createHabit('Workout');
    const today = new Date();

    for (let i = 0; i < 3; i += 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      model.markComplete(habit.id, date);
    }

    const suggestions = engine.getSuggestionsForHabit(habit);

    expect(suggestions).toEqual(expect.arrayContaining([
      'Smoothie bowl',
      'Avocado toast',
    ]));
  });

  test('empty suggestions when no habits', () => {
    expect(engine.getSuggestions()).toEqual([]);
  });

  test('food suggestions should never return duplicate food items', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 80 }), { minLength: 0, maxLength: 10 }),
        (names) => {
          const randomModel = new HabitModel();
          const randomEngine = new FoodSuggestionEngine(randomModel);

          names.forEach((name) => randomModel.createHabit(name));

          const suggestions = randomEngine.getSuggestions();
          const unique = new Set(suggestions);

          return unique.size === suggestions.length;
        }
      ),
      { numRuns: 100 }
    );
  });
});
