# Play Store sheet

Texts, pictures and answers for the Google Play Console.
"Check" means: I could not read Google's page, so read the words in the Play Console before you answer.

## Texts

**App name** (30 characters at most)

> FitScore: Fitness Test & Reps

**Short description** (80 characters at most)

> Your phone counts your reps. Get a fitness score and one small challenge a day.

**Full description** (4,000 characters at most)

> What's your fitness score?
>
> FitScore turns your phone into a rep counter. Put it on the floor, do your push-ups, squats, high knees or plank, and the camera counts only the full reps.
>
> ONE SCORE OUT OF 100
> Four exercises, about 9 minutes, no equipment. Each result is rated for your age and sex, and you see your next goal for each exercise.
>
> ONE SMALL CHALLENGE A DAY
> The target fits what you did last time. Reach it and it goes up a little. Miss it and it comes down. Rest days are part of the plan, so they never break your streak.
>
> CHALLENGE A FRIEND
> Send a link with your score. Your friend takes the same test and tries to beat you.
>
> A COACH THAT TALKS
> The coach counts out loud and corrects your form, in English or one of 10 Indian languages. After the test you can ask it a question with your voice.
>
> PRIVATE
> No account and no ads. The camera video never leaves your phone. Your results stay on your phone.
>
> No camera? Count by tapping the screen, also without internet.
>
> GOOD TO KNOW
> The camera and the coach need the internet. Counting with the camera needs a phone with a camera, Android 7 or newer, and an up-to-date Android System WebView. The camera can miss a rep, for example in poor light. The coach is an AI and can be wrong.
>
> FitScore is for people aged 18 and over. FitScore is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Ask a doctor for medical advice, diagnosis or treatment, and before you start if you have a health problem. Stop if you feel pain, chest pressure or dizziness.

## Pictures

| What | File |
|---|---|
| App icon, 512 x 512 | make it from `../assets/icon.png` |
| Feature graphic, 1024 x 500 | `feature-graphic.png` |
| Phone screenshots, 1080 x 2339, with example data | `1-today.png` to `6-progress.png` |

Google takes 2 to 8 phone screenshots, and the long side may be at most 2.3 times the short side ([preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)).

## App content

| Question | Answer |
|---|---|
| Privacy policy | `https://getfitscore.vercel.app/privacy` (online after the next deploy of the website) |
| Ads | No |
| App access | Everything opens without a login |
| Target age | 18 and over |
| Health apps | "Activity and fitness". It is not a medical app |
| Content rating | Fill in the form. Google does not allow apps without a rating. Say yes when it asks about AI-generated content |
| AI-generated content | The coach writes and speaks with AI. People can report each answer inside the app |
| Category | Health and fitness |

**Data safety**

| Question | Answer |
|---|---|
| Does the app collect data? | Yes, only for the coach: age and sex, exercise results, and the spoken question |
| Is it needed? | No. A screen explains it first, and people tap "I agree". They can take it back in the settings |
| Why? | App functionality |
| Encrypted on the way? | Yes, always `https` |
| Can people delete it? | In the app: Settings, "Delete my data". We keep no copy |
| Processed ephemerally? | Our own server: yes, only in memory. Sarvam AI: ask them how long they keep requests, before you answer "yes" |
| Shared with others? | Sarvam AI works on it for us. Check how Google counts such a service provider |

The camera video is not in the list, because it never leaves the phone.

## Before the first upload

1. **Account:** Google wants an organization account for health apps "such as medical apps". Ask the support if a personal account may publish a fitness app ([account types](https://support.google.com/googleplay/android-developer/answer/13634885)).
2. **Testers:** a personal account from after 13 November 2023 first needs a closed test with 12 testers for 14 days in a row ([testing](https://support.google.com/googleplay/android-developer/answer/14151465)).
3. **Website first:** deploy the pages `/app/camera`, `/app/coach`, `/privacy` and `/.well-known/assetlinks.json`. Without them, the camera, the coach and the challenge links do not work in the app.
4. **App ID:** `com.getfitscore.app` cannot change after the first upload.
5. **Build:** `npx eas-cli@latest build -p android -e production`

6. **Reports:** set `COACH_REPORT_WEBHOOK_URL` in Vercel, so that reported answers reach you. Without it, reporting shows an error, and Google asks for a working report.
7. **During the review:** the website and the Sarvam account must work, because Google tries the camera and the coach.

## Dates to know

These come from the [app-store-compliance](https://github.com/mjmirza/app-store-compliance) list of 26 December 2026.
Check each one in the Play Console.

| When | What |
|---|---|
| Now | Verify yourself as the developer, and register the app ID in the Play Console |
| With a new account, or by 1 February 2027 | Declare if you are a trader. This is for the EU and the UK, but every account must answer |
| 15 February 2027 | Apps with more than 10 MB of DEX code must be optimized with R8 |
| April 2027 | Three foldable screenshots, and the app must fill foldables. The app already turns and fills large screens |

## After the first upload

Google signs the app again with its own key.
Copy the SHA-256 of that key from the Play Console (App signing) into `public/.well-known/assetlinks.json`, next to the one that is there, and deploy the website.
Until then, challenge links open the website and not the app. That also works for the friend.
