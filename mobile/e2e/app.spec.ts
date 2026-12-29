import { expect, test } from "@playwright/test";
import { button, MONDAY, openWith, saved, tapReps } from "./helpers";

const person = { profile: { age: 28, sex: "man" } };

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("a new person answers the questions, does the first challenge and starts a streak", async ({ page }) => {
  await page.clock.setFixedTime(MONDAY);
  await page.goto("/");
  await button(page, "Let’s find out").click();

  await expect(button(page, "Continue")).toBeDisabled();
  await page.getByRole("radio", { name: "Woman" }).click();
  await button(page, "Continue").click();

  await button(page, "One year older").click();
  await button(page, "One year older").click();
  await expect(page.getByTestId("age")).toHaveText("30");
  await button(page, "Continue").click();

  await page.getByRole("checkbox", { name: "Sunday, rest" }).click();
  await expect(page.getByText("You rest on Wednesday.")).toBeVisible();
  await button(page, "Continue").click();
  await page.getByRole("radio", { name: "हिन्दी" }).click();
  await button(page, "Continue").click();
  await button(page, "I’m well enough. Start!").click();

  // Good for a woman of 30 is 13 push-ups, and half of it is 7.
  await expect(page.getByTestId("challenge")).toHaveText("7 push-ups");
  await button(page, "Start").click();
  await tapReps(page, 9);
  await button(page, "Finish").click();

  await expect(page.getByTestId("done-title")).toHaveText("9 push-ups!");
  await expect(page.getByText("2 more than the target.", { exact: true })).toBeVisible();
  await expect(page.getByText("2 more days to a 3-day streak")).toBeVisible();
  await button(page, "Done").click();
  await expect(page.getByText("Done for today")).toBeVisible();
  await expect(page.getByLabel("1 day in a row").last()).toBeVisible();
  expect(await saved(page)).toMatchObject({
    profile: { age: 30, sex: "woman" },
    language: "hi",
    restDays: [3],
    daily: [{ date: "2026-12-28", exercise: "pushups", value: 9, target: 7 }],
  });

  await page.reload();
  await expect(page.getByText("Done for today")).toBeVisible();
});

test("the age ruler follows a finger", async ({ page }) => {
  await page.goto("/");
  await button(page, "Let’s find out").click();
  await page.getByRole("radio", { name: "Man", exact: true }).click();
  await button(page, "Continue").click();
  await page.mouse.move(195, 530);
  await page.mouse.wheel(14 * 12, 0);
  await expect(page.getByTestId("age")).toHaveText("40");
});

test("a rest day keeps the streak, and people can still move", async ({ page }) => {
  await page.clock.setFixedTime("2026-12-30T09:00:00");
  await openWith(page, { ...person, daily: [{ date: "2026-12-29", exercise: "squats", value: 20, target: 19 }] });
  await expect(page.getByText("Your streak is safe.", { exact: false })).toBeVisible();
  await expect(page.getByLabel("1 day in a row")).toBeVisible();
  await button(page, "I want to move anyway").click();
  await expect(page.getByTestId("challenge")).toHaveText("105 high knees");
});

test("a missed target is no drama: the next one is smaller", async ({ page }) => {
  await page.clock.setFixedTime(MONDAY);
  await openWith(page, { ...person, daily: [{ date: "2026-12-26", exercise: "highknees", value: 40, target: 105 }, { date: "2026-12-27", exercise: "plank", value: 50, target: 50 }] });
  await expect(page.getByTestId("challenge")).toHaveText("11 push-ups");
  await button(page, "Swap for another exercise").click();
  await button(page, "Swap for another exercise").click();
  await expect(page.getByTestId("challenge")).toHaveText("40 high knees");
  await button(page, "Swap for another exercise").click();
  await expect(page.getByTestId("challenge")).toHaveText("55-second plank");
});

test("people can make the figure do a rep", async ({ page }) => {
  await openWith(page, { ...person, restDays: [] });
  const figure = page.getByTestId("figure");
  const box = (await figure.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + 60];
  await expect(figure).toContainText("Pull me down!");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 130, { steps: 8 });
  await page.waitForTimeout(400);
  await page.mouse.up();
  await expect(figure).toContainText("One!");
  await figure.click();
  await expect(figure).toContainText("Two!");
});

