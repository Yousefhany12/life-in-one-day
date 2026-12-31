# Life in One Day

A mobile app implementing Dan Koe's "Fix Your Entire Life in One Day" framework with guided reflection, journaling, and alarm reminders.

## Features

- **Three-Phase Guided Journey**: Morning reflection → Day questions → Evening summary
- **Reflection Journal**: Save and view your daily reflections
- **Alarm System**: Daily reminder notifications with reflective questions
- **Gamified Framing**: Vision (how you win) → Mission (1-year goal) → Boss Fight (1-month) → Next Quest (today)

## Installation

### Prerequisites
- Node.js (v18+)
- Expo Go app on your phone (App Store or Play Store)

### Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Scan the QR code with the Expo Go app on your phone

4. The app works offline after initial download!

### Web Development Build
```bash
npm run build:web
```

### Android/iOS Builds
```bash
npm run build:android
```

## Available Scripts

- `npm start` - Start Expo dev server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device
- `npm run web` - Start web development server
- `npm run build:web` - Build for web
- `npm run build:android` - Build for Android

## How It Works

The app guides you through Dan Koe's three-phase framework:

1. **Morning**: Describe your future self 5 years from now if nothing changes, then describe the future you actually want
2. **Day**: Random alarms ask reflective questions throughout your day
3. **Night**: Write two lines - the life you refuse to live and the life you're building

The framework uses gamification: Vision = How you win, One-year goal = Mission, One month = Boss fight, Today = Next quest

## Tech Stack

- **React Native** with Expo
- **React Navigation** for navigation
- **Expo Notifications** for alarm system
- **Expo Permissions** for notification access

## License

MIT - See LICENSE file for details.