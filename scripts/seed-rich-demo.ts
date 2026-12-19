import "dotenv/config";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../lib/db/schema";

const db = drizzle(neon(process.env.DATABASE_URL!), { schema });
const {
  bookings,
  bookingStatusLogs,
  customerAddresses,
  serviceCategories,
  services,
  technicianProfiles,
  technicianServices,
  users,
} = schema;

const NEW_CATEGORIES = [
  {
    slug: "ac-cooling",
    nameKu: "ساردکەرەوە و سپلیت",
    descriptionKu: "چاککردنەوە، شۆردن و گازتێکردنی سپلیت و ساردکەرەوە",
    iconName: "wind",
    sortOrder: 5,
    services: [
      { slug: "ac-gas-refill", titleKu: "گازتێکردن و شۆردنی سپلیت", basePrice: 25000, duration: 60 },
      { slug: "ac-install", titleKu: "بەستن و چاککردنەوەی سپلیت", basePrice: 35000, duration: 90 },
    ],
  },
  {
    slug: "carpentry",
    nameKu: "دارتاشی و مۆبیلیات",
    descriptionKu: "چاککردنەوەی دەرگا، کەوانتەر، قەنەفە و مۆبیلیاتی ماڵ",
    iconName: "hammer",
    sortOrder: 6,
    services: [
      { slug: "door-lock-fix", titleKu: "چاککردنەوەی دەرگا و قوفڵ", basePrice: 15000, duration: 45 },
      { slug: "furniture-assembly", titleKu: "بەستن و چاککردنەوەی کەوانتەر و مۆبیلیات", basePrice: 30000, duration: 90 },
    ],
  },
  {
    slug: "painting",
    nameKu: "بۆیاخ و دیکۆر",
    descriptionKu: "بۆیاخکردنی ژوور، دیوار، سەقف و کاری دیکۆری مۆدێرن",
    iconName: "paintbrush",
    sortOrder: 7,
    services: [
      { slug: "room-painting", titleKu: "بۆیاخکردنی ژوور و دیوار", basePrice: 50000, duration: 180 },
      { slug: "gypsum-repair", titleKu: "چاککردنەوەی جپس و دیکۆر", basePrice: 40000, duration: 120 },
    ],
  },
  {
    slug: "cleaning",
    nameKu: "پاککردنەوەی ماڵ",
    descriptionKu: "پاککردنەوەی گشتیی ماڵ، فەرش، قەنەفە و جام",
    iconName: "sparkles",
    sortOrder: 8,
    services: [
      { slug: "deep-home-clean", titleKu: "پاککردنەوەی گشتیی ماڵ", basePrice: 45000, duration: 180 },
      { slug: "sofa-carpet-clean", titleKu: "شۆردنی قەنەفە و فەرش لە ماڵەوە", basePrice: 35000, duration: 120 },
    ],
  },
  {
    slug: "appliances",
    nameKu: "چاککردنەوەی ئامێری ناوماڵ",
    descriptionKu: "چاککردنەوەی غەسالە، سەلاجە، فڕن و ئامێرە کارەباییەکان",
    iconName: "wrench",
    sortOrder: 9,
    services: [
      { slug: "washer-repair", titleKu: "چاککردنەوەی غەسالەی جل و قاپ", basePrice: 20000, duration: 60 },
      { slug: "fridge-repair", titleKu: "چاککردنەوەی سەلاجە و موجەمیدە", basePrice: 25000, duration: 75 },
    ],
  },
];

const TECH_NAMES = [
  "وەستا ئارام محەمەد",
  "وەستا کارزان عەلی",
  "وەستا هێمن کەریم",
  "وەستا سۆران حەسەن",
  "وەستا بەختیار عومەر",
  "وەستا دانا فەرهاد",
  "وەستا ڕێباز جەمال",
  "وەستا شوان عوسمان",
  "وەستا دلێر سەلام",
  "وەستا پێشەوا قادر",
  "وەستا هاوکار مەحموود",
  "وەستا بڕوا تاهیر",
  "وەستا چالاک ڕەشید",
  "وەستا گۆران ئەحمەد",
  "وەستا فەرمان نوری",
  "وەستا هەڵگورد سەعید",
  "وەستا زانا مەجید",
  "وەستا نەوزاد ئیبراهیم",
  "وەستا شاهۆ عەبدوڵڵا",
  "وەستا ڕامیار خالید",
];

const CUSTOMER_NAMES = [
  "سارا ئەحمەد",
  "ڕاستی عەلی",
  "هەرێم جەمال",
  "لاڤە محەمەد",
  "ئاسۆ کەریم",
  "دیلان عومەر",
  "ژینۆ حەسەن",
  "توانا سەلام",
  "هێلین فەرهاد",
  "بەرزان نوری",
];

