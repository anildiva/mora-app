# MORA-APP - Residents Association App

A React Native app for residents association management using Firebase backend.

## Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Enable Firestore Database
5. Get your Firebase config from Project Settings > General > Your apps > Add app (Web app)
6. Copy the config object and replace the placeholders in `firebaseConfig.ts`

### 2. Add Sample Data

In Firestore, create a collection called `announcements` and add some documents with fields:

- `title`: string
- `content`: string

Example:

```
{
  title: "Welcome",
  content: "Welcome to our Residents Association app!"
}
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Install VS Code Extension
Install the Prettier extension in VS Code:
- Search for "Prettier - Code formatter" by Esben Petersen
- Install and enable it

The `.vscode/settings.json` is configured to use Prettier automatically on save for JavaScript files.

### 5. Format Code

To ensure consistent JSX formatting and catch syntax errors:
```bash
npm run format
```

**Note**: Format on save is disabled to prevent JSX corruption. Use Ctrl+Shift+I to manually format when needed.

```bash
npm run format
```

### 5. Run the App

```bash
npm start
# Then press 'w' for web, 'a' for Android, or 'i' for iOS
```

## Features

- User Authentication (Login/Register)
- Home Dashboard
- Announcements (fetched from Firestore)
- Admin Panel (add residents with member details)
- (Future: Events, Resident Directory)

## Firebase Config

Update `firebaseConfig.ts` with your Firebase project details.
