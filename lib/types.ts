/**
 * View-model types passed from the data layer (lib/data/*) to UI components.
 * Enum types come straight from the database schema so the UI and the DB
 * can never drift apart.
 */
import type { BookingStatus, Currency, DayOfWeek, UrgencyLevel, UserRole } from "@/lib/db/schema/enums";

export type { BookingStatus, Currency, DayOfWeek, UrgencyLevel, UserRole };

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl: string | null;
}

export interface CategoryRef {
  slug: string;
  nameKu: string;
  iconName: string;
  imageUrl?: string | null;
}

export interface CategoryView extends CategoryRef {
  id: string;
  imageUrl: string | null;
  descriptionKu: string | null;
  /** Verified technicians offering at least one service in this category. */
  technicianCount: number;
}

export interface ServiceView {
  id: string;
  categoryId: string;
  categorySlug: string;
  titleKu: string;
  descriptionKu: string | null;
  priceMin: number;
  priceMax: number;
  currency: Currency;
  durationMinutes: number;
}

export interface TechnicianServiceView {
  id: string;
  titleKu: string;
  categorySlug: string;
  /** The technician's own price, if set. */
  customPrice: number | null;
  priceMin: number;
  priceMax: number;
}

export interface TechnicianView {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  city: string;
  serviceArea: string[];
  yearsOfExperience: number;
  baseVisitFee: number;
  currency: Currency;
  isVerified: boolean;
  isAvailable: boolean;
  averageRating: number;
  totalReviews: number;
  completedJobsCount: number;
  categories: CategoryRef[];
  services: TechnicianServiceView[];
}

export interface AddressView {
  id: string;
  label: string;
  city: string;
  districtOrNeighborhood: string;
  addressDetails: string;
  isDefault: boolean;
}

export interface BookingView {
  id: string;
  bookingCode: string;
  status: BookingStatus;
  urgencyLevel: UrgencyLevel;
  /** ISO timestamps */
  scheduledAt: string | null;
  createdAt: string;
  completedAt: string | null;
  problemDescription: string;
  problemImageUrl: string | null;
  quotedPrice: number | null;
  finalPrice: number | null;
  currency: Currency;
  cancellationReason: string | null;
  service: { id: string; titleKu: string; category: CategoryRef };
  address: { label: string; city: string; districtOrNeighborhood: string; addressDetails: string };
  customer: { id: string; fullName: string; phone: string; avatarUrl: string | null };
  technician: { id: string; fullName: string; phone: string; avatarUrl: string | null } | null;
  review: { rating: number; comment: string | null } | null;
}

export interface NotificationView {
  id: string;
  titleKu: string;
  messageKu: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

/** Common return shape for every Server Action used with `useActionState`. */
export interface ActionState<TFields extends string = string> {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<TFields, string>>;
  values?: Partial<Record<TFields, string>>;
}

/** Return shape for imperative (non-form) Server Actions. */
export interface ActionResult {
  ok: boolean;
  message: string;
}
