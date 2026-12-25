# FitScore

A fitness score out of 100. The phone camera counts the reps, each result is rated against people of the same age and sex, and the average is the FitScore.

- **Home round:** push-ups, squats and a plank. About 6 minutes, only a phone needed, so it also works in a park.
- **Gym round:** push-ups, squats, pull-ups and a 1.5-mile run or 500 m row, and a plank.

The video never leaves the device, and results are saved in `localStorage` only.

A spoken coach, made with [Sarvam Bulbul](https://docs.sarvam.ai), calls out the reps and corrects your form, because you cannot read a phone that is two metres away.

## Run it

```bash
cp .env.example .env   # then add your SARVAM_API_KEY for the spoken coach
pnpm install        # also copies the MediaPipe wasm files to public/mediapipe
pnpm dev            # http://localhost:3000
```

The camera needs HTTPS on phones. To try it on a phone during development, use an HTTPS tunnel (for example `cloudflared tunnel --url http://localhost:3000`) or a preview deployment.

## Ustad Ji's voice

Ustad Ji uses the Bulbul voice `ratan_hi_sports` by default.
To give him a real person's voice, record that person (with their consent) for 10-15 seconds in a quiet room, in the coach style you want copied.
Then create the voice once with Sarvam Instant Voice Cloning:

```bash
curl -s -X POST https://api.sarvam.ai/voices/create \
  -H "api-subscription-key: $SARVAM_API_KEY" \
  -F name=ustad-ji -F language=hi-IN -F "file=@reference.wav;type=audio/wav"
```

Put the returned `data.voice_id` in `.env` as `SARVAM_USTAD_VOICE_ID`, then restart the server.

## Checks

```bash
pnpm test           # counting, tracking, scoring and calendar tests
pnpm typecheck
pnpm lint
pnpm build
```

## Deploy

1. Set `NEXT_PUBLIC_SITE_URL` to the public address (see `.env.example`). It is used for the sitemap and social images.
   Set `SARVAM_API_KEY` too. It is only used on the server. Without it, everything works except the voice.
2. Deploy as a normal Next.js app (for example on Vercel). `postinstall` copies the MediaPipe wasm files during the build.
3. The pose model (`public/models/pose_landmarker_lite.task`, Apache 2.0, from Google MediaPipe) is served with the site.

## How it works

| Part | Where |
|---|---|
| Body points from the camera (MediaPipe Pose Landmarker, up to 3 people) | `src/components/camera/` |
| Following the chosen person, smoothing the points | `src/lib/pose/tracker.ts`, `src/lib/pose/session.ts` |
| Rep and hold rules for each exercise | `src/lib/pose/exercises/` |
| What the coach shows and says, and when | `src/lib/coach/` |
| Sarvam Bulbul text-to-speech, and the route that serves the lines | `src/lib/sarvam/`, `src/app/api/voice/` |
| Rating charts and points | `src/lib/score/` |
| Steps, results and share card | `src/components/flow/` |
| Hand-drawn form animations | `src/components/form-guide/` |

## Rating charts

- Push-ups: Canadian Society for Exercise Physiology (men from the toes, women from the knees).
- Squats, pull-ups, plank, run and row: FitScore starting levels. Update them in `src/lib/score/levels.ts` as real results come in.

FitScore tracks fitness progress. It is not a medical check.
