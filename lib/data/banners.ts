import "server-only";

import { asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { promoBanners } from "@/lib/db/schema";

export interface PromoBannerView {
  id: string;
  titleKu: string;
  subtitleKu: string | null;
  badgeKu: string | null;
  ctaLabelKu: string | null;
  linkUrl: string | null;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

/** Active hero ad / promo carousel slides for the public site. */
export async function getActiveBanners(): Promise<PromoBannerView[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.banners);

  const rows = await db
    .select({
      id: promoBanners.id,
      titleKu: promoBanners.titleKu,
      subtitleKu: promoBanners.subtitleKu,
      badgeKu: promoBanners.badgeKu,
      ctaLabelKu: promoBanners.ctaLabelKu,
      linkUrl: promoBanners.linkUrl,
      imageUrl: promoBanners.imageUrl,
      sortOrder: promoBanners.sortOrder,
      isActive: promoBanners.isActive,
    })
    .from(promoBanners)
    .where(eq(promoBanners.isActive, true))
    .orderBy(asc(promoBanners.sortOrder), desc(promoBanners.createdAt));

  return rows;
}

/** All banners (active & inactive) for the Super Admin manager. */
export async function getAllBannersForAdmin(): Promise<PromoBannerView[]> {
  const rows = await db
    .select({
      id: promoBanners.id,
      titleKu: promoBanners.titleKu,
      subtitleKu: promoBanners.subtitleKu,
      badgeKu: promoBanners.badgeKu,
      ctaLabelKu: promoBanners.ctaLabelKu,
      linkUrl: promoBanners.linkUrl,
      imageUrl: promoBanners.imageUrl,
      sortOrder: promoBanners.sortOrder,
      isActive: promoBanners.isActive,
    })
    .from(promoBanners)
    .orderBy(asc(promoBanners.sortOrder), desc(promoBanners.createdAt));

  return rows;
}
