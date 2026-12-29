![FitScore: your phone counts the reps, you get a score out of 100, and then you talk to your coach in your own language](docs/images/banner.webp)

# FitScore

**Your phone camera counts your reps and gives you a fitness score out of 100.**
**Then a coach tells you what it means, in English or one of 10 Indian languages, and answers your questions out loud.**

[**Try it: getfitscore.vercel.app**](https://getfitscore.vercel.app) - free, no sign-up, works in the browser of your phone.

Made for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), in the "Hit the Gym" track.

## Why

Most people do not know how fit they are.
A trainer can tell you, but a trainer costs money, and many fitness apps speak only English.
FitScore needs a phone and 9 minutes, and it speaks your language.

## How it works

<table>
  <tr>
    <th width="25%">1. Choose</th>
    <th width="25%">2. Move</th>
    <th width="25%">3. Get your score</th>
    <th width="25%">4. Talk to your coach</th>
  </tr>
  <tr>
    <td><img src="docs/images/start.webp" alt="The start page: home or gym, age, sex and the language of the coach"></td>
    <td><img src="docs/images/squats.webp" alt="The camera counts 12 squats, with yellow lines on the body and a Hindi message"></td>
    <td><img src="docs/images/results.webp" alt="The results page: FitScore 63 out of 100, very good"></td>
    <td><img src="docs/images/coach.webp" alt="Ustad Ji answers a spoken Hindi question about push-ups"></td>
  </tr>
  <tr>
    <td valign="top">Home or gym, your age, and the language of your coach.</td>
    <td valign="top">The camera counts only full reps. The coach counts and corrects you out loud.</td>
    <td valign="top">Each result is rated for your age and sex. The average is your FitScore.</td>
    <td valign="top">Hear what your result means. Then ask a question with your voice.</td>
  </tr>
</table>

- **Home round:** push-ups, squats, 2 minutes of high knees and a plank.
  It takes about 9 minutes and needs only a phone.
- **Gym round:** push-ups, squats, pull-ups, a 1.5-mile treadmill run and a plank.
  It takes about 20 minutes.

### Tips for a good count

<img src="docs/images/plank.webp" width="300" align="right" alt="A plank with the whole body in the picture: the timer shows 33 seconds">

1. Put the phone about 2 metres away, on the floor or against something solid.
2. Make sure that the picture shows you **from head to feet**.
3. Turn your side to the phone.
   Only for high knees, face the phone.
4. Turn the sound on, because the coach talks to you.
5. No camera? Tap "Type it in instead".

<br clear="right">

### Challenge a friend

<img src="docs/images/score-card.webp" width="300" alt="The score card: The Engine, 63 out of 100, with a plank photo and the tracked body lines">

Send the score card or a link to the same round.
Your photo is on the card only if you choose it.

## Sarvam in FitScore

You cannot read a phone that is 2 metres away, so the voice is the main part of the app.
Four Sarvam models do the work:

| Sarvam model | What it does here | When |
|---|---|---|
| **Saaras** (speech to text) | Understands the question that you ask the coach. It also listened to every recorded clip in the 10 Indian languages, to find bad ones. | Live, and when we record |
| **Sarvam 105B** (language model) | Writes the coach's answer from your own numbers, in your language. | Live |
| **Bulbul** (text to speech) | Speaks the answer. It also recorded the lines that you hear during an exercise, with a voice for each language. | Live, and when we record |
| **Sarvam Translate** | Made the first version of every line in 10 languages. We corrected the lines after that. | When we record |

A second coach, Ustad Ji, is strict, funny and speaks Hindi.
He has a cloned voice from Sarvam Instant Voice Cloning, during the exercises and on the results page.

This is what happens when you ask a question:

```mermaid
flowchart LR
    A["Your question<br/>(up to 15 seconds)"] --> B["Saaras<br/>speech to text"]
    R["Your results"] --> S["FitScore charts<br/>score, ratings, next goals"]
    B --> C["Sarvam 105B<br/>writes 2 or 3 sentences"]
    S --> C
    C --> D["Number check"]
    D --> E["Bulbul<br/>speaks the answer"]
```

- **Real numbers:** the server calculates your score and goals with our own charts.
  It gives them to Sarvam 105B together with our training tips.
  A sentence with a number that is not in these facts is left out.
- **Safe:** if you talk about pain or an illness, the coach is told to say that you must stop and see a doctor.
- **Fast during exercise:** the lines that you hear while you move are recorded, so the coach reacts without a delay.
  [docs/voices.md](docs/voices.md) shows how we made them.

## Set it up on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer, [pnpm](https://pnpm.io) and a [Sarvam API key](https://indus.sarvam.ai/key-management).

