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
- For APK builds: EAS CLI (`npm install -g eas-cli`)

### Development Setup

```bash
git clone https://github.com/Yousefhany12/life-in-one-day.git
cd life-in-one-day
npm install
npm start  # Then scan QR code with Expo Go
```

The app works **offline** after initial download!

### Web Build
```bash
npm run build:web  # Outputs to dist/
```

### Android APK Build (via EAS)

**Option 1: EAS Build (Recommended)**
```bash
# Install EAS CLI if not done
npm install -g eas-cli

# Login to Expo account
eas login

# Build APK
eas build --platform android --profile production
```

**Option 2: Local Build**
```bash
npm run build:android
```
Then use Android Studio's build tools for standalone APK.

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

## Contributors

- @Yousefhany12 (Youse)
- Claude Opus 4.5 (assistant)

## License

MIT - See LICENSE file for details.

---

🤖 Generated with [Claude Code](https://claude.com/claude-code)