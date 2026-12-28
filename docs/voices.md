# How to record the coach

The camera pages play recorded lines, so the coach reacts to a rep without a delay.
They do not call Sarvam and need no key.
This page shows how to change those lines.

## The coach during an exercise

Every line is recorded once with Sarvam and saved in `public/audio/coach`.
After you change a line in `src/lib/coach/`, set `SARVAM_API_KEY` in `.env` and record it again.
This needs FFmpeg.

```bash
node --env-file=.env scripts/make-coach-audio.mjs           # only the new and changed lines
node --env-file=.env scripts/make-coach-audio.mjs --force   # all lines, after you change a voice
```

Listen to the new lines before you deploy: the cloned voice sometimes leaves out the last sentence.
To record one line again, delete its MP3 file and run the script.

Set `SARVAM_USTAD_VOICE_ID` too, to record Ustad Ji with his cloned voice.
Without it, the script uses the Hindi Bulbul voice `ratan_hi_sports`.

To create a new voice, record the speaker with their consent for 10 to 15 seconds in a quiet room, in the coach style you want copied.
Keep the recording private and upload it once with Sarvam Instant Voice Cloning.

```bash
curl -s -X POST https://api.sarvam.ai/voices/create \
  -H "api-subscription-key: $SARVAM_API_KEY" \
  -F name=ustad-ji -F language=hi-IN -F "file=@reference.wav;type=audio/wav"
```

Use the returned `data.voice_id` as `SARVAM_USTAD_VOICE_ID`, and record all lines again.

## The coach in 10 more languages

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
