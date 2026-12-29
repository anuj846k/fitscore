import { expect, test } from "@playwright/test";
import { readCameraSettings } from "../../src/lib/app/bridge";
import { button, MONDAY, openWith, saved } from "./helpers";

const person = { profile: { age: 28, sex: "man" } };

test("a change in the settings changes the target, the rest days and the coach of the camera", async ({ page }) => {
  await page.clock.setFixedTime(MONDAY);
  await openWith(page, person);
  await expect(page.getByTestId("challenge")).toHaveText("11 push-ups");
  await expect(page.getByLabel("Friday, open")).toBeVisible();

  await button(page, "Settings").click();
  await expect(page.getByText("You rest on Wednesday and Sunday.")).toBeVisible();
  await page.getByRole("checkbox", { name: "Friday, rest" }).click();
  await expect(page.getByText("You rest on Wednesday, Friday and Sunday.")).toBeVisible();
  await page.getByRole("radio", { name: "தமிழ்" }).click();
  await page.getByRole("radio", { name: "Woman" }).click();
  for (let i = 0; i < 2; i++) await button(page, "One year older").click();
  await button(page, "Back").click();

  // Good for a woman of 30 is 13 push-ups.
  await expect(page.getByTestId("challenge")).toHaveText("7 push-ups");
  await expect(page.getByLabel("Friday, rest day")).toBeVisible();
  expect(await saved(page)).toMatchObject({ profile: { age: 30, sex: "woman" }, language: "ta", restDays: [3, 0, 5] });

  await button(page, "Start").click();
  await button(page, "Use the camera").click();
  const address = new URL((await page.locator('iframe[title="Exercise camera"]').getAttribute("src"))!);
  expect(address.pathname).toBe("/app/camera/pushups");
  expect(readCameraSettings(address.hash)).toEqual({ target: 7, language: "ta", coach: "calm" });
});

test("no more than four rest days", async ({ page }) => {
  await openWith(page, person);
  await button(page, "Settings").click();
  await page.getByRole("checkbox", { name: "Monday, rest" }).click();
  await page.getByRole("checkbox", { name: "Tuesday, rest" }).click();
  await expect(page.getByRole("checkbox", { name: "Friday, rest" })).toBeDisabled();
  expect((await saved(page)).restDays).toEqual([3, 0, 1, 2]);
});
