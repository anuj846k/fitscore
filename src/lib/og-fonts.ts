import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The site's fonts for the social preview images (the image renderer needs .woff, not .woff2). */
export async function ogFonts() {
  const [display, body] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/gabarito-900.woff")),
    readFile(join(process.cwd(), "assets/fonts/atkinson-400.woff")),
  ]);
  return [
    { name: "Gabarito", data: display, weight: 900 as const, style: "normal" as const },
    { name: "Atkinson", data: body, weight: 400 as const, style: "normal" as const },
  ];
}
