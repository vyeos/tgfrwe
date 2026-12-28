import type { MetadataRoute } from "next";
import { me } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: me.url }];
}
