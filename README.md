# MSP Field — React Native (Android)

Field-employee companion app for the MSP CRM. Bare React Native (CLI, **no Expo**).
Lets an employee log in and: check in / out (with location), log visits, share
their location, and view their route history. It consumes the Laravel API at
`{API_BASE_URL}/api/v1` using Sanctum bearer tokens.

## Stack

- React Native `0.76.5` (CLI, new architecture)
- `@react-navigation/native` + native-stack + bottom-tabs
- `@tanstack/react-query` (server state), `axios` (HTTP)
- `react-native-keychain` (token at rest), `@react-native-community/geolocation`
  (on-demand GPS)

## What's in this folder

This repo holds the **JavaScript/TypeScript source and config** — the app logic,
screens, API client, and navigation. It does **not** include the generated native
`android/` project (Gradle, MainActivity, manifest), which the React Native CLI
generates per machine. Steps 1–3 below create it and drop this source in.

```
App.tsx                     app root: providers + navigator
index.js                    RN entry (AppRegistry)
src/config.ts               <-- set API_BASE_URL here
src/api/                    client (axios + keychain), typed endpoints, types
src/auth/AuthContext.tsx    token session, signIn/signOut
src/lib/location.ts         permission + getCurrentPosition wrapper
src/navigation/             root navigator (auth-gated stack + tabs)
src/screens/                Login, Home (attendance), Visits, Route
src/ui/                     shared components + theme
```

## Prerequisites

- Node 18+, JDK 17, Android Studio + Android SDK, an emulator or a USB device
  with USB debugging.
- The Laravel API running and reachable from the device (see **API URL** below).

## Setup

### 1. Generate the native project

```bash
# In the parent folder, create a fresh RN 0.76.5 project shell:
npx @react-native-community/cli@15.0.1 init MspField --version 0.76.5
```

### 2. Bring in this source

Copy this folder's `App.tsx`, `index.js`, `src/`, `babel.config.js`,
`metro.config.js`, `tsconfig.json`, and merge the `dependencies` /
`devDependencies` from this `package.json` into the generated one. Then:

```bash
cd MspField
npm install
```

(Autolinking wires up keychain, geolocation, screens, and safe-area-context — no
manual native linking needed on RN 0.76.)

### 3. Add the Android location permissions

In `android/app/src/main/AndroidManifest.xml`, add inside `<manifest>` (above
`<application>`):

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.INTERNET" />
```

### 4. Point the app at your API

Edit **`src/config.ts`** and set `API_BASE_URL` (no `/api/v1` suffix — the client
adds it). The device cannot reach `localhost`:

- **Emulator:** `http://10.0.2.2:8000` (the host loopback alias).
- **USB device:** run `adb reverse tcp:8000 tcp:8000`, then use
  `http://127.0.0.1:8000`.
- **Wi-Fi device:** your dev machine's LAN IP, e.g. `http://192.168.1.20:8000`
  (start Laravel with `php artisan serve --host=0.0.0.0`).

### 5. Run

```bash
npm start          # Metro, in one terminal
npm run android    # build + install the debug app, in another
```

Log in as an employee **who has a login** — create one in the CRM via the
employee page's "Create Login" action, assigning the **Employee** role (or any
role that grants `attendance.view`, `gps.view`, `visit.view`).

## Release build (APK)

```bash
cd android && ./gradlew assembleRelease
# output: android/app/build/outputs/apk/release/app-release.apk
```

Set up a signing keystore first (see the RN docs on
[publishing to Google Play](https://reactnative.dev/docs/signed-apk-android)).

## How it maps to the API

| Screen / action | Endpoint |
|---|---|
| Login | `POST /api/v1/login` → token; `GET /api/v1/user` → profile + linked employee |
| Home: Check In / Out | `POST /api/v1/attendance/checkin` \| `checkout` (`employee_id` + coords) |
| Home: today's status | `GET /api/v1/attendance` (auto-scoped to your employee) |
| Home: Share My Location | `POST /api/v1/location/ping` (employee derived from token) |
| Visits: list + Log Visit | `GET` \| `POST /api/v1/visits` |
| Route | `GET /api/v1/location/history?employee_id=<you>` |

The app reads its own `employee.id` from `GET /user` (exposed by the backend) and
sends it where the API's `OwnEmployee` rule requires it. Everything is scoped to
the caller's own records by the server.

## Validation done in CI/sandbox

- `npm run typecheck` (`tsc --noEmit`) — passes.
- `npx react-native bundle --platform android` — the JS bundles cleanly (proves
  the full module graph resolves, short of native compilation).

The native Android compile (`gradlew`/`run-android`) and on-device run require the
Android SDK and are done on your machine per the steps above.

## Notes / scope

- **On-demand location only** — captured at check-in/out, per visit, and the
  manual "Share My Location". No background tracking.
- Tokens don't expire server-side; a 401 (revoked token) drops you to login.
- Not linked to an employee record → the app tells you and disables attendance /
  visits (the backend requires a linked employee for those).
# msp-app
