/**
 * ViewRenderer - Handles DOM manipulation and UI rendering
 * 
 * Provides methods to render habits, weekly calendar,
 * and update visual indicators.
 */

export class ViewRenderer {
    constructor() {
        this.appContainer = document.getElementById('app') || document.body;
    }

    /**
     * Render a single habit element
     * @param {Object} habit - The habit object
     * @returns {HTMLElement} The habit element
     */
    renderHabit(habit) {
        const card = document.createElement('div');
        card.className = 'card mb-3';
        card.dataset.habitId = habit.id;

        const body = document.createElement('div');
        body.className = 'card-body d-flex flex-column flex-sm-row justify-content-between align-items-start gap-3';

        const metadata = document.createElement('div');
        metadata.className = 'me-3';

        const title = document.createElement('h5');
        title.className = 'card-title mb-2';
        title.textContent = habit.name;

        const streakBadge = document.createElement('span');
        streakBadge.className = 'badge bg-info text-dark habit-streak';
        streakBadge.dataset.habitId = habit.id;
        streakBadge.textContent = `Streak: ${habit.streak ?? 0}`;

        metadata.append(title, streakBadge);

        if (typeof habit.weeklyCompletion === 'number') {
            const completionTag = document.createElement('span');
            completionTag.className = 'progress-pill';
            completionTag.textContent = `${habit.weeklyCompletion}% last 7 days`;
            metadata.appendChild(completionTag);
        }

        const controls = document.createElement('div');
        controls.className = 'd-flex flex-wrap gap-2 align-items-center';

        const toggleButton = document.createElement('button');
        toggleButton.type = 'button';
        toggleButton.className = habit.isCompleteToday
            ? 'btn btn-success btn-sm habit-complete-toggle'
            : 'btn btn-outline-secondary btn-sm habit-complete-toggle';
        toggleButton.dataset.action = 'toggle-complete';
        toggleButton.dataset.habitId = habit.id;
        toggleButton.dataset.date = new Date().toISOString().slice(0, 10);
        toggleButton.innerHTML = habit.isCompleteToday
            ? '<i class="bi bi-check-circle-fill me-1"></i>Completed Today'
            : '<i class="bi bi-circle me-1"></i>Mark Complete';

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'btn btn-outline-danger btn-sm';
        deleteButton.dataset.action = 'delete-habit';
        deleteButton.dataset.habitId = habit.id;
        deleteButton.innerHTML = '<i class="bi bi-trash-fill"></i> Delete';

        controls.append(toggleButton, deleteButton);
        body.append(metadata, controls);
        card.append(body);

        return card;
    }

    /**
     * Render the complete habit list
     * @param {Array} habits - Array of habits
     */
    renderHabitList(habits) {
        this.appContainer.innerHTML = '';

        const summary = this.renderSummaryCards({
            totalHabits: habits.length,
            completedToday: habits.filter((habit) => habit.isCompleteToday).length,
            averageStreak: habits.length
                ? Math.round(habits.reduce((sum, habit) => sum + habit.streak, 0) / habits.length)
                : 0,
            weeklyConsistency: habits.length
                ? Math.round(habits.reduce((sum, habit) => sum + (habit.weeklyCompletion ?? 0), 0) / habits.length)
                : 0,
        });

        this.appContainer.appendChild(summary);

        const form = document.createElement('form');
        form.id = 'habit-form';
        form.className = 'mb-4';

        const formRow = document.createElement('div');
        formRow.className = 'row g-2 align-items-center';

        const inputCol = document.createElement('div');
        inputCol.className = 'col-sm-8';

        const input = document.createElement('input');
        input.type = 'text';
        input.name = 'habitName';
        input.className = 'form-control';
        input.placeholder = 'Enter a new habit';
        input.required = true;

        inputCol.appendChild(input);

        const buttonCol = document.createElement('div');
        buttonCol.className = 'col-sm-4 d-grid';

        const addButton = document.createElement('button');
        addButton.type = 'submit';
        addButton.className = 'btn btn-primary';
        addButton.textContent = 'Create Habit';

        buttonCol.appendChild(addButton);
        formRow.append(inputCol, buttonCol);
        form.appendChild(formRow);

        this.appContainer.appendChild(form);

        const listContainer = document.createElement('div');
        listContainer.id = 'habit-list';

        if (habits.length === 0) {
            const empty = this.renderEmptyState();
            listContainer.appendChild(empty);
        } else {
            habits.forEach((habit) => {
                listContainer.appendChild(this.renderHabit(habit));
            });
        }

        this.appContainer.appendChild(listContainer);

        const suggestionsWrapper = document.createElement('div');
        suggestionsWrapper.id = 'food-suggestions-wrapper';
        this.appContainer.appendChild(suggestionsWrapper);

        const weekHeader = document.createElement('div');
        weekHeader.id = 'weekly-calendar-wrapper';
        this.appContainer.appendChild(weekHeader);
    }

    /**
     * Render food suggestions into the application
     * @param {string[]} suggestions - List of suggested foods
     */
    renderFoodSuggestions(suggestions) {
        const wrapper = document.getElementById('food-suggestions-wrapper');
        if (!wrapper) {
            return;
        }

        wrapper.innerHTML = '';

        const card = document.createElement('div');
        card.className = 'card mt-3';

        const header = document.createElement('div');
        header.className = 'card-header';
        header.textContent = 'Food Suggestions';

        const list = document.createElement('ul');
        list.className = 'list-group list-group-flush';

        if (!Array.isArray(suggestions) || suggestions.length === 0) {
            const item = document.createElement('li');
            item.className = 'list-group-item text-muted';
            item.textContent = 'Add habits to get personalized, healthy food ideas.';
            list.appendChild(item);
        } else {
            suggestions.forEach((text) => {
                const item = document.createElement('li');
                item.className = 'list-group-item d-flex align-items-center gap-2';
                item.innerHTML = `🍽️ <span>${text}</span>`;
                list.appendChild(item);
            });
        }

        card.append(header, list);
        wrapper.appendChild(card);
    }

