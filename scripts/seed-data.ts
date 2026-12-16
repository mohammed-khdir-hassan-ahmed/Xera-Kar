/**
 * Builds the Kurdish sample-data queries (no I/O here).
 * `scripts/seed.ts` runs them against Neon in one atomic `db.batch()`.
 */
import { randomUUID } from "node:crypto";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "../lib/db/schema";
import { technicianStatsUpdate } from "../lib/db/stats";

const {
  users,
  customerAddresses,
  technicianProfiles,
  serviceCategories,
  services,
  technicianServices,
  technicianSchedules,
  bookings,
  bookingStatusLogs,
  reviews,
  notifications,
} = schema;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPgDatabase = PgDatabase<PgQueryResultHKT, any>;

export const SEED_PASSWORD = "Password123!";

export const SEED_ACCOUNTS = [
  { role: "ADMIN", email: "admin@xerakar.app", password: SEED_PASSWORD },
  { role: "TECHNICIAN", email: "karwan@xerakar.app", password: SEED_PASSWORD },
  { role: "TECHNICIAN", email: "shvan@xerakar.app", password: SEED_PASSWORD },
  { role: "CUSTOMER", email: "aras@example.com", password: SEED_PASSWORD },
] as const;

/** Date helper: `daysAgo(2, 14)` = two days ago at 14:00 local time. */
function daysAgo(days: number, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function buildSeedQueries(db: AnyPgDatabase, passwordHash: string) {
  const id = {
    admin: randomUUID(),
    customer: randomUUID(),
    techUser1: randomUUID(),
    techUser2: randomUUID(),
    tech1: randomUUID(),
    tech2: randomUUID(),
    addrHome: randomUUID(),
    addrWork: randomUUID(),
    catElectric: randomUUID(),
    catPlumbing: randomUUID(),
    catIt: randomUUID(),
    svcFuse: randomUUID(),
    svcLighting: randomUUID(),
    svcDrain: randomUUID(),
    svcLeak: randomUUID(),
    svcPc: randomUUID(),
    svcWifi: randomUUID(),
    bookingDone: randomUUID(),
    bookingAccepted: randomUUID(),
    bookingOpen: randomUUID(),
  };

  const queries = [];

  // Users: 1 admin, 2 technicians, 1 customer
  queries.push(
    db.insert(users).values([
      {
        id: id.admin,
        fullName: "ئەدمینی سیستەم",
        email: "admin@xerakar.app",
        phone: "07500000001",
        passwordHash,
        role: "ADMIN",
      },
      {
        id: id.techUser1,
        fullName: "کاروان ئەحمەد",
        email: "karwan@xerakar.app",
        phone: "07701112233",
        passwordHash,
        role: "TECHNICIAN",
      },
      {
        id: id.techUser2,
        fullName: "شڤان ڕەشید",
        email: "shvan@xerakar.app",
        phone: "07504445566",
        passwordHash,
        role: "TECHNICIAN",
      },
      {
        id: id.customer,
        fullName: "ئاراس محەمەد",
        email: "aras@example.com",
        phone: "07501234567",
        passwordHash,
        role: "CUSTOMER",
      },
    ]),
  );

  // Customer addresses (Erbil)
  queries.push(
    db.insert(customerAddresses).values([
      {
        id: id.addrHome,
        userId: id.customer,
        label: "ماڵ",
        city: "هەولێر",
        districtOrNeighborhood: "عەینکاوە",
        addressDetails: "گەڕەکی ١٢٠، کۆڵانی ٧، خانووی ژمارە ١٤، نزیک مزگەوتی گەڕەک",
        latitude: 36.2284,
        longitude: 43.993,
        isDefault: true,
      },
      {
        id: id.addrWork,
        userId: id.customer,
        label: "شوێنی کار",
        city: "هەولێر",
        districtOrNeighborhood: "شەقامی ١٠٠ مەتری",
        addressDetails: "باڵەخانەی ئیمپایەر بزنس، نهۆمی ٥، ئۆفیسی ٥٠٢",
        latitude: 36.1911,
        longitude: 44.0094,
        isDefault: false,
      },
    ]),
  );

  // Service categories
  queries.push(
    db.insert(serviceCategories).values([
      {
        id: id.catElectric,
        nameKu: "کارەباچی",
        slug: "electrical",
        iconName: "Zap",
        descriptionKu: "وایەرینگ، فیوز و سویچ، گڵۆپ و تابلۆی کارەبا",
        sortOrder: 1,
      },
      {
        id: id.catPlumbing,
        nameKu: "بۆریچی و ئاوەڕۆ",
        slug: "plumbing",
        iconName: "Wrench",
        descriptionKu: "چاککردنی دڵۆپە، کردنەوەی گیرانی بۆری و ئاوەڕۆ، ئاوگەرم",
        sortOrder: 2,
      },
      {
        id: id.catIt,
        nameKu: "تەکنیکاری ئایتی",
        slug: "it",
        iconName: "Laptop",
        descriptionKu: "کۆمپیوتەر، ڕاوتەر، تۆڕی وایفای و کامێرای چاودێری",
        sortOrder: 3,
      },
    ]),
  );

  // Services with transparent price ranges (IQD)
  queries.push(
    db.insert(services).values([
      {
        id: id.svcFuse,
        categoryId: id.catElectric,
        titleKu: "گۆڕینی فیوز و سویچ",
        descriptionKu: "پشکنین و گۆڕینی فیوزی سووتاو، سویچ و پلاکی تێکچوو",
        estimatedPriceMin: 10000,
        estimatedPriceMax: 25000,
        estimatedDurationMinutes: 45,
      },
      {
        id: id.svcLighting,
        categoryId: id.catElectric,
        titleKu: "دامەزراندنی گڵۆپ و چرا",
        descriptionKu: "دامەزراندنی چرای سەقف، گڵۆپی LED و چرای دەرەوە",
        estimatedPriceMin: 15000,
        estimatedPriceMax: 40000,
        estimatedDurationMinutes: 60,
      },
      {
        id: id.svcDrain,
        categoryId: id.catPlumbing,
        titleKu: "کردنەوەی گیرانی بۆری",
        descriptionKu: "کردنەوەی گیرانی سینک، حەمام و ئاوەڕۆ بە ئامێری تایبەت",
        estimatedPriceMin: 20000,
        estimatedPriceMax: 50000,
        estimatedDurationMinutes: 60,
      },
      {
        id: id.svcLeak,
        categoryId: id.catPlumbing,
        titleKu: "چاککردنی دڵۆپەی ئاو",
        descriptionKu: "دۆزینەوە و چاککردنی دڵۆپەی بۆری، سینک و تەوالێت",
        estimatedPriceMin: 15000,
        estimatedPriceMax: 35000,
        estimatedDurationMinutes: 45,
      },
      {
        id: id.svcPc,
        categoryId: id.catIt,
        titleKu: "فۆڕمات و چاککردنەوەی کۆمپیوتەر",
        descriptionKu: "دابەزاندنی ویندۆز، لابردنی ڤایرۆس و خێراکردنی کۆمپیوتەر",
        estimatedPriceMin: 25000,
        estimatedPriceMax: 50000,
        estimatedDurationMinutes: 120,
      },
      {
        id: id.svcWifi,
        categoryId: id.catIt,
        titleKu: "ڕێکخستنی ڕاوتەر و تۆڕی وایفای",
        descriptionKu: "ڕێکخستنی ڕاوتەر، بەهێزکردنی هێڵ و دامەزراندنی ئەکسێس پۆینت",
        estimatedPriceMin: 15000,
        estimatedPriceMax: 30000,
        estimatedDurationMinutes: 60,
      },
    ]),
  );

  // Technician profiles
  queries.push(
    db.insert(technicianProfiles).values([
      {
        id: id.tech1,
        userId: id.techUser1,
        bio: "زیاتر لە ١٠ ساڵ ئەزموون لە بۆریچی و کارەبای ماڵان. خێرا و ورد و بە نرخی گونجاو.",
        yearsOfExperience: 10,
        city: "هەولێر",
        serviceArea: ["عەینکاوە", "ئازادی", "شاری نوێ"],
        baseVisitFee: 10000,
        isVerified: true,
        isAvailable: true,
      },
      {
        id: id.tech2,
        userId: id.techUser2,
        bio: "پسپۆڕ لە چاککردنی کۆمپیوتەر و ڕێکخستنی تۆڕ و کامێرای چاودێری.",
        yearsOfExperience: 6,
        city: "هەولێر",
        serviceArea: ["عەینکاوە", "ئیسکان", "گوڵان"],
        baseVisitFee: 15000,
        isVerified: true,
        isAvailable: false,
      },
    ]),
  );

  // Which services each technician offers (custom_price overrides the estimate)
  queries.push(
    db.insert(technicianServices).values([
      { technicianId: id.tech1, serviceId: id.svcDrain, customPrice: 30000 },
      { technicianId: id.tech1, serviceId: id.svcLeak },
      { technicianId: id.tech1, serviceId: id.svcFuse, customPrice: 15000 },
      { technicianId: id.tech2, serviceId: id.svcPc, customPrice: 35000 },
      { technicianId: id.tech2, serviceId: id.svcWifi },
    ]),
  );

  // Weekly schedules: Saturday–Thursday working, Friday off
  const workWeek = ["SATURDAY", "SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"] as const;
  queries.push(
    db.insert(technicianSchedules).values(
      [id.tech1, id.tech2].flatMap((technicianId, i) =>
        workWeek.map((day) => ({
          technicianId,
          dayOfWeek: day,
          startTime: i === 0 ? "08:00" : "10:00",
          endTime: i === 0 ? "20:00" : "22:00",
          isWorkingDay: day !== "FRIDAY",
        })),
      ),
    ),
  );

  // Bookings: one completed (with review), one accepted, one open emergency
  queries.push(
    db.insert(bookings).values([
      {
        id: id.bookingDone,
        customerId: id.customer,
        technicianId: id.tech1,
        serviceId: id.svcDrain,
        addressId: id.addrHome,
        problemDescription: "سینکی چێشتخانەکە بە تەواوی گیراوە و ئاو ناڕوات، بۆنی ناخۆشیشی لێ دێت.",
        urgencyLevel: "NORMAL",
        scheduledAt: daysAgo(5, 16),
        status: "COMPLETED",
        quotedPrice: 30000,
        finalPrice: 30000,
        completedAt: daysAgo(5, 17, 10),
        createdAt: daysAgo(6, 20),
      },
      {
        id: id.bookingAccepted,
        customerId: id.customer,
        technicianId: id.tech2,
        serviceId: id.svcWifi,
        addressId: id.addrWork,
        problemDescription: "ئینتەرنێتی ئۆفیسەکە زۆر دەپچڕێت و هێڵی وایفای لە ژووری کۆبوونەوە زۆر لاوازە.",
        urgencyLevel: "NORMAL",
        scheduledAt: daysAgo(-1, 11),
        status: "ACCEPTED",
        quotedPrice: 25000,
        createdAt: daysAgo(0, 9),
      },
      {
        id: id.bookingOpen,
        customerId: id.customer,
        technicianId: null,
        serviceId: id.svcLeak,
        addressId: id.addrHome,
        problemDescription: "بۆری ئاوی حەمامەکە تەقیوە و ئاو بە خێرایی دەڕژێتە سەر زەوی، تکایە خێرا وەرن!",
        urgencyLevel: "EMERGENCY",
        scheduledAt: null,
        status: "PENDING",
        createdAt: daysAgo(0, 13, 30),
      },
    ]),
  );

  // Status history for each booking
  queries.push(
    db.insert(bookingStatusLogs).values([
      { bookingId: id.bookingDone, status: "PENDING", changedByUserId: id.customer, note: "داواکاری نێردرا", createdAt: daysAgo(6, 20) },
      { bookingId: id.bookingDone, status: "ACCEPTED", changedByUserId: id.techUser1, note: "سبەی کاتژمێر ٤ دێم", createdAt: daysAgo(6, 20, 15) },
      { bookingId: id.bookingDone, status: "ON_THE_WAY", changedByUserId: id.techUser1, createdAt: daysAgo(5, 15, 40) },
      { bookingId: id.bookingDone, status: "IN_PROGRESS", changedByUserId: id.techUser1, createdAt: daysAgo(5, 16, 5) },
      { bookingId: id.bookingDone, status: "COMPLETED", changedByUserId: id.techUser1, note: "بۆرییەکە کرایەوە و پاک کرایەوە", createdAt: daysAgo(5, 17, 10) },
      { bookingId: id.bookingAccepted, status: "PENDING", changedByUserId: id.customer, createdAt: daysAgo(0, 9) },
      { bookingId: id.bookingAccepted, status: "ACCEPTED", changedByUserId: id.techUser2, note: "سبەی بەیانی سەردانتان دەکەم", createdAt: daysAgo(0, 9, 20) },
      { bookingId: id.bookingOpen, status: "PENDING", changedByUserId: id.customer, note: "داواکاریی فریاگوزاری", createdAt: daysAgo(0, 13, 30) },
    ]),
  );

  // Review for the completed booking
  queries.push(
    db.insert(reviews).values({
      bookingId: id.bookingDone,
      customerId: id.customer,
      technicianId: id.tech1,
      rating: 5,
      comment: "زۆر بە ڕێکی کاتی خۆی هات و کارەکەی بە باشی تەواو کرد. سوپاس کاک کاروان!",
      createdAt: daysAgo(5, 18),
    }),
  );

  // Notifications
  queries.push(
    db.insert(notifications).values([
      {
        userId: id.customer,
        titleKu: "داواکارییەکەت قبوڵ کرا",
        messageKu: "شڤان ڕەشید داواکاریی ڕێکخستنی وایفایەکەتی قبوڵ کرد.",
        linkUrl: `/dashboard/customer?booking=${id.bookingAccepted}`,
        createdAt: daysAgo(0, 9, 20),
      },
      {
        userId: id.customer,
        titleKu: "کارەکە تەواو بوو",
        messageKu: "کاروان ئەحمەد کارەکەی تەواو کرد. تکایە هەڵسەنگاندنی بۆ بکە.",
        linkUrl: `/dashboard/customer?booking=${id.bookingDone}`,
        isRead: true,
        createdAt: daysAgo(5, 17, 10),
      },
      {
        userId: id.techUser1,
        titleKu: "داواکاریی فریاگوزاریی نوێ",
        messageKu: "داواکارییەکی فریاگوزاری بۆ چاککردنی دڵۆپەی ئاو لە عەینکاوە هەیە.",
        linkUrl: `/dashboard/technician?booking=${id.bookingOpen}`,
        createdAt: daysAgo(0, 13, 31),
      },
      {
        userId: id.techUser1,
        titleKu: "هەڵسەنگاندنی نوێ",
        messageKu: "ئاراس محەمەد ٥ ئەستێرەی پێدایت.",
        linkUrl: `/dashboard/technician?booking=${id.bookingDone}`,
        createdAt: daysAgo(5, 18),
      },
    ]),
  );

  // Recompute denormalised rating / review / job counters from the inserted rows
  queries.push(technicianStatsUpdate(db, id.tech1), technicianStatsUpdate(db, id.tech2));

  return queries;
}
