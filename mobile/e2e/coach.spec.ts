import { expect, test } from "@playwright/test";
import { button, openWith, saved } from "./helpers";

const data = {
  profile: { age: 28, sex: "man" },
  restDays: [],
  tests: [{ date: "2026-12-20", score: 58, values: { pushups: 26, squats: 44, highknees: 232, plank: 118 } }],
};

test("nothing goes to the coach before people agree, and they can take it back", async ({ page }) => {
  const coachPages: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/app/coach")) coachPages.push(request.url());
  });
  await openWith(page, data);
  await page.getByRole("tab", { name: "Coach" }).click();
  await expect(page.getByText("The coach is an AI.", { exact: false })).toBeVisible();
  await expect(page.getByText("Sarvam AI", { exact: false })).toBeVisible();
  await button(page, "No, thanks").click();
  await expect(page.getByTestId("challenge")).toBeVisible();
  expect(coachPages).toEqual([]);
  expect((await saved(page))?.coachAllowed ?? false).toBe(false);

  await page.getByRole("tab", { name: "Coach" }).click();
  await button(page, "I agree").click();
  await expect(page.frameLocator("iframe").getByRole("button", { name: "Hear from your coach" })).toBeVisible({ timeout: 45_000 });

  await page.getByRole("tab", { name: "Today" }).click();
  await button(page, "Settings").click();
  await button(page, "Do not allow it anymore").click();
  await button(page, "Back").click();
  await page.getByRole("tab", { name: "Coach" }).click();
  await expect(button(page, "I agree")).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("people can report a bad answer without leaving the app", async ({ page }) => {
  // The answer of the coach is made up here, so the test does not use the paid AI.
  await page.route("**/api/coach", (route) => route.fulfill({ json: { question: null, answer: { text: "Your FitScore is 58.", audio: null } } }));
  await openWith(page, { ...data, coachAllowed: true });
  await page.getByRole("tab", { name: "Coach" }).click();
  const coach = page.frameLocator("iframe");
  await coach.getByRole("button", { name: "Hear from your coach" }).click({ timeout: 45_000 });
  await expect(coach.getByText("Your FitScore is 58.")).toBeVisible();

  // The real route, without a channel: people see that it did not work, and can try again.
  await coach.getByRole("button", { name: "Report this answer" }).click();
  await coach.getByRole("button", { name: "It is wrong" }).click();
  await expect(coach.getByText("The report was not sent. Please try again later.")).toBeVisible({ timeout: 30_000 });

  const reports: unknown[] = [];
  await page.route("**/api/coach/report", (route) => {
    reports.push(route.request().postDataJSON());
    return route.fulfill({ status: 204 });
  });
  await coach.getByRole("button", { name: "It is harmful or rude" }).click();
  await expect(coach.getByText("Thank you. We will look at this answer.")).toBeVisible();
  expect(reports).toEqual([{ text: "Your FitScore is 58.", coach: "calm", language: "en", reason: "harmful" }]);
});
