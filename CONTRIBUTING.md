# Contributing to Koonj

Thanks for helping improve the Koonj mobile app. This guide explains how to set up your environment, make changes, and submit pull requests.

## Getting Started
- Use Node 20 LTS (or newer) and npm 10+.
- Install dependencies: `npm install`.
- Start the app in development: `npm run start:dev` (loads `.env.development`).
- Other environments: `npm run start:preview` or `npm run start:prod` with the matching env file.

## Development Notes
- Code in TypeScript/React Native; keep components small and typed.
- Lint before pushing: `npm run lint`.
- Mock API is available by keeping `EXPO_PUBLIC_USE_MOCKS=true` in `.env.development` (see `src/mocks/`).
- Prefer feature branches named `feature/<short-topic>` or `fix/<short-topic>`.

## Pull Requests
- Describe the change, risk, and how you tested (manual steps are fine—no test suite yet).
- Add screenshots or short screen recordings for UI changes when possible.
- Keep commits focused; rewrite history only if it clarifies the story of the PR.

## Reporting Issues
- For bugs, open a GitHub issue with repro steps, expected vs. actual behavior, and device/OS details.
- For security concerns, follow `.github/SECURITY.md`.

## Communication
If you are unsure about an approach, open a draft PR or a GitHub issue to discuss before investing significant time.