const DEMO_CITIES = [
  "سلێمانی",
  "هەولێر",
  "دهۆک",
  "هەڵەبجە",
  "کەرکووک",
  "زاخۆ",
  "ڕانیە",
  "قەڵادزێ",
  "سۆران",
  "کەلار",
];

const DISTRICTS = [
  "سەنتەری شار",
  "بەختیاری",
  "شەقامی 100 مەتری",
  "گەڕەکی ڕاپەڕین",
  "ئازادی",
  "نەورۆز",
  "شۆڕش",
  "کانی کوردە",
  "هەولێری نوێ",
  "مامۆستایان",
];

const PROBLEMS = [
  "کارەبای ژووری میوان پچڕاوە و فیوزەکە بەردەوام دادەداتەوە، پێویستمان بە پشکنینی خێرایە.",
  "بۆری ژێر سینکی مەتبەخەکە ئاوی لێ دێتە دەرەوە و پێویستی بە گۆڕینی قوفڵ و بۆری هەیە.",
  "سپلیتەکە سارد ناکاتەوە و هەوای گەرم دەدات، پێدەچێت گازی تەواو بووبێت یان فلتەرەکەی گیرابێت.",
  "غەسالەی جلشۆرەکە ئاو خاڵی ناکاتەوە و کۆدی هەڵە لەسەر شاشەکە نیشان دەدات.",
  "دەرگای سەرەکیی ژوورەکە قوفڵەکەی شکاوە و بە باشی داناخرێت، پێویستی بە گۆڕینە.",
  "دەمانەوێت دوو ژووری نوستن بۆیاخ بکەینەوە بە ڕەنگی سپی و خۆڵەمێشی کاڵ.",
  "پاککردنەوەی گشتیی شوقەیەکی 3 ژووریمان دەوێت لەگەڵ شۆردنی قەنەفەکان.",
  "سەیارەکە لە کاتی ڕۆیشتندا دەنگی لەرزین دێت لە لای تایەی پێشەوە، پێویستی بە فیتەرە.",
  "تۆڕی ئینتەرنێت و ڕاوتەرەکەی ماڵەوە زوو زوو دەبڕێت و پێویستی بە ڕێکخستن هەیە.",
  "سەلاجەکە دەنگی بەرزی لێ دێت و بەشی خوارەوەی بە تەواوی سارد ناکاتەوە.",
];

