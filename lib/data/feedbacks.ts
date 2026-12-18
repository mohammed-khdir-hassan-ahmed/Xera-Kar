import "server-only";

import { desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { siteFeedbacks } from "@/lib/db/schema";

export type FeedbackStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface SiteFeedbackView {
  id: string;
  authorName: string;
  city: string;
  serviceLabel: string | null;
  rating: number;
  comment: string;
  status: FeedbackStatus;
  createdAt: string;
}

/** Public approved feedbacks displayed on the Home page. */
export async function getApprovedFeedbacks(limit = 6): Promise<SiteFeedbackView[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.stats);

  const rows = await db
    .select({
      id: siteFeedbacks.id,
      authorName: siteFeedbacks.authorName,
      city: siteFeedbacks.city,
      serviceLabel: siteFeedbacks.serviceLabel,
      rating: siteFeedbacks.rating,
      comment: siteFeedbacks.comment,
      status: siteFeedbacks.status,
      createdAt: siteFeedbacks.createdAt,
    })
    .from(siteFeedbacks)
    .where(eq(siteFeedbacks.status, "APPROVED"))
    .orderBy(desc(siteFeedbacks.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    ...r,
    status: r.status as FeedbackStatus,
    createdAt: r.createdAt.toISOString(),
  }));
}

/** All feedbacks (pending first, then newest) for Super Admin moderation. */
export async function getAllFeedbacksForAdmin(): Promise<SiteFeedbackView[]> {
  const rows = await db
    .select({
      id: siteFeedbacks.id,
      authorName: siteFeedbacks.authorName,
      city: siteFeedbacks.city,
      serviceLabel: siteFeedbacks.serviceLabel,
      rating: siteFeedbacks.rating,
      comment: siteFeedbacks.comment,
      status: siteFeedbacks.status,
      createdAt: siteFeedbacks.createdAt,
    })
    .from(siteFeedbacks)
    .orderBy(desc(siteFeedbacks.createdAt));

  return rows.map((r) => ({
    ...r,
    status: r.status as FeedbackStatus,
    createdAt: r.createdAt.toISOString(),
  }));
}
