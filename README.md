# FitScore

A fitness score out of 100. The phone camera counts the reps, each result is rated against people of the same age and sex, and the average is the FitScore.

- **Home round:** push-ups, squats, 2 minutes of high knees and a plank. About 9 minutes, only a phone needed, so it also works in a park.
- **Gym round:** push-ups, squats, pull-ups, a 1.5-mile treadmill run and a plank.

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

If you already have a Sarvam voice ID, set `SARVAM_USTAD_VOICE_ID` in `.env` alongside `SARVAM_API_KEY` and restart the dev server.
Choose **Ustad Ji** on the exercise screen, or [listen to the three-rep cue](http://localhost:3000/api/voice/ustad/count-3).

To create a new voice, record the speaker with their consent for 10–15 seconds in a quiet room, in the coach style you want copied.
Keep the recording private and upload it once with Sarvam Instant Voice Cloning.

```bash
curl -s -X POST https://api.sarvam.ai/voices/create \
  -H "api-subscription-key: $SARVAM_API_KEY" \
  -F name=ustad-ji -F language=hi-IN -F "file=@reference.wav;type=audio/wav"
```

Use the returned `data.voice_id` as `SARVAM_USTAD_VOICE_ID`. FitScore caches audio for each line and voice.
If the ID is missing or cloning fails, Ustad Ji uses the Hindi Bulbul voice `ratan_hi_sports`. If both services fail, counting continues without speech.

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
   For Ustad Ji's cloned voice, also set `SARVAM_USTAD_VOICE_ID` before building. Rebuild and redeploy when you change or remove it so browsers request the new clips.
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
- Run: Cooper Institute percentiles.
- Squats, high knees and plank: set from published studies of the same or a very similar test.
- Pull-ups: a FitScore estimate from US Marine Corps tables and fitness guides.

The numbers and the links to every source are in `src/lib/score/levels.ts`. The `/scoring` page shows them.

FitScore tracks fitness progress. It is not a medical check.
