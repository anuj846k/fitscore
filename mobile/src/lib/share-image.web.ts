/** Browsers cannot make the picture. The app runs in a browser only for development and tests. */
export async function shareImage(): Promise<void> {
  throw new Error("Only on a phone");
}
