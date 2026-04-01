# Design Document: Women's Habit Tracker

## Overview

The Women's Habit Tracker is a client-side web application built with vanilla JavaScript, HTML, and Bootstrap CSS. The application enables users to create, track, and visualize daily habits through an intuitive interface with persistent local storage.

The system follows a simple Model-View-Controller (MVC) pattern where:
- **Model**: Manages habit data structures and business logic
- **View**: Handles DOM manipulation and user interface rendering
- **Controller**: Coordinates user interactions and updates between model and view
- **Storage**: Provides persistence layer using browser localStorage API

The application is entirely client-side with no backend server, making it lightweight, fast, and privacy-focused since all data remains on the user's device.

## Architecture

### High-Level Architecture

```mermaid
graph TD
    A[User Interface] --> B[Controller]
    B --> C[Habit Model]
    B --> D[View Renderer]
    C --> E[Storage Manager]
    E --> F[LocalStorage API]
    D --> A
```

### Component Responsibilities

**HabitModel**
- Maintains the in-memory representation of habits and entries
- Provides methods for CRUD operations on habits
- Calculates derived data (streaks, completion percentages)
- Validates habit data integrity

**ViewController**
- Handles user input events (clicks, form submissions)
- Coordinates between model and view
- Triggers storage operations
- Manages application state

**ViewRenderer**
- Renders habits list to DOM
- Updates visual indicators for completion status
- Renders weekly calendar view
- Displays validation messages and errors

**StorageManager**
- Serializes/deserializes habit data to/from JSON
- Interfaces with localStorage API
- Handles storage errors and quota issues
- Validates data integrity on load

### Data Flow

1. **User Action** → Controller receives event
2. **Controller** → Updates Model
3. **Model** → Notifies Controller of state change
4. **Controller** → Triggers View update
5. **Controller** → Triggers Storage save
6. **View** → Renders updated UI

## Components and Interfaces

### HabitModel

```javascript
class HabitModel {
  constructor()
  
  // Habit CRUD operations
  createHabit(name: string): Habit
  deleteHabit(habitId: string): boolean
  getHabit(habitId: string): Habit | null
  getAllHabits(): Habit[]
  
  // Entry operations
  markComplete(habitId: string, date: Date): void
  markIncomplete(habitId: string, date: Date): void
  isComplete(habitId: string, date: Date): boolean
  
  // Calculations
  calculateStreak(habitId: string): number
  getWeeklyCompletion(habitId: string): CompletionData[]
  getWeeklyPercentage(habitId: string): number
  
  // Data management
  loadData(data: SerializedData): void
  exportData(): SerializedData
}
```

### StorageManager

```javascript
class StorageManager {
  constructor(storageKey: string)
  
  // Storage operations
  save(data: SerializedData): boolean
  load(): SerializedData | null
  clear(): void
  
  // Validation
  isAvailable(): boolean
  hasSpace(): boolean
  validateData(data: any): boolean
}
```

### ViewController

```javascript
class ViewController {
  constructor(model: HabitModel, storage: StorageManager)
  
  // Initialization
  init(): void
  
  // Event handlers
  handleCreateHabit(name: string): void
  handleDeleteHabit(habitId: string): void
  handleToggleComplete(habitId: string, date: Date): void
  
  // View updates
  renderHabitList(): void
  renderWeeklyView(): void
  showError(message: string): void
  showSuccess(message: string): void
}
```

### ViewRenderer

```javascript
class ViewRenderer {
  // Rendering methods
  renderHabit(habit: Habit): HTMLElement
  renderHabitList(habits: Habit[]): void
  renderWeeklyCalendar(habits: Habit[], startDate: Date): void
  renderEmptyState(): void
  
  // UI updates
  updateStreakDisplay(habitId: string, streak: number): void
  updateCompletionStatus(habitId: string, isComplete: boolean): void
  showValidationError(field: string, message: string): void
}
```

## Data Models

### Habit

```javascript
{
  id: string,              // UUID v4
  name: string,            // User-defined habit name (1-100 chars)
  createdAt: string,       // ISO 8601 timestamp
  entries: HabitEntry[]    // Array of completion records
}
```

### HabitEntry

```javascript
{
  date: string,            // ISO 8601 date (YYYY-MM-DD)
  completed: boolean       // Completion status
}
```

### SerializedData

```javascript
{
  version: string,         // Data schema version (e.g., "1.0.0")
  habits: Habit[],         // Array of all habits
  lastModified: string     // ISO 8601 timestamp
}
```

### CompletionData (for weekly view)

```javascript
{
  date: string,            // ISO 8601 date
  completed: boolean,      // Completion status
  dayOfWeek: string        // "Mon", "Tue", etc.
}
```

### Validation Rules

