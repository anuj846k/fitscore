export type Fonts = { display: string; body: string; hand: string };

function family(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

/** `"Gabarito", "Gabarito Fallback"` becomes `"Gabarito"`. */
const first = (names: string) => names.split(",")[0];

/**
 * The page fonts have generated names; canvas text uses only fonts that are already loaded.
 * Asks only for our own fonts: Next.js adds a backup made from Arial to the list, and Android
 * phones have no Arial. A font that does not load must not stop the card.
 */
export async function loadFonts(): Promise<Fonts> {
  const fonts = {
    display: family("--font-gabarito", "system-ui, sans-serif"),
    body: family("--font-atkinson", "system-ui, sans-serif"),
    hand: family("--font-caveat", "cursive"),
  };
  const needed = [`900 100px ${first(fonts.display)}`, `700 40px ${first(fonts.body)}`, `400 40px ${first(fonts.body)}`, `600 60px ${first(fonts.hand)}`];
  await Promise.allSettled(needed.map((font) => document.fonts.load(font)));
  return fonts;
}
