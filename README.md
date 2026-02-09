# Koonj
### ScreenShots

A calm, simple Expo app for games, community, and XP. If you just want to see where we are headed, visit https://koonj.ir.

## Quick start
- npm install
- npm run start:dev (uses .env.development) — or start:preview / start:prod
- npm run android / npm run ios / npm run web

## Mock API mode (offline)
- Set `EXPO_PUBLIC_USE_MOCKS=true` in `.env.development` (already on). Other envs stay real unless you add it.
- The mock data and routes live in `src/mocks/` and mirror the backend endpoints used by the app.
- Axios gets auto-patched when mocks are enabled; socket clients short-circuit so the app won't try to open real sockets.
- Edit `src/mocks/data.ts` to tweak seed data (posts, polls, games, wallet, etc.).

## What is inside
- React Native 0.81 + Expo 54 with React Navigation stacks/tabs.
- Light/dark theming, English/Persian i18n, and RTL support.
- API and socket clients aimed at the Nextera backend (see src/config/env.ts).

## Notes
- Env files: .env.development / .env.preview / .env.production feed EXPO_PUBLIC_API_URL, SOCKET_URL, GOOGLE_CLIENT_ID.
- start scripts load the matching env via dotenv-cli; adjust URLs per environment.
- No test suite yet - manual checks through the in-app flows are best for now.

Relax, hack, and have fun. If something feels off, open an issue or drop a note after a quick brew.

### Future Improvments
### folder structure
### work >> commit >>> push
update
