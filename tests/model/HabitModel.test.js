/**
 * Unit tests for HabitModel
 */

import { HabitModel } from '../../js/model/HabitModel.js';

describe('HabitModel', () => {
  let model;

  beforeEach(() => {
    model = new HabitModel();
  });

  describe('Task 2.1: Constructor and State Management', () => {
    test('initializes with empty habits array', () => {
      expect(model.getAllHabits()).toEqual([]);
    });

    test('getAllHabits returns a copy of habits array', () => {
      const habits1 = model.getAllHabits();
      const habits2 = model.getAllHabits();
      
      // Should return different array instances (defensive copy)
      expect(habits1).not.toBe(habits2);
      expect(habits1).toEqual(habits2);
    });

    test('modifying returned habits array does not affect internal state', () => {
      const habits = model.getAllHabits();
      habits.push({ id: 'test', name: 'Test Habit' });
      
      // Internal state should remain unchanged
      expect(model.getAllHabits()).toEqual([]);
    });

    test('constructor initializes habits as an array', () => {
      expect(Array.isArray(model.getAllHabits())).toBe(true);
    });
  });

  describe('Task 2.2: Habit CRUD Operations', () => {
    describe('createHabit', () => {
      test('creates habit with valid name', () => {
        const habit = model.createHabit('Drink Water');
        
        expect(habit).toBeDefined();
        expect(habit.name).toBe('Drink Water');
        expect(habit.id).toBeDefined();
        expect(habit.createdAt).toBeDefined();
        expect(habit.entries).toEqual([]);
      });

      test('trims whitespace from habit name', () => {
        const habit = model.createHabit('  Exercise  ');
        
        expect(habit.name).toBe('Exercise');
      });

      test('generates unique UUID v4 for habit ID', () => {
        const habit1 = model.createHabit('Habit 1');
        const habit2 = model.createHabit('Habit 2');
        
        expect(habit1.id).not.toBe(habit2.id);
        // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
        expect(habit1.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      });

      test('creates habit with ISO 8601 timestamp', () => {
        const beforeCreate = new Date().toISOString();
        const habit = model.createHabit('Test Habit');
        const afterCreate = new Date().toISOString();
        
        expect(habit.createdAt).toBeDefined();
        expect(habit.createdAt >= beforeCreate).toBe(true);
        expect(habit.createdAt <= afterCreate).toBe(true);
        // ISO 8601 format check
        expect(habit.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      });

      test('adds created habit to habits list', () => {
        const habit = model.createHabit('New Habit');
        const allHabits = model.getAllHabits();
        
        expect(allHabits).toHaveLength(1);
        expect(allHabits[0]).toEqual(habit);
      });

      test('throws error for empty habit name', () => {
        expect(() => model.createHabit('')).toThrow('Habit name cannot be empty');
      });

      test('throws error for whitespace-only habit name', () => {
        expect(() => model.createHabit('   ')).toThrow('Habit name cannot be empty');
      });

      test('throws error for habit name exceeding 100 characters', () => {
        const longName = 'a'.repeat(101);
        expect(() => model.createHabit(longName)).toThrow('Habit name cannot exceed 100 characters');
      });

      test('accepts habit name with exactly 100 characters', () => {
        const maxName = 'a'.repeat(100);
        const habit = model.createHabit(maxName);
        
        expect(habit.name).toBe(maxName);
        expect(habit.name.length).toBe(100);
      });

      test('accepts habit name with 1 character', () => {
        const habit = model.createHabit('a');
        
        expect(habit.name).toBe('a');
      });
    });

    describe('deleteHabit', () => {
      test('deletes existing habit by ID', () => {
        const habit = model.createHabit('Test Habit');
        const result = model.deleteHabit(habit.id);
        
        expect(result).toBe(true);
        expect(model.getAllHabits()).toHaveLength(0);
      });

      test('returns false for non-existent habit ID', () => {
        const result = model.deleteHabit('non-existent-id');
        
        expect(result).toBe(false);
      });

      test('removes correct habit when multiple habits exist', () => {
        const habit1 = model.createHabit('Habit 1');
        const habit2 = model.createHabit('Habit 2');
        const habit3 = model.createHabit('Habit 3');
        
        model.deleteHabit(habit2.id);
        const remaining = model.getAllHabits();
        
        expect(remaining).toHaveLength(2);
        expect(remaining[0].id).toBe(habit1.id);
        expect(remaining[1].id).toBe(habit3.id);
      });

      test('does not affect other habits when deleting', () => {
        const habit1 = model.createHabit('Keep This');
        const habit2 = model.createHabit('Delete This');
        
        model.deleteHabit(habit2.id);
        
        expect(model.getHabit(habit1.id)).toEqual(habit1);
      });
    });

    describe('getHabit', () => {
      test('returns habit by ID', () => {
        const habit = model.createHabit('Test Habit');
        const retrieved = model.getHabit(habit.id);
        
        expect(retrieved).toEqual(habit);
      });

      test('returns null for non-existent habit ID', () => {
        const retrieved = model.getHabit('non-existent-id');
        
        expect(retrieved).toBeNull();
      });

      test('returns correct habit when multiple habits exist', () => {
        const habit1 = model.createHabit('Habit 1');
        const habit2 = model.createHabit('Habit 2');
        const habit3 = model.createHabit('Habit 3');
        
        expect(model.getHabit(habit2.id)).toEqual(habit2);
      });

      test('returns null after habit is deleted', () => {
        const habit = model.createHabit('Test Habit');
        model.deleteHabit(habit.id);
        
        expect(model.getHabit(habit.id)).toBeNull();
      });
    });

    describe('Integration: CRUD operations', () => {
      test('can create, retrieve, and delete multiple habits', () => {
        // Create
        const habit1 = model.createHabit('Morning Meditation');
        const habit2 = model.createHabit('Evening Walk');
        
        // Retrieve
        expect(model.getAllHabits()).toHaveLength(2);
        expect(model.getHabit(habit1.id)).toEqual(habit1);
        expect(model.getHabit(habit2.id)).toEqual(habit2);
        
        // Delete
        model.deleteHabit(habit1.id);
        expect(model.getAllHabits()).toHaveLength(1);
        expect(model.getHabit(habit1.id)).toBeNull();
        expect(model.getHabit(habit2.id)).toEqual(habit2);
      });
    });
  });

  describe('Task 3.1: Entry Operations', () => {
    describe('markComplete', () => {
      test('marks habit as complete for specific date', () => {
        const habit = model.createHabit('Exercise');
        const date = new Date('2024-01-15');
        
        model.markComplete(habit.id, date);
        
        expect(model.isComplete(habit.id, date)).toBe(true);
      });

      test('creates entry with ISO 8601 date format', () => {
        const habit = model.createHabit('Meditation');
        const date = new Date('2024-01-15');
        
        model.markComplete(habit.id, date);
        
        const retrievedHabit = model.getHabit(habit.id);
        expect(retrievedHabit.entries).toHaveLength(1);
        expect(retrievedHabit.entries[0].date).toBe('2024-01-15');
        expect(retrievedHabit.entries[0].completed).toBe(true);
      });

      test('does not create duplicate entries for same date', () => {
        const habit = model.createHabit('Reading');
        const date = new Date('2024-01-15');
        
        model.markComplete(habit.id, date);
        model.markComplete(habit.id, date);
        
        const retrievedHabit = model.getHabit(habit.id);
        expect(retrievedHabit.entries).toHaveLength(1);
      });

      test('can mark multiple different dates as complete', () => {
        const habit = model.createHabit('Yoga');
        const date1 = new Date('2024-01-15');
        const date2 = new Date('2024-01-16');
        const date3 = new Date('2024-01-17');
        
        model.markComplete(habit.id, date1);
        model.markComplete(habit.id, date2);
        model.markComplete(habit.id, date3);
        
        const retrievedHabit = model.getHabit(habit.id);
        expect(retrievedHabit.entries).toHaveLength(3);
        expect(model.isComplete(habit.id, date1)).toBe(true);
        expect(model.isComplete(habit.id, date2)).toBe(true);
        expect(model.isComplete(habit.id, date3)).toBe(true);
      });

      test('throws error for non-existent habit', () => {
        const date = new Date('2024-01-15');
        
        expect(() => model.markComplete('non-existent-id', date)).toThrow('Habit not found');
      });

      test('handles dates with different times on same day', () => {
        const habit = model.createHabit('Water');
        const morning = new Date('2024-01-15T08:00:00');
        const evening = new Date('2024-01-15T20:00:00');
        
        model.markComplete(habit.id, morning);
        model.markComplete(habit.id, evening);
        
        const retrievedHabit = model.getHabit(habit.id);
        // Should only have one entry since it's the same date
        expect(retrievedHabit.entries).toHaveLength(1);
        expect(retrievedHabit.entries[0].date).toBe('2024-01-15');
      });
    });

    describe('markIncomplete', () => {
      test('removes entry for specific date', () => {
        const habit = model.createHabit('Exercise');
        const date = new Date('2024-01-15');
        
        model.markComplete(habit.id, date);
        expect(model.isComplete(habit.id, date)).toBe(true);
        
        model.markIncomplete(habit.id, date);
        expect(model.isComplete(habit.id, date)).toBe(false);
      });

      test('removes correct entry when multiple dates exist', () => {
        const habit = model.createHabit('Reading');
        const date1 = new Date('2024-01-15');
        const date2 = new Date('2024-01-16');
        const date3 = new Date('2024-01-17');
        
        model.markComplete(habit.id, date1);
        model.markComplete(habit.id, date2);
        model.markComplete(habit.id, date3);
        
        model.markIncomplete(habit.id, date2);
        
        expect(model.isComplete(habit.id, date1)).toBe(true);
        expect(model.isComplete(habit.id, date2)).toBe(false);
        expect(model.isComplete(habit.id, date3)).toBe(true);
        
        const retrievedHabit = model.getHabit(habit.id);
        expect(retrievedHabit.entries).toHaveLength(2);
      });

      test('does nothing if entry does not exist', () => {
        const habit = model.createHabit('Meditation');
        const date = new Date('2024-01-15');
        
        // Should not throw error
        model.markIncomplete(habit.id, date);
        
        expect(model.isComplete(habit.id, date)).toBe(false);
      });

      test('throws error for non-existent habit', () => {
        const date = new Date('2024-01-15');
        
        expect(() => model.markIncomplete('non-existent-id', date)).toThrow('Habit not found');
      });
    });

    describe('isComplete', () => {
      test('returns true for completed habit on specific date', () => {
        const habit = model.createHabit('Exercise');
        const date = new Date('2024-01-15');
        
        model.markComplete(habit.id, date);
        
        expect(model.isComplete(habit.id, date)).toBe(true);
      });

      test('returns false for incomplete habit on specific date', () => {
        const habit = model.createHabit('Exercise');
        const date = new Date('2024-01-15');
        
        expect(model.isComplete(habit.id, date)).toBe(false);
      });

      test('returns false for non-existent habit', () => {
        const date = new Date('2024-01-15');
        
        expect(model.isComplete('non-existent-id', date)).toBe(false);
      });

      test('returns correct status for different dates', () => {
        const habit = model.createHabit('Reading');
        const date1 = new Date('2024-01-15');
        const date2 = new Date('2024-01-16');
        
        model.markComplete(habit.id, date1);
        
        expect(model.isComplete(habit.id, date1)).toBe(true);
        expect(model.isComplete(habit.id, date2)).toBe(false);
      });
    });

    describe('Integration: Mark complete/incomplete round-trip', () => {
      test('marking complete then incomplete returns to original state', () => {
        const habit = model.createHabit('Yoga');
        const date = new Date('2024-01-15');
        
        // Initial state: no entries
        expect(model.isComplete(habit.id, date)).toBe(false);
        expect(model.getHabit(habit.id).entries).toHaveLength(0);
        
        // Mark complete
        model.markComplete(habit.id, date);
        expect(model.isComplete(habit.id, date)).toBe(true);
        expect(model.getHabit(habit.id).entries).toHaveLength(1);
        
        // Mark incomplete
        model.markIncomplete(habit.id, date);
        expect(model.isComplete(habit.id, date)).toBe(false);
        expect(model.getHabit(habit.id).entries).toHaveLength(0);
      });

      test('multiple complete/incomplete cycles work correctly', () => {
        const habit = model.createHabit('Water');
        const date = new Date('2024-01-15');
        
        model.markComplete(habit.id, date);
        model.markIncomplete(habit.id, date);
        model.markComplete(habit.id, date);
        model.markIncomplete(habit.id, date);
        model.markComplete(habit.id, date);
        
        expect(model.isComplete(habit.id, date)).toBe(true);
        expect(model.getHabit(habit.id).entries).toHaveLength(1);
      });
    });

    describe('Edge Cases: Date handling', () => {
      test('handles dates at month boundaries', () => {
        const habit = model.createHabit('Exercise');
        const endOfMonth = new Date('2024-01-31');
        const startOfMonth = new Date('2024-02-01');
        
        model.markComplete(habit.id, endOfMonth);
        model.markComplete(habit.id, startOfMonth);
        
        expect(model.isComplete(habit.id, endOfMonth)).toBe(true);
        expect(model.isComplete(habit.id, startOfMonth)).toBe(true);
        expect(model.getHabit(habit.id).entries).toHaveLength(2);
      });

      test('handles dates at year boundaries', () => {
        const habit = model.createHabit('Reading');
        const endOfYear = new Date('2023-12-31');
        const startOfYear = new Date('2024-01-01');
        
        model.markComplete(habit.id, endOfYear);
        model.markComplete(habit.id, startOfYear);
        
        expect(model.isComplete(habit.id, endOfYear)).toBe(true);
        expect(model.isComplete(habit.id, startOfYear)).toBe(true);
        expect(model.getHabit(habit.id).entries).toHaveLength(2);
      });

      test('handles leap year dates', () => {
        const habit = model.createHabit('Meditation');
        const leapDay = new Date('2024-02-29');
        
        model.markComplete(habit.id, leapDay);
        
        expect(model.isComplete(habit.id, leapDay)).toBe(true);
        expect(model.getHabit(habit.id).entries[0].date).toBe('2024-02-29');
      });
    });

    describe('Task 5.1: Weekly Completion Methods', () => {
    describe('getWeeklyCompletion', () => {
      test('returns array of 7 CompletionData objects', () => {
        const habit = model.createHabit('Exercise');
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        expect(weeklyData).toHaveLength(7);
        expect(weeklyData[0]).toHaveProperty('date');
        expect(weeklyData[0]).toHaveProperty('completed');
        expect(weeklyData[0]).toHaveProperty('dayOfWeek');
      });

      test('returns last 7 days including today', () => {
        const habit = model.createHabit('Reading');
        const today = new Date();
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        // Last element should be today
        const lastDay = weeklyData[6];
        const todayStr = model._formatDate(today);
        expect(lastDay.date).toBe(todayStr);
      });

      test('returns correct completion status for each day', () => {
        const habit = model.createHabit('Meditation');
        const today = new Date();
        
        // Mark today and 2 days ago as complete
        model.markComplete(habit.id, today);
        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(today.getDate() - 2);
        model.markComplete(habit.id, twoDaysAgo);
        
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        // Today (last element) should be completed
        expect(weeklyData[6].completed).toBe(true);
        // 2 days ago (5th element) should be completed
        expect(weeklyData[4].completed).toBe(true);
        // Other days should be incomplete
        expect(weeklyData[0].completed).toBe(false);
        expect(weeklyData[1].completed).toBe(false);
        expect(weeklyData[2].completed).toBe(false);
        expect(weeklyData[3].completed).toBe(false);
        expect(weeklyData[5].completed).toBe(false);
      });

      test('returns correct day of week labels', () => {
        const habit = model.createHabit('Yoga');
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        const validDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        weeklyData.forEach(day => {
          expect(validDays).toContain(day.dayOfWeek);
        });
      });

      test('returns all incomplete for habit with no entries', () => {
        const habit = model.createHabit('Water');
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        weeklyData.forEach(day => {
          expect(day.completed).toBe(false);
        });
      });

      test('throws error for non-existent habit', () => {
        expect(() => model.getWeeklyCompletion('non-existent-id')).toThrow('Habit not found');
      });

      test('returns dates in chronological order (oldest to newest)', () => {
        const habit = model.createHabit('Exercise');
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        // Verify dates are in ascending order
        for (let i = 1; i < weeklyData.length; i++) {
          const prevDate = new Date(weeklyData[i - 1].date);
          const currDate = new Date(weeklyData[i].date);
          expect(currDate.getTime()).toBeGreaterThan(prevDate.getTime());
        }
      });

      test('handles week spanning month boundaries', () => {
        const habit = model.createHabit('Reading');
        const weeklyData = model.getWeeklyCompletion(habit.id);
        
        // Should have 7 entries regardless of month boundaries
        expect(weeklyData).toHaveLength(7);
        
        // All dates should be valid ISO 8601 format
        weeklyData.forEach(day => {
          expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        });
      });
    });

    describe('getWeeklyPercentage', () => {
      test('returns 0 for habit with no completions', () => {
        const habit = model.createHabit('Exercise');
        const percentage = model.getWeeklyPercentage(habit.id);
        
        expect(percentage).toBe(0);
      });

      test('returns 100 for habit completed all 7 days', () => {
        const habit = model.createHabit('Water');
        const today = new Date();
        
        // Mark all 7 days as complete
        for (let i = 0; i < 7; i++) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          model.markComplete(habit.id, date);
        }
        
        const percentage = model.getWeeklyPercentage(habit.id);
        expect(percentage).toBe(100);
      });

      test('calculates correct percentage for partial completion', () => {
        const habit = model.createHabit('Meditation');
        const today = new Date();
        
        // Mark 3 out of 7 days as complete
        model.markComplete(habit.id, today);
        const oneDayAgo = new Date(today);
        oneDayAgo.setDate(today.getDate() - 1);
        model.markComplete(habit.id, oneDayAgo);
        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(today.getDate() - 2);
        model.markComplete(habit.id, twoDaysAgo);
        
        const percentage = model.getWeeklyPercentage(habit.id);
        // 3/7 * 100 = 42.857... should round to 43
        expect(percentage).toBe(43);
      });

      test('rounds percentage to nearest integer', () => {
        const habit = model.createHabit('Reading');
        const today = new Date();
        
        // Mark 1 out of 7 days as complete
        model.markComplete(habit.id, today);
        
        const percentage = model.getWeeklyPercentage(habit.id);
        // 1/7 * 100 = 14.285... should round to 14
        expect(percentage).toBe(14);
      });

      test('calculates 50% for 3.5 days (rounds correctly)', () => {
        const habit = model.createHabit('Yoga');
        const today = new Date();
        
        // Mark 4 out of 7 days as complete
        for (let i = 0; i < 4; i++) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          model.markComplete(habit.id, date);
        }
        
        const percentage = model.getWeeklyPercentage(habit.id);
        // 4/7 * 100 = 57.142... should round to 57
        expect(percentage).toBe(57);
      });

      test('throws error for non-existent habit', () => {
        expect(() => model.getWeeklyPercentage('non-existent-id')).toThrow('Habit not found');
      });

      test('calculates percentage based on last 7 days only', () => {
        const habit = model.createHabit('Exercise');
        const today = new Date();
        
        // Mark today and 8 days ago as complete
        model.markComplete(habit.id, today);
        const eightDaysAgo = new Date(today);
        eightDaysAgo.setDate(today.getDate() - 8);
        model.markComplete(habit.id, eightDaysAgo);
        
        const percentage = model.getWeeklyPercentage(habit.id);
        // Only today counts in the last 7 days, so 1/7 * 100 = 14.285... rounds to 14
        expect(percentage).toBe(14);
      });
    });

    describe('Integration: Weekly completion and percentage', () => {
      test('percentage matches completion data', () => {
        const habit = model.createHabit('Water');
        const today = new Date();
        
        // Mark 5 out of 7 days as complete
        for (let i = 0; i < 5; i++) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);
          model.markComplete(habit.id, date);
        }
        
        const weeklyData = model.getWeeklyCompletion(habit.id);
        const completedCount = weeklyData.filter(day => day.completed).length;
        const percentage = model.getWeeklyPercentage(habit.id);
        
        expect(completedCount).toBe(5);
        expect(percentage).toBe(Math.round((5 / 7) * 100));
      });

      test('updating completion updates both weekly data and percentage', () => {
        const habit = model.createHabit('Reading');
        const today = new Date();
        
        // Initial state: no completions
        let percentage = model.getWeeklyPercentage(habit.id);
        expect(percentage).toBe(0);
        
        // Mark today as complete
        model.markComplete(habit.id, today);
        percentage = model.getWeeklyPercentage(habit.id);
        expect(percentage).toBe(14); // 1/7 * 100 = 14.285... rounds to 14
        
        // Mark yesterday as complete
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        model.markComplete(habit.id, yesterday);
        percentage = model.getWeeklyPercentage(habit.id);
        expect(percentage).toBe(29); // 2/7 * 100 = 28.571... rounds to 29
      });
    });

    describe('Task 7.1: Persistence and Model Serialization', () => {
      test('exportData returns serializable model state', () => {
        const habit = model.createHabit('Gratitude');
        const today = new Date();
        model.markComplete(habit.id, today);

        const exported = model.exportData();

        expect(exported).toEqual({
          habits: [
            {
              id: habit.id,
              name: habit.name,
              createdAt: habit.createdAt,
              entries: [{ date: today.toISOString().slice(0, 10), completed: true }],
            },
          ],
        });
      });

      test('loadData restores model state from exported data', () => {
        const habit = model.createHabit('Journaling');
        const date = new Date('2024-10-10');
        model.markComplete(habit.id, date);

        const exported = model.exportData();
        const restored = new HabitModel();
        restored.loadData(exported);

        expect(restored.getAllHabits()).toHaveLength(1);
        expect(restored.getHabit(habit.id)).toEqual(expect.objectContaining({
          id: habit.id,
          name: habit.name,
        }));
        expect(restored.isComplete(habit.id, date)).toBe(true);
      });

      test('loadData throws for invalid serialized data', () => {
        expect(() => model.loadData({})).toThrow('Invalid habit data');
      });
    });
  });
});
});
