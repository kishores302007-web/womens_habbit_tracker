# Women's Habit Tracker

A web-based application designed to help women track daily habits, build positive routines, and visualize their progress over time.

## Features

- Create and manage daily habits
- Track habit completion with visual indicators
- View habit streaks to stay motivated
- Weekly progress calendar view
- Persistent local storage (data stays on your device)
- Responsive design for mobile, tablet, and desktop

## Technology Stack

- **Frontend**: Vanilla JavaScript (ES6 modules)
- **UI Framework**: Bootstrap 5
- **Storage**: Browser localStorage API
- **Testing**: Jest + fast-check (property-based testing)

## Project Structure

```
women-habit-tracker/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # Custom styles
├── js/
│   ├── app.js              # Application entry point
│   ├── model/
│   │   └── HabitModel.js   # Data model
│   ├── storage/
│   │   └── StorageManager.js # Storage layer
│   ├── controller/
│   │   └── ViewController.js # Controller logic
│   └── view/
│       └── ViewRenderer.js  # View rendering
├── tests/
│   ├── model/              # Model unit tests
│   ├── storage/            # Storage unit tests
│   ├── controller/         # Controller unit tests
│   ├── view/               # View unit tests
│   └── properties/         # Property-based tests
├── package.json
└── jest.config.js
```

## Getting Started

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

### Running the Application

Simply open `index.html` in a modern web browser. No build step required!

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Development

The application follows an MVC (Model-View-Controller) architecture:

- **Model** (`HabitModel`): Manages habit data and business logic
- **View** (`ViewRenderer`): Handles DOM manipulation and rendering
- **Controller** (`ViewController`): Coordinates user interactions
- **Storage** (`StorageManager`): Handles data persistence

## Testing Strategy

The project uses a dual testing approach:

- **Unit Tests**: Verify specific examples, edge cases, and error conditions
- **Property-Based Tests**: Verify universal properties across all possible inputs using fast-check

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Requires localStorage support

## License

MIT
"# womens_habbit_tracker" 
