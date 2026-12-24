import { z } from "zod";
import { CITIES } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Shared field rules (Kurdish messages)                               */
/* ------------------------------------------------------------------ */

const phone = z
  .string()
  .trim()
  .regex(/^07\d{9}$/, "ژمارەی مۆبایل دەبێت 11 ژمارە بێت و بە 07 دەست پێبکات");

const email = z.string().trim().toLowerCase().pipe(z.email("ئیمەیڵێکی دروست بنووسە"));
const city = z.enum(CITIES, "شار هەڵبژێرە");
const uuid = (message: string) => z.uuid(message);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "دەقەکە زۆر درێژە")
    .optional()
    .transform((v) => (v ? v : undefined));

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "وشەی نهێنی بنووسە"),
  next: z.string().optional(),
});

export const registerSchema = z
  .object({
    role: z.enum(["CUSTOMER", "TECHNICIAN"], "ڕۆڵەکەت هەڵبژێرە"),
    fullName: z.string().trim().min(3, "ناوی تەواو بنووسە").max(120, "ناوەکە زۆر درێژە"),
    email,
    phone,
    city,
    categorySlug: z.string().optional(),
    password: z
      .string()
      .min(8, "وشەی نهێنی دەبێت لانیکەم 8 پیت بێت")
      .regex(/[A-Za-z]/, "وشەی نهێنی دەبێت پیتی تێدا بێت")
      .regex(/\d/, "وشەی نهێنی دەبێت ژمارەی تێدا بێت"),
    confirmPassword: z.string(),
    next: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "وشە نهێنییەکان وەک یەک نین" });
    }
    if (data.role === "TECHNICIAN" && !data.categorySlug) {
      ctx.addIssue({ code: "custom", path: ["categorySlug"], message: "پسپۆڕییەکەت هەڵبژێرە" });
    }
  });

/* ------------------------------------------------------------------ */
/* Booking                                                             */
/* ------------------------------------------------------------------ */

export const NEW_ADDRESS = "new";

export const bookingSchema = z
  .object({
    serviceId: uuid("خزمەتگوزارییەک هەڵبژێرە"),
    technicianId: z
      .string()
      .optional()
      .transform((v) => (v ? v : undefined))
      .pipe(z.uuid().optional()),
    problemDescription: z
      .string()
      .trim()
      .min(10, "تکایە کێشەکە بە لانیکەم 10 پیت ڕوون بکەرەوە")
      .max(1000, "وەسفەکە زۆر درێژە"),
    problemImageUrl: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v : undefined))
      .refine((v) => !v || v.startsWith("https://") || v.startsWith("http://") || v.startsWith("/"), {
        message: "بەستەری وێنە نادروستە",
      }),
    addressId: z.string().min(1, "ناونیشانێک هەڵبژێرە"),
    addressLabel: optionalText(50),
    city: z.string().optional(),
    district: optionalText(120),
    addressDetails: optionalText(500),
    urgencyLevel: z.enum(["NORMAL", "EMERGENCY"], "جۆری داواکاری هەڵبژێرە"),
    scheduledDate: z.string().optional(),
    scheduledTime: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.addressId === NEW_ADDRESS) {
      if (!city.safeParse(data.city).success) {
        ctx.addIssue({ code: "custom", path: ["city"], message: "شار هەڵبژێرە" });
      }
      if (!data.district || data.district.length < 2) {
        ctx.addIssue({ code: "custom", path: ["district"], message: "گەڕەک یان ناوچە بنووسە" });
      }
      if (!data.addressDetails || data.addressDetails.length < 5) {
        ctx.addIssue({ code: "custom", path: ["addressDetails"], message: "ناونیشانی ورد بنووسە" });
      }
    } else if (!z.uuid().safeParse(data.addressId).success) {
      ctx.addIssue({ code: "custom", path: ["addressId"], message: "ناونیشانێک هەڵبژێرە" });
    }

    if (data.urgencyLevel === "NORMAL") {
      if (!data.scheduledDate || !/^\d{4}-\d{2}-\d{2}$/.test(data.scheduledDate)) {
        ctx.addIssue({ code: "custom", path: ["scheduledDate"], message: "بەروار هەڵبژێرە" });
      }
      if (!data.scheduledTime || !/^\d{2}:\d{2}$/.test(data.scheduledTime)) {
        ctx.addIssue({ code: "custom", path: ["scheduledTime"], message: "کات هەڵبژێرە" });
      }
    }
  });

/* ------------------------------------------------------------------ */
/* Status updates & reviews                                            */
/* ------------------------------------------------------------------ */

export const bookingStatusEnum = z.enum([
  "PENDING",
  "ACCEPTED",
  "ON_THE_WAY",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

export const statusUpdateSchema = z.object({
  bookingId: z.uuid(),
  nextStatus: bookingStatusEnum,
  finalPrice: z.number().nonnegative().max(100_000_000).optional(),
  reason: z.string().trim().max(500).optional(),
});

export const reviewSchema = z.object({
  bookingId: z.uuid(),
  rating: z.number().int().min(1, "هەڵسەنگاندن لە 1 تا 5").max(5, "هەڵسەنگاندن لە 1 تا 5"),
  comment: z.string().trim().max(500, "کۆمێنتەکە زۆر درێژە").optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;

/* ------------------------------------------------------------------ */
/* FormData helper                                                     */
/* ------------------------------------------------------------------ */

/**
 * Validate a FormData object against a schema.
 * On failure returns an `ActionState` with Kurdish field errors and the
 * submitted values (so the form can keep what the user typed).
 */
export function parseFormData<TSchema extends z.ZodType>(
  schema: TSchema,
  formData: FormData,
):
  | { success: true; data: z.infer<TSchema> }
  | { success: false; state: ActionState } {
  const raw: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string" && !key.startsWith("$ACTION")) raw[key] = value;
  });

  const result = schema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] ??= issue.message;
  }

  return {
    success: false,
    state: { ok: false, message: "تکایە هەڵەکانی فۆڕمەکە چاک بکە", fieldErrors, values: withoutSecrets(raw) },
  };
}

/** Never echo passwords back to the browser. */
export function withoutSecrets(raw: Record<string, string>) {
  const { password: _p, confirmPassword: _c, ...values } = raw;
  void _p;
  void _c;
  return values;
}

export function formValues(formData: FormData) {
  const raw: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string" && !key.startsWith("$ACTION")) raw[key] = value;
  });
  return withoutSecrets(raw);
}