    /**
     * Render the weekly calendar view
     * @param {Array} habits - Array of habits
     * @param {Date} startDate - Start date for the week
     */
    renderWeeklyCalendar(habits, startDate) {
        const wrapper = document.getElementById('weekly-calendar-wrapper');
        if (!wrapper) {
            return;
        }

        wrapper.innerHTML = '';

        const todayStr = new Date().toISOString().slice(0, 10);

        const title = document.createElement('div');
        title.className = 'd-flex justify-content-between align-items-center mb-3';
        title.innerHTML = `
            <h2 class="h5 mb-0">Weekly Progress</h2>
            <small class="text-muted">Last 7 days</small>
        `;

        wrapper.appendChild(title);

        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-responsive';

        const table = document.createElement('table');
        table.className = 'table table-bordered align-middle mb-0';

        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        headerRow.innerHTML = '<th>Habit</th>';

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const days = [];

        for (let i = 6; i >= 0; i -= 1) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() - i);
            const dateStr = date.toISOString().slice(0, 10);

            days.push({ date, dateStr, label: dayNames[date.getDay()] });
            const th = document.createElement('th');
            th.textContent = `${dayNames[date.getDay()]} ${date.getDate()}`;
            headerRow.appendChild(th);
        }

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement('tbody');

        habits.forEach((habit) => {
            const row = document.createElement('tr');
            const titleCell = document.createElement('td');
            titleCell.textContent = habit.name;
            row.appendChild(titleCell);

            const entries = new Set(habit.entries.filter((entry) => entry.completed).map((entry) => entry.date));

            days.forEach((day) => {
                const cell = document.createElement('td');
                const completed = entries.has(day.dateStr);
                cell.className = completed ? 'bg-success text-white text-center' : 'bg-light text-center';
                if (day.dateStr === todayStr) {
                    cell.classList.add('today-cell');
                }
                cell.textContent = completed ? '✓' : '—';
                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

        table.appendChild(tbody);
        tableWrapper.appendChild(table);
        wrapper.appendChild(tableWrapper);
    }

    /**
     * Render empty state message
     */
    renderEmptyState() {
        const emptyState = document.createElement('div');
        emptyState.className = 'alert alert-secondary text-center px-4 py-4 rounded-4';
        emptyState.innerHTML = `
            <div class="mb-3">
                <i class="bi bi-heart-fill" style="font-size: 2.5rem; color: #c37f8a;"></i>
            </div>
            <div class="fw-semibold">No habits yet</div>
            <div class="text-muted">Create your first habit and begin tracking small wins every day.</div>
        `;
        return emptyState;
    }

    /**
     * Update streak display for a habit
     * @param {string} habitId - The habit ID
     * @param {number} streak - The streak count
     */
    updateStreakDisplay(habitId, streak) {
        const streakBadge = this.appContainer.querySelector(`.habit-streak[data-habit-id="${habitId}"]`);
        if (streakBadge) {
            streakBadge.textContent = `Streak: ${streak}`;
        }
    }

    /**
     * Update completion status visual
     * @param {string} habitId - The habit ID
     * @param {boolean} isComplete - Completion status
     */
    updateCompletionStatus(habitId, isComplete) {
        const toggleButton = this.appContainer.querySelector(`.habit-complete-toggle[data-habit-id="${habitId}"]`);
        if (toggleButton) {
            toggleButton.className = isComplete
                ? 'btn btn-success btn-sm habit-complete-toggle'
                : 'btn btn-outline-secondary btn-sm habit-complete-toggle';
            toggleButton.innerHTML = isComplete
                ? '<i class="bi bi-check-circle-fill me-1"></i>Completed Today'
                : '<i class="bi bi-circle me-1"></i>Mark Complete';
        }
    }

    /**
     * Render the dashboard summary cards
     * @param {Object} stats - Summary statistics
     * @returns {HTMLElement} Summary cards element
     */
    renderSummaryCards(stats) {
        const wrapper = document.createElement('div');
        wrapper.className = 'dashboard-grid';

        const items = [
            { title: 'Total Habits', value: stats.totalHabits },
            { title: 'Completed Today', value: stats.completedToday },
            { title: 'Average Streak', value: stats.averageStreak },
            { title: 'Weekly Consistency', value: `${stats.weeklyConsistency}%` },
        ];

        items.forEach((item) => {
            const card = document.createElement('div');
            card.className = 'summary-card';
            card.innerHTML = `
                <h3>${item.title}</h3>
                <p>${item.value}</p>
            `;
            wrapper.appendChild(card);
        });

        return wrapper;
    }

    /**
     * Show validation error
     * @param {string} field - Field name
     * @param {string} message - Error message
     */
    showValidationError(field, message) {
        const input = this.appContainer.querySelector(`[name="${field}"]`);
        if (!input) {
            return;
        }

        input.classList.add('is-invalid');
        let feedback = input.parentElement.querySelector('.invalid-feedback');

        if (!feedback) {
            feedback = document.createElement('div');
            feedback.className = 'invalid-feedback';
            input.parentElement.appendChild(feedback);
        }

        feedback.textContent = message;
    }
}
