# FitScore for phones

The phone app of FitScore, made with [Expo](https://expo.dev) (SDK 58) and Expo Router.
It adds a daily habit to the website: one small challenge a day, a streak that rest days do not break, and the FitScore test.

## Start it

You need Node.js 22.18 or newer and pnpm.

```bash
cd mobile
pnpm install
pnpm start          # then scan the code with Expo Go, or press "w" for the browser
```

Add packages only with `npx expo install <name>`, so that they fit this Expo version.
`react-native-reanimated`, `react-native-worklets` and `react-native-gesture-handler` are in `package.json` only for this reason: Expo Router needs them, and pnpm would take versions that do not compile.

The camera and the coach are two pages of the website, so the app needs a website that has them.
Set `EXPO_PUBLIC_SITE_URL` (see [`.env.example`](.env.example)) to use another one than the public site.
On a phone it must be an `https` address, because phones open the camera only on secure pages.

## How it works

| Part | Where |
|---|---|
| Screens | `src/app/` |
| The drawn figure that people can pull down | `src/components/figure/` |
| Before, during and after an exercise | `src/components/workout/`, `src/app/done.tsx`, `src/app/score.tsx` |
| Targets, rest days and the streak | `src/lib/daily.ts` |
| What the app saves | `src/lib/saved.ts`, `src/lib/store.ts` |
| Sharing, and challenges from friends | `src/app/share.tsx`, `src/app/s/`, `src/components/share-card.tsx` |
| Texts, pictures and answers for the Play Store | [`store/`](store/README.md) |

- **Shared code:** `@/…` is the code of the website (`../src`), and `~/…` is the code of the app.
  The scoring, the exercises, the figure's positions and the coach rules exist only once.
- **Camera:** `/app/camera/<exercise>` on the website counts the reps and sends the result to the app.
  `../src/lib/app/bridge.ts` has the settings and the messages between the two.
  Without the camera or the internet, people count by tapping the screen.
- **Challenge links:** `/s/<code>` opens in the app when it is installed, and on the website when it is not.
  For this, `../public/.well-known/assetlinks.json` names the app and its signing key.
- **Coach:** `/app/coach` on the website. Only this page sends results to a server.
  The app asks for a clear "I agree" first, and people can report each answer.

## Data

Everything is in an SQLite database on the phone.
There is no account and no server database, so we do not know who uses the app.
On Android, the backup of the person's own Google account includes this data, so it also comes to a new phone.
"Delete my data" in the settings removes it from the phone.

## Tests

```bash
pnpm test           # targets, streak, saved data, friend challenges, figure
pnpm typecheck
pnpm lint
pnpm test:e2e       # the real app and the real website in Chromium
```

The first time, run `npx playwright install chromium`.
Two camera tests count reps in recorded videos and need `ffmpeg`.
The videos are private, so set `FITSCORE_CLIPS` to their folder. Without it, these two tests are skipped.
