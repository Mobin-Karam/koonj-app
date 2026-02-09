# Koonj

A calm, simple Expo app for games, community, and XP. If you just want to see where we are headed, visit https://koonj.ir.

## Quick start
- npm install
- npm run start:dev (uses .env.development) — or start:preview / start:prod
- npm run android / npm run ios / npm run web

## What is inside
- React Native 0.81 + Expo 54 with React Navigation stacks/tabs.
- Light/dark theming, English/Persian i18n, and RTL support.
- API and socket clients aimed at the Nextera backend (see src/config/env.ts).

## Notes
- Env files: .env.development / .env.preview / .env.production feed EXPO_PUBLIC_API_URL, SOCKET_URL, GOOGLE_CLIENT_ID.
- start scripts load the matching env via dotenv-cli; adjust URLs per environment.
- No test suite yet - manual checks through the in-app flows are best for now.

Relax, hack, and have fun. If something feels off, open an issue or drop a note after a quick brew.

## Project Docs
- [Security Policy](.github/SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Support](.github/SUPPORT.md)
- [Changelog](CHANGELOG.md)
- [License](LICENSE.md)
