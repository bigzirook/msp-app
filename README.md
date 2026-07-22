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

A complete React Native project — app source **and** the native `android/`
project (generated with the RN 0.76.5 CLI; location + internet permissions already
in the manifest). Autolinking wires up keychain, geolocation, screens, and
safe-area-context at build time — no manual native linking needed.

```
App.tsx                     app root: providers + navigator
index.js                    RN entry (AppRegistry)
android/                    native Android project (Gradle, MainActivity, manifest)
src/config.ts               <-- set API_BASE_URL here
src/api/                    client (axios + keychain), typed endpoints, types
src/auth/AuthContext.tsx    token session, signIn/signOut
src/lib/location.ts         permission + getCurrentPosition wrapper
src/navigation/             root navigator (auth-gated stack + tabs)
src/screens/                Login, Home (attendance), Visits, Route
src/ui/                     shared components + theme
```

## Prerequisites

- **Node 18+**, **JDK 17** (RN 0.76 does not support newer JDKs), Android Studio +
  Android SDK, an emulator or a USB device with USB debugging.
- On Ubuntu, if you have a newer JDK: `sudo apt install openjdk-17-jdk` and set
  `JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64`.
- The Laravel API running and reachable from the device (see **API URL** below).

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Point the app at your API

Edit **`src/config.ts`** and set `API_BASE_URL` (no `/api/v1` suffix — the client
adds it). The device cannot reach `localhost`:

- **Emulator:** `http://10.0.2.2:8000` (the host loopback alias).
- **USB device:** run `adb reverse tcp:8000 tcp:8000`, then use
  `http://127.0.0.1:8000`.
- **Wi-Fi device:** your dev machine's LAN IP, e.g. `http://192.168.1.20:8000`
  (start Laravel with `php artisan serve --host=0.0.0.0`).

### 3. Run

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
