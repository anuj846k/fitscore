# FitScore

A fitness score out of 100. The phone camera counts the reps, each result is rated against people of the same age and sex, and the average is the FitScore.

- **Home round:** push-ups, squats, 2 minutes of high knees and a plank. About 9 minutes, only a phone needed, so it also works in a park.
- **Gym round:** push-ups, squats, pull-ups, a 1.5-mile treadmill run and a plank.

The video never leaves the device, and results are saved in `localStorage` only.

A spoken coach, made with [Sarvam Bulbul](https://docs.sarvam.ai), calls out the reps and corrects your form, because you cannot read a phone that is two metres away.

## Run it

```bash
cp .env.example .env
pnpm install        # also copies the MediaPipe wasm files to public/mediapipe
pnpm dev            # http://localhost:3000
```

The camera needs HTTPS on phones. To try it on a phone during development, use an HTTPS tunnel (for example `cloudflared tunnel --url http://localhost:3000`) or a preview deployment.

## Coach voices

Every coach line is recorded once with Sarvam and saved in `public/audio/coach`. The app only plays these files, so it needs no key and does not call Sarvam while people use it.

After you change a line in `src/lib/coach/`, set `SARVAM_API_KEY` in `.env` and record it again. This needs FFmpeg.

```bash
node --env-file=.env scripts/make-coach-audio.mjs           # only the new and changed lines
node --env-file=.env scripts/make-coach-audio.mjs --force   # all lines, after you change a voice
```

Listen to the new lines before you deploy: the cloned voice sometimes leaves out the last sentence. To record one line again, delete its MP3 file and run the script.

Set `SARVAM_USTAD_VOICE_ID` too, to record Ustad Ji with his cloned voice. Without it, the script uses the Hindi Bulbul voice `ratan_hi_sports`.

To create a new voice, record the speaker with their consent for 10–15 seconds in a quiet room, in the coach style you want copied.
Keep the recording private and upload it once with Sarvam Instant Voice Cloning.

```bash
curl -s -X POST https://api.sarvam.ai/voices/create \
  -H "api-subscription-key: $SARVAM_API_KEY" \
  -F name=ustad-ji -F language=hi-IN -F "file=@reference.wav;type=audio/wav"
```

Use the returned `data.voice_id` as `SARVAM_USTAD_VOICE_ID`, and record all lines again.

## Coach languages

The Calm coach speaks English and 10 Indian languages: Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi and Odia.
People choose the language on the start page or under "How to do it".
The "How to do it" steps, the camera tips and the corrections on the screen change with it.

Three Sarvam models make each language:

1. **Sarvam Translate** translates every line into `src/lib/languages/<id>.json`.
   Read the result and correct it by hand, because short gym lines are easy to translate wrongly.
   The script keeps your corrections.
2. **Bulbul** reads the lines with a voice made for that language.
   The clips are in `public/audio/languages/<id>`.
3. **Saaras** listens to each clip.
   If it does not hear the same line, the clip is recorded again, up to 3 times.
   The script lists the clips that still sound wrong.

```bash
node --env-file=.env scripts/translate-lines.mjs            # only the new lines
node --env-file=.env scripts/make-language-audio.mjs        # only the new and changed clips
node --env-file=.env scripts/make-language-audio.mjs ta pa  # only these languages
```

To add a language, add it to `src/lib/languages/languages.ts` with a Bulbul voice, and run both scripts.

## Checks

```bash
pnpm test           # counting, tracking, scoring and calendar tests
pnpm typecheck
pnpm lint
pnpm build
```

## Deploy

1. Set `NEXT_PUBLIC_SITE_URL` to the public address (see `.env.example`). It is used for the sitemap and social images.
   The live site does not need the Sarvam settings.
2. Deploy as a normal Next.js app (for example on Vercel). `postinstall` copies the MediaPipe wasm files during the build.
3. The pose model (`public/models/pose_landmarker_lite.task`, Apache 2.0, from Google MediaPipe) is served with the site.

## How it works

| Part | Where |
|---|---|
| Body points from the camera (MediaPipe Pose Landmarker, up to 3 people) | `src/components/camera/` |
| Following the chosen person, smoothing the points | `src/lib/pose/tracker.ts`, `src/lib/pose/session.ts` |
| Rep and hold rules for each exercise | `src/lib/pose/exercises/` |
| What the coach shows and says, and when | `src/lib/coach/` |
| Recording the coach and the form guides with Sarvam | `src/lib/sarvam/`, `scripts/` |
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
