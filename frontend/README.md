# goAlong frontend foundation

P1-T3 provides one Expo Router app for Android, iOS, and web. P1-T4 adds the five destination navigation and a light-first design system. The root URL and `/explore` render Explore, which checks the real backend readiness endpoint. The other destinations are clearly labelled foundations; ride journeys and account features are later tasks. See `../docs/DESIGN_SYSTEM.md` for tokens and responsive behavior.

## Setup

The root URL opens the welcome screen for guests. For the sign-in, recovery and profile completion flows, follow [onboarding setup and checks](../docs/AUTH_ONBOARDING.md).

1. Run `npm ci` in `frontend/` with Node.js 22.13+ (Node 26.13 was used here).
2. Copy `.env.example` to `.env` and set only the public API base URL for your platform. `EXPO_PUBLIC_` values are bundled into the app and must never contain secrets.
3. Start the backend as described in `../backend/README.md`. Its default host binding is `127.0.0.1:3000`; browser development at `http://localhost:8081` is allowed by the backend example CORS setting.
4. Run `npm start` for an Expo Go QR or `npm run web` for the browser. The project uses Expo SDK 58 to match the current App Store Expo Go. Because `expo-dev-client` is installed, plain `npx expo start` targets a development build; use `npm start` or `npx expo start --go` for Expo Go. For a custom native development build, install the Android SDK/emulator or use a Mac with Xcode, then run `npx expo run:android` or `npx expo run:ios` and use `npm run start:dev-client`. `expo-dev-client`, development bundle IDs, and an EAS development profile are configured; no EAS account, signing credential, or paid build was provisioned in P1-T3.

On a physical iPhone, sign in to the **same Expo account** in Expo CLI (`npx expo login`) and Expo Go, then scan the `npm start` QR with the iPhone **Camera** app. Keep the computer and phone on the same Wi-Fi and allow Expo Go's Local Network permission in iOS Settings. If Camera does not recognize the terminal QR, open Expo Go → Home → Enter URL and paste the `exp://` address printed after `Metro:`. If the phone cannot reach the computer, stop Metro and run `npm start -- --tunnel`; paste its `exps://` Metro address into Enter URL. A tunnel uses an external relay, and the URL lasts only while that Metro session runs. This direct-link path opened the goAlong screen on a physical iPhone during the P1-T3 correction. The app may still show backend unavailable until `EXPO_PUBLIC_API_BASE_URL` points to an HTTPS API host reachable by the phone. The local `127.0.0.1` example works only on the development computer.

`npm run typecheck`, `npm run lint`, `npm test`, and `npm run build:web` are the local checks. Run `npx expo install --check` after dependency changes. Run `npx expo start` once after adding or renaming routes to regenerate ignored typed-route definitions before typecheck.
P1-T5 adds `npm run test:ui` for React Native Testing Library component checks. A clean CI checkout runs `npx expo customize tsconfig.json` to generate typed routes before typecheck; see [testing](../docs/TESTING.md).

## Boundaries

- `src/services/api/` validates the public base URL and the readiness response. More API contracts will be added alongside their server endpoints. HTTP failures and unexpected DTOs surface as errors.
- Native refresh credential storage uses Expo SecureStore. The web adapter does not store refresh credentials in JavaScript; a future auth API must set and expire an HttpOnly cookie. Its write/clear methods throw until that flow exists.
- TanStack Query holds server state; Zustand is reserved for lightweight UI state. React Hook Form, its Zod resolver, and Zod are installed for future feature forms. No auth state or ride data is fabricated.
- Native maps, location, push, secure storage behavior, and Android/iOS builds require platform/device verification in their owning tasks. The current template icons are placeholders.

The SDK 58 web and iOS JavaScript exports built for P1-T3, Expo Doctor passed 20/20 checks, and the Expo Go QR mode was observed on this Windows host. A user manually confirmed the goAlong screen opened in Expo Go on a physical iPhone using a temporary tunnel URL entered directly. The iPhone Camera did not recognize the terminal QR; Camera settings and terminal rendering were not inspected. P1-T4's new navigation has a passing web export, but a browser visual preview was unavailable. No Android SDK/`adb` or Xcode was found. Backend access from the phone, native SecureStore behavior, and Android runtime remain unverified.