**1. Get the code**

```bash
git clone https://github.com/anuj846k/fitscore.git
cd fitscore
pnpm install
```

**2. Add your settings**

```bash
cp .env.example .env
```

Open `.env` and fill in these values:

| Name | Needed? | What it is for |
|---|---|---|
| `SARVAM_API_KEY` | For the coach on the results page | Without it, everything else works, and that coach says that it is busy. |
| `NEXT_PUBLIC_SITE_URL` | When you deploy | The public address, for share links and social images. |
| `COACH_REPORT_WEBHOOK_URL` | For the phone app | A private Discord webhook. It gets the coach answers that people report. Without it, reporting shows an error. |
| `SARVAM_USTAD_VOICE_ID` | No | The cloned voice of Ustad Ji. Without it, he speaks with a Bulbul voice. |

**3. Start it**

```bash
pnpm dev
```

Open http://localhost:3000 and tap "Get my FitScore".
You see the start page from step 1 above.

**4. Try it on your phone**

Phones allow the camera and the microphone only on HTTPS.
Use a preview deployment, or a tunnel:

```bash
cloudflared tunnel --url http://localhost:3000
```

**5. Try the coach without a workout**

Tap "Type it in instead" on each exercise, and go to the results page.
You can also ask the server directly:

```bash
curl -s http://localhost:3000/api/coach -H "Sec-Fetch-Site: same-origin" \
  -F 'round={"plan":"home","coach":"calm","language":"hi","profile":{"age":21,"sex":"man"},"results":{"pushups":12,"squats":30,"highknees":150,"plank":60}}'
```

The answer has the text and a base64 MP3:

```json
{ "question": null, "answer": { "text": "...", "audio": "..." } }
```

For Ustad Ji, use `"coach":"ustad"`.
To ask a question, add `-F "question=@question.webm;type=audio/webm"`.

## Deploy

1. Import the repo in [Vercel](https://vercel.com/new), or deploy it as a normal Next.js app.
2. Set `SARVAM_API_KEY`, `SARVAM_USTAD_VOICE_ID` and `NEXT_PUBLIC_SITE_URL`.
3. Deploy. `pnpm install` copies the MediaPipe files that the camera needs.

Each visitor can ask the coach 20 times in 10 minutes, and each result has 5 questions.

## How the score works

Each exercise gives 0 to 100 points for your age and sex, and the FitScore is the average.
The [scoring page](https://getfitscore.vercel.app/scoring) shows every chart, with a handle that you can drag.

- **Push-ups:** Canadian Society for Exercise Physiology (men from the toes, women from the knees).
- **Run:** Cooper Institute percentiles.
- **Squats, high knees and plank:** set from published studies of the same or a very similar test.
- **Pull-ups:** a FitScore estimate from US Marine Corps tables and fitness guides.

The numbers and the links to every source are in [`src/lib/score/levels.ts`](src/lib/score/levels.ts).

## Privacy

- The camera video never leaves your device.
- Your age, sex, results and photos are kept in your browser.
- Only when you tap the coach on the results page, your age, sex, results and spoken question go to our server and to Sarvam.
  Our server does not store them.

## Inside the code

Built with Next.js 16, React 19, Tailwind CSS 4 and MediaPipe Pose Landmarker, which runs in the browser.

| Part | Where |
|---|---|
| Camera, body points and the recorded coach | `src/components/camera/` |
| Following one person and smoothing the points | `src/lib/pose/` |
| Rep and hold rules for each exercise | `src/lib/pose/exercises/` |
| What the coach shows and says during an exercise | `src/lib/coach/`, `src/lib/languages/` |
| The coach on the results page | `src/components/flow/coach/`, `src/app/api/coach/`, `src/lib/coach/talk.ts` |
| Requests to Sarvam | `src/lib/sarvam/` |
| Charts and points | `src/lib/score/` |
| Steps, results and score card | `src/components/flow/` |
| Hand-drawn exercise guides | `src/components/form-guide/` |
| Scripts that translate and record the lines | `scripts/` |
| The phone app (Expo), and the two pages that it shows | [`mobile/`](mobile/README.md), `src/app/app/`, `src/lib/app/` |

```bash
pnpm test        # counting, tracking, scoring, languages and coach
pnpm typecheck
pnpm lint
pnpm build
```

## Good to know

- FitScore tracks your fitness progress.
  It is not a medical check.
- The camera can miss a rep, for example in poor light or when your feet are not in the picture.
- The coach is an AI and can be wrong.
- The man in the pictures is not a real person.
  We made him with an image model and played him through the real app, so the lines and the counts on the camera pictures are real.
  The other results on the score page are examples.