- **Habit name**: Required, 1-100 characters, trimmed
- **Habit ID**: UUID v4 format
- **Date**: ISO 8601 format (YYYY-MM-DD)
- **Entries**: No duplicate dates per habit
- **Storage version**: Semantic versioning format

### Streak Calculation Logic

A streak is the count of consecutive days (including today) where a habit was marked complete:

1. Start from today and count backwards
2. Increment counter for each consecutive completed day
3. Stop at first incomplete day or when no more entries exist
4. Return the count

Example:
- Today (complete), Yesterday (complete), 2 days ago (incomplete) → Streak = 2
- Today (incomplete) → Streak = 0
- Today (complete), Yesterday (complete), 2 days ago (complete) → Streak = 3


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Habit Creation Adds to List

*For any* valid habit name (non-empty, trimmed, 1-100 characters), creating a habit should result in that habit appearing in the habit list with a unique ID.

**Validates: Requirements 1.2**

### Property 2: Invalid Habit Names Rejected

*For any* invalid habit name (empty string, whitespace-only, or exceeding 100 characters), attempting to create a habit should display a validation error and not modify the habit list.

**Validates: Requirements 1.3**

### Property 3: Habit List Display Consistency

*For any* collection of habits in the model, the displayed habit list in the UI should contain exactly the same habits with matching names and IDs.

**Validates: Requirements 1.4**

### Property 4: Habit Deletion Removes from List

*For any* habit in the habit list, deleting that habit should result in it no longer appearing in the habit list.

**Validates: Requirements 1.5**

### Property 5: Cascade Delete of Entries

*For any* habit with any number of associated entries, deleting the habit should remove all of its entries from the system.

**Validates: Requirements 1.6**

### Property 6: Mark Complete/Incomplete Round-Trip

*For any* habit and any date, marking the habit as complete then immediately marking it incomplete should return the habit to its original state with no entry for that date.

**Validates: Requirements 2.2, 2.3**

### Property 7: Completion Status Visual Distinction

*For any* two habits where one is completed for today and one is not, the completed habit should have different visual styling (CSS classes or attributes) than the incomplete habit.

**Validates: Requirements 2.4**

### Property 8: Streak Calculation Correctness

*For any* habit with any pattern of completion entries, the calculated streak should equal the number of consecutive completed days counting backwards from today, resetting to zero if today is incomplete or if any gap exists in the consecutive sequence.

**Validates: Requirements 3.1, 3.3, 3.4, 3.5**

### Property 9: Streak Display Accuracy

*For any* habit, the streak count displayed in the UI should match the calculated streak value from the model.

**Validates: Requirements 3.2**

### Property 10: Weekly View Data Accuracy

*For any* habit and any 7-day period, the weekly calendar view should display the correct completion status for each of the 7 days based on the habit's entries.

**Validates: Requirements 4.2**

### Property 11: Weekly Completion Percentage Calculation

*For any* habit and any 7-day period, the weekly completion percentage should equal (number of completed days / 7) × 100, rounded to the nearest integer.

**Validates: Requirements 4.4**

### Property 12: Weekly View Visual Distinction

*For any* day in the weekly calendar view, completed days should have different visual styling than incomplete days.

**Validates: Requirements 4.3**

### Property 13: Storage Persistence Round-Trip

*For any* collection of habits with entries, saving to storage then loading from storage should produce an equivalent collection with the same habits, IDs, names, and entries.

**Validates: Requirements 5.1, 5.4, 5.5, 5.6**

### Property 14: Storage Update on Completion Change

*For any* habit, marking it complete or incomplete should result in the storage containing the updated entry state when queried immediately after.

**Validates: Requirements 5.2**

### Property 15: Storage Deletion Sync

*For any* habit, deleting the habit should result in that habit no longer existing in storage when queried immediately after.

**Validates: Requirements 5.3**

### Property 16: Interactive Element Touch-Friendly Sizing

*For all* interactive elements (buttons, checkboxes, clickable areas), the computed dimensions should be at least 44×44 pixels to ensure touch-friendly interaction.

**Validates: Requirements 6.5**

### Property 17: Load Failure Graceful Handling

*For any* storage load failure (corrupted data, parse error, or unavailable storage), the application should initialize with an empty habit list and not crash.

**Validates: Requirements 8.3, 8.4**

## Error Handling

### Storage Errors

**Local Storage Unavailable**
- Detection: Check `window.localStorage` availability on initialization
- Response: Display warning banner to user explaining data won't persist
- Fallback: Continue with in-memory storage only
- User Action: Inform user to enable storage or use a different browser

**Local Storage Full (QuotaExceededError)**
- Detection: Catch `QuotaExceededError` during save operations
- Response: Display error message with guidance
- Fallback: Attempt to save only critical data (habits without old entries)
- User Action: Suggest clearing old data or browser storage

