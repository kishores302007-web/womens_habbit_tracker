# Setup Instructions

## PowerShell Execution Policy Issue

If you encounter an error about PowerShell execution policies when running npm commands, you have several options:

### Option 1: Run npm in Command Prompt (Recommended)
Open Command Prompt (cmd.exe) instead of PowerShell and run:
```cmd
npm install
```

### Option 2: Temporarily Bypass PowerShell Policy
Run PowerShell as Administrator and execute:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
npm install
```

### Option 3: Use Node.js Directly
```powershell
node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" install
```

## Installation Steps

1. Navigate to the project directory
2. Install dependencies using one of the methods above
3. Run tests to verify setup:
   ```bash
   npm test
   ```

## Verifying Installation

After installation, you should see a `node_modules` directory with:
- jest
- jest-environment-jsdom
- fast-check
- @testing-library/dom

## Running the Application

Simply open `index.html` in a web browser. No build step required!

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```