async function main() {
  console.log("Seeding new categories & services...");
  for (const cat of NEW_CATEGORIES) {
    const [existingCat] = await db
      .select({ id: serviceCategories.id })
      .from(serviceCategories)
      .where(eq(serviceCategories.slug, cat.slug))
      .limit(1);

    let categoryId = existingCat?.id;
    if (!categoryId) {
      const [inserted] = await db
        .insert(serviceCategories)
        .values({
          slug: cat.slug,
          nameKu: cat.nameKu,
          descriptionKu: cat.descriptionKu,
          iconName: cat.iconName,
          sortOrder: cat.sortOrder,
          isActive: true,
        })
        .returning({ id: serviceCategories.id });
      categoryId = inserted.id;
    }

    for (const srv of cat.services) {
      const [existingSrv] = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.titleKu, srv.titleKu))
        .limit(1);
      if (!existingSrv) {
        await db.insert(services).values({
          categoryId,
          titleKu: srv.titleKu,
          estimatedPriceMin: srv.basePrice,
          estimatedPriceMax: srv.basePrice + 15000,
          estimatedDurationMinutes: srv.duration,
          currency: "IQD",
          isActive: true,
        });
      }
    }
  }

  const allServices = await db.select().from(services);
  console.log(`Total active services available: ${allServices.length}`);

  // Seed 20 technicians
  console.log("Seeding 20 technicians...");
  const createdTechs: { id: string; userId: string; city: string }[] = [];
  for (let i = 0; i < TECH_NAMES.length; i++) {
    const email = `demo.tech.${i + 1}@xerakar.krd`;
    const phone = `0770${String(4100000 + i * 137).slice(0, 7)}`;
    const city = DEMO_CITIES[i % DEMO_CITIES.length];
    const avatarUrl = `https://i.pravatar.cc/240?img=${(i % 50) + 11}`;

    let [u] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (!u) {
      [u] = await db
        .insert(users)
        .values({
          fullName: TECH_NAMES[i],
          email,
          phone,
          avatarUrl,
          role: "TECHNICIAN",
          isActive: true,
          isProfileCompleted: true,
        })
        .returning({ id: users.id });
    }

    let [tp] = await db
      .select({ id: technicianProfiles.id, city: technicianProfiles.city })
      .from(technicianProfiles)
      .where(eq(technicianProfiles.userId, u.id))
      .limit(1);

    if (!tp) {
      const [insertedTp] = await db
        .insert(technicianProfiles)
        .values({
          userId: u.id,
          bio: `زیاتر لە ${4 + (i % 10)} ساڵ ئەزموونی مەیدانی لە ${city} و دەوروبەری بە کوالێتی بەرز و نرخی گونجاو.`,
          yearsOfExperience: 4 + (i % 10),
          city,
          serviceArea: [city, DISTRICTS[i % DISTRICTS.length]],
          baseVisitFee: 10000 + (i % 4) * 5000,
          isVerified: true,
          isAvailable: i % 5 !== 0,
          averageRating: Number((4.5 + (i % 6) * 0.1).toFixed(1)),
          totalReviews: 8 + i * 2,
          completedJobsCount: 15 + i * 3,
        })
        .returning({ id: technicianProfiles.id, city: technicianProfiles.city });
      tp = insertedTp;

      // Link 2 services per technician
      const srv1 = allServices[i % allServices.length];
      const srv2 = allServices[(i + 3) % allServices.length];
      for (const s of [srv1, srv2]) {
        if (!s) continue;
        await db
          .insert(technicianServices)
          .values({
            technicianId: tp.id,
            serviceId: s.id,
            customPrice: s.estimatedPriceMin,
          })
          .onConflictDoNothing();
      }
    }

    createdTechs.push({ id: tp.id, userId: u.id, city: tp.city });
  }

  // Seed 10 customers + addresses
  console.log("Seeding 10 customers...");
  const createdCustomers: { id: string; addressId: string; city: string }[] = [];
  for (let i = 0; i < CUSTOMER_NAMES.length; i++) {
    const email = `demo.customer.${i + 1}@xerakar.krd`;
    const phone = `0750${String(5200000 + i * 211).slice(0, 7)}`;
    const city = DEMO_CITIES[i % DEMO_CITIES.length];
    const avatarUrl = `https://i.pravatar.cc/240?img=${(i % 40) + 1}`;

    let [u] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (!u) {
      [u] = await db
        .insert(users)
        .values({
          fullName: CUSTOMER_NAMES[i],
          email,
          phone,
          avatarUrl,
          role: "CUSTOMER",
          isActive: true,
          isProfileCompleted: true,
        })
        .returning({ id: users.id });
    }

    let [addr] = await db
      .select({ id: customerAddresses.id })
      .from(customerAddresses)
      .where(eq(customerAddresses.userId, u.id))
      .limit(1);

    if (!addr) {
      [addr] = await db
        .insert(customerAddresses)
        .values({
          userId: u.id,
          label: "ماڵەوە",
          city,
          districtOrNeighborhood: DISTRICTS[i % DISTRICTS.length],
          addressDetails: `نزیک شەقامی سەرەکی، کۆڵانی ${10 + i}`,
          isDefault: true,
        })
        .returning({ id: customerAddresses.id });
    }

    createdCustomers.push({ id: u.id, addressId: addr.id, city });
  }

  // Seed 30 bookings across all statuses & dates (including today's completed jobs for live revenue!)
  console.log("Seeding 30 jobs/bookings...");
  const statuses = [
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "ACCEPTED",
    "ACCEPTED",
    "ON_THE_WAY",
    "IN_PROGRESS",
    "IN_PROGRESS",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "CANCELLED",
    "CANCELLED",
    "REJECTED",
  ] as const;

  for (let i = 0; i < 30; i++) {
    const cust = createdCustomers[i % createdCustomers.length];
    const srv = allServices[i % allServices.length];
    const status = statuses[i];
    const isOpenPending = status === "PENDING" && i < 8;
    const tech = isOpenPending ? null : createdTechs[i % createdTechs.length];
    const urgencyLevel = i % 4 === 0 ? "EMERGENCY" : "NORMAL";

    // Make 4 completed jobs from TODAY so "داهاتی ئەمڕۆ" shows immediately!
    const daysAgo = i >= 15 && i <= 18 ? 0 : (i % 14) + 1;
    const createdAt = new Date(Date.now() - daysAgo * 86_400_000 + i * 600_000);
    const completedAt = status === "COMPLETED" ? new Date(createdAt.getTime() + 3600_000) : null;
    const finalPrice = status === "COMPLETED" ? srv.estimatedPriceMin + (i % 3) * 5000 : null;

    const bookingId = randomUUID();
    await db.insert(bookings).values({
      id: bookingId,
      customerId: cust.id,
      technicianId: tech?.id ?? null,
      serviceId: srv.id,
      addressId: cust.addressId,
      problemDescription: PROBLEMS[i % PROBLEMS.length],
      urgencyLevel,
      status,
      quotedPrice: srv.estimatedPriceMin,
      finalPrice,
      currency: "IQD",
      createdAt,
      completedAt,
    });

    await db.insert(bookingStatusLogs).values({
      bookingId,
      status,
      changedByUserId: cust.id,
      note: "داواکاریی نموونەیی",
      createdAt,
    });
  }

  console.log("Done! Added 5 new categories, 10 services, 20 technicians, 10 customers, and 30 jobs.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
