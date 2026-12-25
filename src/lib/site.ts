/** The public address of the site, from NEXT_PUBLIC_SITE_URL. Used for share links, the sitemap and social images. */
const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || (deploymentHost ? `https://${deploymentHost}` : "http://localhost:3000"),
);
