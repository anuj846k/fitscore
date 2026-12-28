import { expect, type Page } from "@playwright/test";

/** A Monday morning. With the normal rest days, Wednesday and Sunday are free. */
export const MONDAY = "2026-12-28T09:00:00";

/** What the app has saved. */
export const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("fitscore:app:v1") ?? "null"));

/** Opens the app with saved data, as if people used it before. */
export async function openWith(page: Page, data: object) {
  await page.addInitScript((text) => {
    if (!localStorage.getItem("fitscore:app:v1")) localStorage.setItem("fitscore:app:v1", text);
  }, JSON.stringify(data));
  await page.goto("/");
}

export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).last();

/** Counts by hand: each tap on the screen is one rep. */
export async function tapReps(page: Page, reps: number) {
  await button(page, "Count without the camera").click();
  for (let i = 0; i < reps; i++) await page.getByTestId("tap").last().click({ position: { x: 190, y: 420 } });
  await expect(page.getByTestId("count").last()).toContainText(String(reps));
}