test("the FitScore test takes four exercises and ends with a score, progress and the coach", async ({ page }) => {
  await openWith(page, { ...person, restDays: [] });
  await page.getByTestId("score-card").click();
  await tapReps(page, 22);
  await button(page, "Finish").click();
  await expect(page.getByLabel("Exercise 2 of 4")).toBeVisible();

  // People can stop in the middle and go on later.
  await button(page, "Close").click();
  await expect(page.getByText("1 of 4 exercises done.")).toBeVisible();
  await page.getByTestId("score-card").click();
  await tapReps(page, 37);
  await expect(page.getByTestId("count").last()).toContainText("left");
  await button(page, "Finish").click();
  await tapReps(page, 60);
  await button(page, "Finish").click();

  await button(page, "Count without the camera").click();
  const tap = page.getByTestId("tap").last();
  await tap.click({ position: { x: 190, y: 420 } });
  await expect(page.getByText("Get ready…").last()).toBeVisible();
  await expect(page.getByTestId("count").last()).toContainText("0:02", { timeout: 15_000 });
  await tap.click({ position: { x: 190, y: 420 } });
  await button(page, "Finish").click();

  const { tests, running } = await saved(page);
  expect(running).toEqual({});
  expect(tests).toHaveLength(1);
  expect(tests[0].values).toMatchObject({ pushups: 22, squats: 37, highknees: 60 });
  await expect(page.getByTestId("fitscore")).toHaveText(String(tests[0].score));
  await expect(page.getByText("22 push-ups: Good")).toBeVisible();

  await button(page, "Close").click();
  await page.getByRole("tab", { name: "Progress" }).click();
  await expect(page.getByLabel(`${tests[0].score} out of 100`, { exact: false }).last()).toBeVisible();

  await page.getByRole("tab", { name: "Coach" }).click();
  await button(page, "I agree").click();
  await expect(page.frameLocator("iframe").getByRole("button", { name: "Hear from your coach" })).toBeVisible({ timeout: 30_000 });
});

test("the clock of the squat test stops after 60 seconds", async ({ page }) => {
  await page.clock.install({ time: new Date(MONDAY) });
  await openWith(page, { ...person, running: { pushups: 20 } });
  await page.clock.runFor(1000);
  await page.getByTestId("score-card").click();
  await page.clock.runFor(1000);
  await button(page, "Count without the camera").click();
  const tap = page.getByTestId("tap").last();
  await tap.click({ position: { x: 190, y: 420 } });
  await page.clock.runFor(61_000);
  await expect(page.getByText("Time is up. Well done!").last()).toBeVisible();
  await tap.click({ position: { x: 190, y: 420 } });
  await expect(page.getByTestId("count").last()).toContainText("1");
  await expect(page.getByTestId("count").last()).not.toContainText("2");
});

test("at midnight the app shows the new day, also when it stays open", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-28T23:59:00") });
  await openWith(page, { ...person, daily: [{ date: "2026-12-28", exercise: "pushups", value: 12, target: 11 }] });
  await page.clock.runFor(1000);
  await expect(page.getByText("Done for today")).toBeVisible();
  await page.clock.runFor(90_000);
  await expect(page.getByTestId("challenge")).toHaveText("19 squats");
  await expect(page.getByLabel("Tuesday, today")).toBeVisible();
});

test("deleting the data starts the app from the beginning", async ({ page }) => {
  await openWith(page, { ...person, daily: [{ date: "2026-12-01", exercise: "squats", value: 20, target: 19 }] });
  await button(page, "Settings").click();
  await button(page, "Delete my data").click();
  await button(page, "Keep my data").click();
  expect((await saved(page)).daily).toHaveLength(1);
  await button(page, "Delete my data").click();
  await button(page, "Delete everything").click();
  await expect(button(page, "Let’s find out")).toBeVisible();
  expect(await saved(page)).toMatchObject({ profile: null, daily: [], tests: [] });
});