**Corrupted Data**
- Detection: JSON parse errors or schema validation failures
- Response: Log error to console, clear corrupted data
- Fallback: Initialize with empty state
- User Action: Notify user that data was reset due to corruption

### Validation Errors

**Invalid Habit Name**
- Detection: Client-side validation before model update
- Response: Display inline error message near input field
- Styling: Red border on input, error text below field
- User Action: Correct the input and resubmit

**Duplicate Habit Names**
- Detection: Check existing habits before creation
- Response: Display warning message (allow but warn)
- User Action: User can proceed or choose different name

### Data Integrity Errors

**Missing Required Fields**
- Detection: Schema validation on data load
- Response: Skip invalid records, log to console
- Fallback: Load valid records only
- User Action: No user action required

**Invalid Date Formats**
- Detection: Date parsing validation
- Response: Skip invalid entries, log to console
- Fallback: Load valid entries only
- User Action: No user action required

### Error Logging Strategy

- Use `console.error()` for critical errors
- Use `console.warn()` for recoverable issues
- Include context: operation, data involved, timestamp
- Never expose sensitive data in logs

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit Tests**: Verify specific examples, edge cases, error conditions, and integration points
- **Property Tests**: Verify universal properties across all possible inputs through randomization

Together, these approaches provide comprehensive coverage where unit tests catch concrete bugs and property tests verify general correctness across the input space.

### Property-Based Testing

**Library Selection**: Use **fast-check** for JavaScript property-based testing

**Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each test must reference its design document property using a comment tag
- Tag format: `// Feature: women-habit-tracker, Property {number}: {property_text}`

**Property Test Implementation**:
- Each correctness property listed above must be implemented as a single property-based test
- Tests should generate random valid inputs (habit names, dates, entry patterns)
- Tests should verify the property holds across all generated inputs
- Tests should use fast-check's built-in generators and combinators

**Example Property Test Structure**:

```javascript
// Feature: women-habit-tracker, Property 1: Habit Creation Adds to List
test('creating habit with valid name adds to list', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
      (habitName) => {
        const model = new HabitModel();
        const initialCount = model.getAllHabits().length;
        const habit = model.createHabit(habitName.trim());
        
        expect(model.getAllHabits().length).toBe(initialCount + 1);
        expect(model.getHabit(habit.id)).toBeTruthy();
        expect(model.getHabit(habit.id).name).toBe(habitName.trim());
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing

**Framework**: Jest for JavaScript unit testing

**Focus Areas**:

1. **Specific Examples**
   - Creating a habit named "Drink Water"
   - Marking a habit complete on a specific date
   - Deleting a habit with 5 entries
   - Loading data with 3 habits from storage

2. **Edge Cases**
   - Empty habit list rendering
   - Habit with zero entries (new habit)
   - Streak calculation with gaps
   - Weekly view spanning month boundaries
   - Storage with maximum data size

3. **Error Conditions**
   - localStorage unavailable (mock)
   - localStorage full (mock QuotaExceededError)
   - Corrupted JSON in storage
   - Invalid date formats in entries
   - Missing required fields in loaded data

4. **Integration Points**
   - Controller coordinating model and view updates
   - Storage manager serialization/deserialization
   - View rendering with Bootstrap components
   - Event handler wiring and delegation

**Example Unit Test**:

```javascript
describe('HabitModel', () => {
  test('empty state message displays when no habits exist', () => {
    const model = new HabitModel();
    const renderer = new ViewRenderer();
    
    renderer.renderHabitList(model.getAllHabits());
    
    const emptyMessage = document.querySelector('.empty-state-message');
    expect(emptyMessage).toBeTruthy();
    expect(emptyMessage.textContent).toContain('create your first habit');
  });
  
  test('deleting habit with entries removes all entries', () => {
    const model = new HabitModel();
    const habit = model.createHabit('Exercise');
    
    model.markComplete(habit.id, new Date('2024-01-01'));
    model.markComplete(habit.id, new Date('2024-01-02'));
    model.markComplete(habit.id, new Date('2024-01-03'));
    
    model.deleteHabit(habit.id);
    
    expect(model.getHabit(habit.id)).toBeNull();
    // Verify entries are also gone by checking internal state
  });
});
```

### Test Coverage Goals

- **Line Coverage**: Minimum 80%
- **Branch Coverage**: Minimum 75%
- **Function Coverage**: Minimum 90%
- **Property Coverage**: 100% of correctness properties must have corresponding tests

### Testing Tools

- **Test Runner**: Jest
- **Property Testing**: fast-check
- **DOM Testing**: @testing-library/dom or jsdom
- **Coverage**: Jest built-in coverage (istanbul)
- **Mocking**: Jest mocking for localStorage API

### Continuous Testing

- Run unit tests on every code change
- Run property tests before commits
- Include both test suites in CI/CD pipeline
- Generate coverage reports for each test run
