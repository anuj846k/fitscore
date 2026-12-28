import { expect, test, type Page } from "@playwright/test";
import { encodeShare } from "../../src/lib/share";
import { button, openWith, saved, tapReps } from "./helpers";

const person = { profile: { age: 28, sex: "man" }, restDays: [] };
const values = { pushups: 26, squats: 44, highknees: 232, plank: 118 };
const code = encodeShare({ score: 21, rating: "Fair", type: "The Rock", plan: "home" });

/** Catches what the app gives to the share menu of the phone. */
const catchShares = (page: Page) =>
  page.addInitScript(() => {
    const shares: string[] = [];
    Object.assign(window, { shares });
    Object.defineProperty(navigator, "share", { value: async ({ text }: { text: string }) => void shares.push(text) });
  });
const lastShare = (page: Page) => page.evaluate(() => (window as unknown as { shares: string[] }).shares.at(-1));

/** Opens a challenge link in the app, as the phone does. The test server knows only the first page. */
async function openLink(page: Page, path: string) {
  await page.route("**/s/*", async (route) => (route.request().resourceType() === "document" ? route.fulfill({ response: await route.fetch({ url: new URL("/", route.request().url()).href }) }) : route.continue()));
  await page.goto(path);
}

test("a challenge link has the right score, and opens on the website", async ({ page, context }) => {
  await catchShares(page);
  await openWith(page, { ...person, tests: [{ date: "2026-12-20", score: 58, values }] });
  await page.getByTestId("score-card").click();
  await button(page, "Challenge a friend").click();
  await expect(page.getByTestId("share-card")).toContainText("58");
  await expect(page.getByTestId("share-card")).toContainText("1:58");
  await button(page, "Send the challenge link").click();

  const text = (await lastShare(page))!;
  expect(text).toContain("I scored 58/100");
  const link = text.match(/https?:\/\/\S+$/)![0];
  const friend = await context.newPage();
  await friend.goto(link);
  await expect(friend.getByRole("heading", { name: "Can you beat 58?" })).toBeVisible({ timeout: 30_000 });
  await expect(friend.getByRole("link", { name: "Take the challenge" })).toHaveAttribute("href", "/start?round=home");
});

test("a new person comes from a friend's link, and beats the friend", async ({ page }) => {
  await openLink(page, `/s/${code}`);
  await expect(page.getByRole("heading", { name: "Can you beat 21?" })).toBeVisible();
  await button(page, "Take the challenge").click();

  // First the questions. The challenge is not lost.
  await button(page, "Let’s find out").click();
  await page.getByRole("radio", { name: "Man", exact: true }).click();
  for (let i = 0; i < 4; i++) await button(page, "Continue").click();
  await button(page, "I’m well enough. Start!").click();
  await expect(page.getByTestId("score-card")).toContainText("Beat 21");

  await page.getByTestId("score-card").click();
  for (const reps of [24, 38, 40]) {
    await tapReps(page, reps);
    await button(page, "Finish").click();
  }
  await button(page, "Count without the camera").click();
  const tap = page.getByTestId("tap").last();
  await tap.click({ position: { x: 190, y: 420 } });
  await expect(page.getByTestId("count").last()).toContainText("0:01", { timeout: 15_000 });
  await tap.click({ position: { x: 190, y: 420 } });
  await button(page, "Finish").click();

  const { tests, rival } = await saved(page);
  expect(tests[0]).toMatchObject({ rival: 21 });
  expect(tests[0].score).toBeGreaterThan(21);
  expect(rival).toBeNull();
  await expect(page.getByText(`You beat your friend by ${tests[0].score - 21} points!`)).toBeVisible();
});

test("a gym challenge goes to the website, and a broken link to Today", async ({ page }) => {
  await openWith(page, person);
  await openLink(page, `/s/${encodeShare({ score: 70, rating: "Very good", type: "The Climber", plan: "gym" })}`);
  await expect(button(page, "Open the gym round")).toBeVisible();
  await openLink(page, "/s/nonsense");
  await expect(page.getByTestId("challenge")).toBeVisible();
});

test("the daily challenge can be shared, and a problem with the picture is explained", async ({ page }) => {
  await catchShares(page);
  await openWith(page, person);
  await button(page, "Start").click();
  await tapReps(page, 12);
  await button(page, "Finish").click();
  await button(page, "Share it").click();
  await expect(page.getByTestId("share-card")).toContainText("12 push-ups");
  // A browser cannot make the picture. A phone with a problem shows the same words.
  await button(page, "Share the picture").click();
  await expect(page.getByText("The picture did not work. Send the link instead.")).toBeVisible();
  await button(page, "Send a message").click();
  expect(await lastShare(page)).toMatch(/^12 push-ups done\. Your turn: http/);
  await button(page, "Close").click();
  await expect(page.getByTestId("done-title")).toBeVisible();
});
