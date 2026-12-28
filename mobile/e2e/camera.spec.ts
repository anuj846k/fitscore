import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { chromium, expect, test, type Page } from "@playwright/test";
import { button, openWith, saved } from "./helpers";

/*
 * The camera page of the website runs inside the app here, with the real pose model.
 * FITSCORE_CLIPS is a folder with exercise videos. They are private, so they are not in the repository, and the two
 * counting tests are skipped without them.
 */
const CLIPS = process.env.FITSCORE_CLIPS;
const AGE = { age: 28, sex: "man" };

type Camera = { clip?: string; allowed?: boolean };

/** Runs a test in a browser with a fake camera: a test picture, or a recorded video that plays again and again. */
async function withCamera({ clip, allowed = true }: Camera, baseURL: string, run: (page: Page) => Promise<void>) {
  const args = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
  if (clip) {
    const video = test.info().outputPath("camera.mjpeg");
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", clip, "-an", "-vf", "scale=640:-2,fps=25", "-c:v", "mjpeg", "-q:v", "4", video]);
    args.push(`--use-file-for-fake-video-capture=${video}`);
  }
  const browser = await chromium.launch({ args });
  try {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
    if (!allowed) {
      // What a phone answers when people do not allow the camera.
      await context.addInitScript(() => {
        navigator.mediaDevices.getUserMedia = async () => {
          throw new DOMException("Permission denied", "NotAllowedError");
        };
      });
    }
    await run(await context.newPage());
  } finally {
    await browser.close();
  }
}

const cameraPage = (page: Page) => page.frameLocator('iframe[title="Exercise camera"]');

async function openCamera(page: Page, exercise: RegExp) {
  for (let i = 0; i < 3 && !exercise.test(await page.getByTestId("challenge").innerText()); i++) await button(page, "Swap for another exercise").click();
  await expect(page.getByTestId("challenge")).toHaveText(exercise);
  await button(page, "Start").click();
  await button(page, "Use the camera").click();
}

test("the camera opens, and people can close it again", async ({ baseURL }) => {
  await withCamera({}, baseURL!, async (page) => {
    await openWith(page, { profile: AGE, restDays: [] });
    await openCamera(page, /push-ups/);
    await expect(cameraPage(page).getByText("Step into the picture.")).toBeVisible({ timeout: 45_000 });
    await cameraPage(page).getByRole("button", { name: "Close the camera" }).click();
    await expect(button(page, "Use the camera")).toBeVisible();
  });
});

test("without permission for the camera, people can count by hand", async ({ baseURL }) => {
  await withCamera({ allowed: false }, baseURL!, async (page) => {
    await openWith(page, { profile: AGE, restDays: [] });
    await openCamera(page, /push-ups/);
    await expect(cameraPage(page).getByText("Allow it in the settings of your phone", { exact: false })).toBeVisible({ timeout: 45_000 });
    await expect(cameraPage(page).getByRole("button", { name: "Open the phone settings" })).toBeVisible();
    await cameraPage(page).getByRole("button", { name: "Count without the camera" }).click();
    await page.getByTestId("tap").click({ position: { x: 190, y: 420 } });
    await button(page, "Finish").click();
    await expect(page.getByTestId("done-title")).toHaveText("1 push-up!");
  });
});

const COUNTING = [
  { file: "home/2-squats-expect-16.mp4", exercise: /squats/, id: "squats", says: "गिनती चालू है। पोज़िशन सही रखिए।" },
  { file: "home/1-pushups-expect-4-short.mp4", exercise: /push-ups/, id: "pushups", says: null },
  { file: "home/3-highknees-expect-23-short.mp4", exercise: /high knees/, id: "highknees", says: null },
  { file: "home/4-plank-expect-about-10s-short.mp4", exercise: /plank/, id: "plank", says: null },
];

for (const { file, exercise, id, says } of COUNTING) {
  test(`the camera counts real ${id} and gives the count to the app`, async ({ baseURL }) => {
    test.setTimeout(150_000);
    const clip = join(CLIPS ?? "", file);
    test.skip(!CLIPS || !existsSync(clip), "Set FITSCORE_CLIPS to a folder with the exercise videos.");
    await withCamera({ clip }, baseURL!, async (page) => {
      // The last time was 3, below the target. So the target is 3 now.
      await openWith(page, { profile: AGE, restDays: [], language: "hi", daily: [{ date: "2026-01-05", exercise: id, value: 3, target: 9 }] });
      await openCamera(page, exercise);
      // What the camera page sends to the app.
      const sent = page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            window.addEventListener("message", ({ data }) => {
              const message = typeof data === "string" && data.startsWith("{") ? JSON.parse(data) : {};
              if (message.type === "result") resolve(message.value);
            });
          }),
      );
      const camera = cameraPage(page);
      if (says) await expect(camera.getByText(says)).toBeVisible({ timeout: 60_000 });
      await expect(camera.getByText("Target done. Keep going!").first()).toBeVisible({ timeout: 100_000 });
      // "12", or "0:12" for the plank.
      const before = Number((await camera.getByTestId("count").first().innerText()).replace("0:", ""));
      await camera.getByRole("button", { name: "Finish" }).click();

      await expect(page.getByTestId("done-title")).toBeVisible();
      const { exercise: kind, value, target } = (await saved(page)).daily.at(-1);
      expect({ kind, target }).toEqual({ kind: id, target: 3 });
      expect(value).toBe(await sent);
      expect(value).toBeGreaterThanOrEqual(before);
      await expect(page.getByTestId("done-title")).toContainText(id === "plank" ? `${value}-second` : String(value));
    });
  });
}
