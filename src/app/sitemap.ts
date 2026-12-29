import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/start", "/scoring", "/disclaimer", "/privacy"].map((path) => ({ url: new URL(path, SITE_URL).toString(), changeFrequency: "monthly", priority: path === "/" ? 1 : 0.8 }));
}
